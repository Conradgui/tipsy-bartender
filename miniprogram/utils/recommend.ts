// 推荐打分引擎（Real Recommendation Algorithm）
//
// 设计原则：
// 1. 显式偏好为主干：心情/酒感/基酒/场景/酸甜/苦/酒体/易做/酒柜拥有度，多信号加权，归一化到 0-100。
// 2. 行为反哺（埋点学习）：从本地行为埋点(调成/查看)反推属性级偏好。
//    - 跨多杯聚合：遍历全部互动酒、按互动量加权，产出各基酒/心情/场景的亲和度向量(0..1)，支持"金酒+威士忌都爱"多重喜好；
//    - 时间衰减：近期互动权重更高（基于每杯最后时间戳，半衰期 21 天）；
//    - 对"未直接互动但相似"的酒封顶加分(+12 cap)，泛化到新酒；
//    - 防信息茧房：buildExplorationBand 在偏好明显且带内全为已探索基酒时，注入 1 杯未探索基酒。
//    埋点存于端侧、打分亦端侧，零后端；已预留全局模型接入点(telemetry-bridge)，未来云聚合时混合群体先验，不影响当前架构。
// 3. 护栏（防噪声 / 防信息茧房）：
//    - 活跃度地板：累计加权互动 < AGG_FLOOR 不激活学习，防误点放大。
//    - 封顶不反超：行为分仅作封顶加成(≤12)，不与显式偏好竞争，也不惩罚零历史的新用户。
//    - 探索带保留：buildExplorationBand 默认 useBehavior=true，且强制掺入未探索基酒，避免越推越窄。
// 4. 透明可解释：命中信号直接产出动态理由（含"你常喝…"行为理由），不足用酒品自带 reasons 补足。
// 5. 冷启动无偏：无信号时跨基酒轮转 + 按天旋转，保证首屏多样性。
//
// 数据依赖（见 utils/drinks.ts Drink 接口）：
//   moodTags / flavor(酸甜苦烈清爽) / baseSpirit / scenarios / requiredTools / difficulty / estimatedMinutes / reasons / recipe
// 行为依赖：utils/behavior（BehaviorStore，端侧埋点）
// 未来云聚合依赖：utils/telemetry-bridge（GlobalModel，端侧学习与之混合）

import { DRINKS, Drink, getDrinkById } from './drinks';
import { loadBehaviorStore } from './behavior';
import type { GlobalModel } from './telemetry-bridge';
import { mirrorNeighbors, familyNeighbors, flavorDistance } from './flavor-graph';

export interface RecPrefs {
  mood?: string;                 // 放松 / 开心 / 热闹 / 安静
  feel?: string;                 // 轻盈 / 平衡 / 浓烈（映射 flavor.烈：弱/中/强）
  baseSpirits?: string[];        // 基酒多选（金酒/威士忌/...）
  acidPref?: string;             // 偏酸 / 均衡 / 偏甜
  bitterPref?: string;           // 不苦 / 微苦
  bodyPref?: string;             // 清爽 / 醇和（映射 flavor.清爽）
  scene?: string;                // 单选场景（在家/聚会/户外/餐后）
  easyOnly?: boolean;            // 直调 / 新手友好（零工具、难度≤1、≤5 分钟）
  haveIngredients?: string[];    // 买点信号：用户已拥有的配料名（来自收藏配方，显式输入）
  cabinetFavs?: string[];        // 酒柜模式：收藏酒 ID 列表，驱动风味图谱同族/跨界信号
}

// 行为埋点反推的属性级偏好（区别于显式偏好：它来自"你实际调成/查看"的痕迹）
export interface LearnedPrefs {
  baseSpirit?: string;           // 代表性基酒（亲和度最高者，向后兼容）
  mood?: string;                 // 代表性心情
  scene?: string;                // 代表性场景
  acidPref?: '偏酸' | '均衡' | '偏甜';
  bitterPref?: '不苦' | '微苦';
  bodyPref?: '清爽' | '醇和';
  baseSpiritAffinity?: Record<string, number>; // 各基酒亲和度 0..1（多喜好核心）
  moodAffinity?: Record<string, number>;       // 各心情亲和度 0..1
  sceneAffinity?: Record<string, number>;      // 各场景亲和度 0..1
  active: boolean;               // 是否达到活跃度地板（累计样本够才生效）
  sampleSize: number;            // 参与学习的累计加权互动量（护栏用）
}

export interface RankedDrink {
  id: string;
  name: string;
  score: number;          // 0-100，归一化后的匹配度
  reasons: string[];      // ≤3 条动态匹配理由（给用户看的「为什么」）
  matched: string[];      // 命中信号 key（调试/扩展）
}

// 风味等级 → 数值（弱<中<强），用于酸/甜/苦/烈比较
const FLAVOR_NUM: Record<string, number> = { 弱: 1, 中: 2, 强: 3 };

// 酒感 → flavor.烈 等级
function strengthOf(feel?: string): string | null {
  if (feel === '轻盈') return '弱';
  if (feel === '平衡') return '中';
  if (feel === '浓烈') return '强';
  return null;
}

interface Signal {
  key: string;
  weight: number;
  hit: boolean;
  reason: string;
}

// ── 行为反哺：从本地埋点反推属性级偏好（多杯聚合 + 时间衰减 + 封顶加分 + 活跃度地板）──
const AGG_FLOOR = 5;                  // 累计加权互动 < 5 不激活学习（原为单杯 3，现改为累计）
const RECENCY_HALF_LIFE_DAYS = 21;    // 时间衰减半衰期（天）
const AFFINITY_THRESHOLD = 0.15;      // 归一化亲和度低于此不计为"喜好"（过滤 1 次误触）

// 酒级时间衰减：近期(~1) → 旧互动衰减到 0.3 地板
function recencyFactor(lastMadeAt: number, lastViewedAt: number): number {
  const last = Math.max(lastMadeAt || 0, lastViewedAt || 0);
  if (!last) return 0.5;
  const ageDays = (Date.now() - last) / 86400000;
  const f = Math.exp(-ageDays / RECENCY_HALF_LIFE_DAYS);
  return Math.max(0.3, Math.min(1, f));
}

export function learnFromBehavior(): LearnedPrefs {
  let store: ReturnType<typeof loadBehaviorStore> | null = null;
  try {
    store = loadBehaviorStore();
  } catch (e) {
    store = null;
  }
  if (!store) return { active: false, sampleSize: 0 };

  const stats = store.stats;
  const baseTally: Record<string, number> = {};
  const moodTally: Record<string, number> = {};
  const sceneTally: Record<string, number> = {};
  const acidVote = { sour: 0, sweet: 0, even: 0 };
  const bitterVote = { none: 0, some: 0 };
  const bodyVote = { light: 0, rich: 0 };
  let sampleSize = 0;

  // 遍历全部互动酒，按互动量(调成*2+查看) × 时间衰减 加权累加
  for (const id of Object.keys(stats)) {
    const s = stats[id];
    const made = s.makeCompleteCount || 0;
    const viewed = s.detailViewCount || 0;
    const dwellUnits = Math.min(Math.floor((s.dwellMsTotal || 0) / 10000), 10); // 停留每 ~10s 计 1 单位，封顶 10，防挂机虚高
    const count = made * 2 + viewed + dwellUnits; // 调成权重最高、查看次之、停留作软信号
    if (count <= 0) continue;
    const d = getDrinkById(id);
    if (!d) continue;
    const w = count * recencyFactor(s.lastMadeAt, s.lastViewedAt);
    sampleSize += w;
    baseTally[d.baseSpirit] = (baseTally[d.baseSpirit] || 0) + w;
    for (const m of (d.moodTags || [])) moodTally[m] = (moodTally[m] || 0) + w;
    for (const sc of (d.scenarios || [])) sceneTally[sc] = (sceneTally[sc] || 0) + w;
    // 酸甜走向（加权投票）
    const sv = (d.flavor as any)['酸'] || 0;
    const sw = (d.flavor as any)['甜'] || 0;
    if (sv > sw) acidVote.sour += w;
    else if (sw > sv) acidVote.sweet += w;
    else acidVote.even += w;
    // 苦
    const bitter = (d.flavor as any)['苦'];
    if (bitter === '弱') bitterVote.none += w;
    else bitterVote.some += w;
    // 酒体（清爽弱=醇和）
    const fresh = (d.flavor as any)['清爽'];
    if (fresh === '弱') bodyVote.rich += w;
    else bodyVote.light += w;
  }

  // 活跃度地板：累计加权样本量不足不激活
  if (sampleSize < AGG_FLOOR) return { active: false, sampleSize: Math.round(sampleSize) };

  // 归一化亲和度到 0..1（按最大值），保留 > 阈值的（过滤 1 次误触噪声）
  const norm = (t: Record<string, number>): Record<string, number> => {
    const max = Math.max(0, ...Object.values(t));
    if (max <= 0) return {};
    const out: Record<string, number> = {};
    for (const k of Object.keys(t)) {
      const v = t[k] / max;
      if (v >= AFFINITY_THRESHOLD) out[k] = Math.round(v * 100) / 100;
    }
    return out;
  };
  const baseSpiritAffinity = norm(baseTally);
  const moodAffinity = norm(moodTally);
  const sceneAffinity = norm(sceneTally);

  const argmax = (t: Record<string, number>): string | undefined => {
    let best: string | undefined;
    let bv = -1;
    for (const k of Object.keys(t)) if (t[k] > bv) { bv = t[k]; best = k; }
    return best;
  };
  let acidPref: LearnedPrefs['acidPref'] = '均衡';
  if (acidVote.sour > acidVote.sweet && acidVote.sour > acidVote.even) acidPref = '偏酸';
  else if (acidVote.sweet > acidVote.sour && acidVote.sweet > acidVote.even) acidPref = '偏甜';
  const bitterPref: LearnedPrefs['bitterPref'] = bitterVote.some >= bitterVote.none ? '微苦' : '不苦';
  const bodyPref: LearnedPrefs['bodyPref'] = bodyVote.light >= bodyVote.rich ? '清爽' : '醇和';

  return {
    baseSpirit: argmax(baseTally),
    mood: argmax(moodTally),
    scene: argmax(sceneTally),
    acidPref,
    bitterPref,
    bodyPref,
    baseSpiritAffinity,
    moodAffinity,
    sceneAffinity,
    active: true,
    sampleSize: Math.round(sampleSize)
  };
}

// 行为信号封顶加成：命中 learned 属性时加 BEHAVIOR_WEIGHT，但 scoreDrink 会把它 clamp 到 [0,12]
const BEHAVIOR_WEIGHT = 12;

// 是否有任一有效信号（决定走「正常打分」还是「冷启动多样带」）
function hasSignal(prefs: RecPrefs, learned?: LearnedPrefs): boolean {
  if (
    prefs.mood ||
    prefs.feel ||
    (prefs.baseSpirits && prefs.baseSpirits.length) ||
    prefs.acidPref ||
    prefs.bitterPref ||
    prefs.bodyPref ||
    prefs.scene ||
    prefs.easyOnly ||
    (prefs.haveIngredients && prefs.haveIngredients.length)
  ) {
    return true;
  }
  // 行为反哺：仅当达到活跃度地板(active)时才算"有信号"，避免误点噪声把冷启动挤掉
  return !!(learned && learned.active);
}

// 单杯评估（仅显式偏好信号）：返回获得分、满分权重、各信号明细
// cabinet：酒柜模式预计算的风味图谱上下文（同族基酒集合 + 跨界候选 ID 集合），用于同族/跨界加分
interface CabinetCtx {
  familySpirits: Set<string>;
  mirrorIds: Set<string>;
}
function evaluate(d: Drink, prefs: RecPrefs, cabinet?: CabinetCtx): { earned: number; maxW: number; signals: Signal[] } {
  const signals: Signal[] = [];
  const push = (key: string, weight: number, hit: boolean, reason: string) =>
    signals.push({ key, weight, hit, reason });

  // 心情（权重最高，是发现页主入口）
  if (prefs.mood) {
    const hit = d.moodTags.indexOf(prefs.mood) >= 0;
    push('mood', 28, hit, hit ? `正合你「${prefs.mood}」的心情` : '');
  }

  // 酒感 / 酒精强度
  const str = strengthOf(prefs.feel);
  if (str) {
    const hit = d.flavor.烈 === str;
    push('feel', 18, hit, hit ? `酒精感是「${d.flavor.烈}」，正好对上你要的${prefs.feel}` : '');
  }

  // 基酒
  if (prefs.baseSpirits && prefs.baseSpirits.length) {
    const hit = prefs.baseSpirits.indexOf(d.baseSpirit) >= 0;
    push('base', 16, hit, hit ? `用的就是你要的${d.baseSpirit}` : '');
  }

  // 酸 / 甜走向
  if (prefs.acidPref) {
    const sv = FLAVOR_NUM[d.flavor.酸] || 1;
    const sw = FLAVOR_NUM[d.flavor.甜] || 1;
    let hit = false;
    if (prefs.acidPref === '偏酸' && sv > sw) hit = true;
    if (prefs.acidPref === '均衡' && sv === sw) hit = true;
    if (prefs.acidPref === '偏甜' && sw > sv) hit = true;
    push('acid', 12, hit, hit ? `酸甜走向是你要的「${prefs.acidPref}」` : '');
  }

  // 场景
  if (prefs.scene) {
    const hit = d.scenarios.indexOf(prefs.scene) >= 0;
    push('scene', 14, hit, hit ? `很适合${prefs.scene}的场景` : '');
  }

  // 苦
  if (prefs.bitterPref) {
    const hit = prefs.bitterPref === '不苦' ? d.flavor.苦 === '弱' : d.flavor.苦 !== '弱';
    push('bitter', 7, hit, hit ? `苦味程度合你的「${prefs.bitterPref}」` : '');
  }

  // 酒体 / 清爽
  if (prefs.bodyPref) {
    const freshWeak = d.flavor.清爽 === '弱';
    const hit = prefs.bodyPref === '清爽' ? !freshWeak : freshWeak;
    push('body', 7, hit, hit ? `酒体是你要的「${prefs.bodyPref}」` : '');
  }

  // 易做（工具 / 难度 / 时间）
  if (prefs.easyOnly) {
    const easy = d.requiredTools.length === 0 && d.difficulty <= 1 && d.estimatedMinutes <= 5;
    push('easy', 10, easy, easy ? '材料与工具都不复杂，很好上手' : '');
  }

  // 买点信号：用户已拥有的配料（来自收藏配方，显式输入）。仅在命中时加分，绝不惩罚未命中。
  // §cabinet：权重由 10 降至 5，避免「柜里都是朗姆→共享青柠/糖浆」把基酒锁死。
  if (prefs.haveIngredients && prefs.haveIngredients.length) {
    const names = (d.recipe || []).map((r) => r.name);
    if (names.length) {
      const overlap = names.filter((n) => prefs.haveIngredients!.indexOf(n) >= 0).length;
      if (overlap > 0) {
        const full = overlap >= names.length;
        push(
          'owned',
          5,
          true,
          full ? '你已集齐配料，现在就能调' : `你已有 ${overlap} 种配料，调起来更顺手`
        );
      }
    }
  }

  // 风味图谱信号（仅 cabinet 模式、有收藏时）：纵向同族 + 横向跨界，打破配料锁死的同族茧房。
  // family 给同基酒进阶款的轻微加分；mirror 给「风味相近、不同基酒」的跨界款加分，使其能与同族款竞争。
  if (cabinet) {
    if (cabinet.familySpirits.has(d.baseSpirit)) {
      push('family', 5, true, `和你酒柜里的${d.baseSpirit}同族，可以进阶`);
    }
    if (cabinet.mirrorIds.has(d.id)) {
      push('mirror', 6, true, `和酒柜风味相近、但换了${d.baseSpirit}，拓宽口味`);
    }
  }

  let earned = 0;
  let maxW = 0;
  for (const s of signals) {
    maxW += s.weight;
    if (s.hit) earned += s.weight;
  }
  return { earned, maxW, signals };
}

// 单杯打分 + 理由合成
// learned: 来自埋点的属性级偏好（可选，默认 undefined）。
// globalModel: 未来 C 下发的全局模型（可选，默认 undefined）；本地恒为 undefined → 行为零变化。
// 关键：行为分作为"显式分之上的封顶加成(≤12)"，NOT 参与归一化分母——
//   这样无显式偏好时行为分最多 +12（诚实的软建议），有显式偏好时绝不反超（封顶）。
export function scoreDrink(d: Drink, prefs: RecPrefs, learned?: LearnedPrefs, globalModel?: GlobalModel): RankedDrink {
  // 酒柜模式：预计算风味图谱上下文（同族基酒集合 + 跨界候选 ID 集合），供 evaluate 加同族/跨界信号。
  // 仅当收藏 ≥3 杯时才启用，避免噪声；mirrorNeighbors 取阈值内全部候选（上限 50）用于集合判定。
  let cabinet: CabinetCtx | undefined;
  if (prefs.cabinetFavs && prefs.cabinetFavs.length >= 3) {
    const favs = prefs.cabinetFavs.map((id) => getDrinkById(id)).filter(Boolean) as Drink[];
    if (favs.length >= 3) {
      const familySpirits = new Set(favs.map((f) => f.baseSpirit));
      const mirrorIds = new Set(mirrorNeighbors(favs, 50).map((m) => m.id));
      cabinet = { familySpirits, mirrorIds };
    }
  }
  const { earned, maxW, signals } = evaluate(d, prefs, cabinet);
  const score = maxW > 0 ? Math.round((earned / maxW) * 100) : 0;

  // 行为反哺（埋点学习）：叠加在显式分之上，封顶 BEHAVIOR_WEIGHT，仅当 active（活跃度地板）
  let learnedHits = 0;
  let behaviorBonus = 0;
  if (learned && learned.active) {
    // 基酒：任一对用户有亲和度(>阈值)的基酒命中即 +1（支持多重喜好，不只最爱的那一杯）
    const aff = learned.baseSpiritAffinity;
    if (
      (aff && aff[d.baseSpirit] !== undefined && aff[d.baseSpirit] > AFFINITY_THRESHOLD) ||
      (learned.baseSpirit && d.baseSpirit === learned.baseSpirit)
    ) {
      learnedHits++;
    }
    if (learned.moodAffinity) {
      const hit = (d.moodTags || []).some((m) => (learned.moodAffinity![m] || 0) > AFFINITY_THRESHOLD);
      if (hit) learnedHits++;
    }
    if (learned.sceneAffinity) {
      const hit = (d.scenarios || []).some((sc) => (learned.sceneAffinity![sc] || 0) > AFFINITY_THRESHOLD);
      if (hit) learnedHits++;
    }
    // 注：酸/苦/酒体等连续口味维度不计入行为加成——它们是泛化口味、多数酒都满足，
    // 计入会削弱最个人的"基酒/心情/场景"信号；口味维度由用户显式偏好(acidPref 等)路径处理。
    if (learnedHits > 0) {
      behaviorBonus = Math.min(BEHAVIOR_WEIGHT, learnedHits * 4);
    }
  }

  // 全局模型（未来 C）：drinkPopularity 作小幅流行度加成(≤3)，不主导、本地恒为 null
  let popularityBonus = 0;
  let popVal = 0;
  if (globalModel && globalModel.drinkPopularity) {
    popVal = globalModel.drinkPopularity[d.id] || 0;
    if (popVal > 0) popularityBonus = Math.min(3, Math.round(popVal * 3));
  }
  const finalScore = Math.min(100, score + behaviorBonus + popularityBonus);

  // 动态理由：命中信号优先；不足 3 条用酒品自带 reasons 补足（去重）；行为信号追加一条
  const reasons: string[] = [];
  for (const s of signals) {
    if (reasons.length >= 3) break;
    if (s.hit && s.reason) reasons.push(s.reason);
  }
  if (behaviorBonus > 0 && reasons.length < 3) {
    reasons.push('你常喝这类，应该合你口味');
  }
  if (popularityBonus > 0 && reasons.length < 3 && popVal >= 0.5) {
    reasons.push('这款很多人都爱喝');
  }
  for (const r of d.reasons) {
    if (reasons.length >= 3) break;
    if (reasons.indexOf(r) < 0) reasons.push(r);
  }

  return {
    id: d.id,
    name: d.name,
    score: finalScore,
    reasons,
    matched: signals.filter((s) => s.hit).map((s) => s.key)
  };
}

// 全量排序（分数降序；同分按 id 稳定排序）
// excludeIds：本次会话已展示过的 drinkId，过滤掉，避免推荐卡片循环重复。
export function rankDrinks(prefs: RecPrefs, learned?: LearnedPrefs, globalModel?: GlobalModel, excludeIds?: string[]): RankedDrink[] {
  const EX = excludeIds && excludeIds.length ? new Set(excludeIds) : null;
  const pool = EX ? DRINKS.filter((d) => !EX.has(d.id)) : DRINKS;
  return pool.map((d) => scoreDrink(d, prefs, learned, globalModel)).sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return a.id < b.id ? -1 : 1;
  });
}

// 冷启动多样带：跨基酒轮转 + 按天旋转起点，避免「永远先出 id 最前面的几杯」。
// 返回 size 杯，每杯 score=0、reasons 取酒品自带的卖点（保证首屏有「为什么」可读）。
// 冷启动不注入行为信号（learned 由活跃度地板把关，未达标时本就不参与）。
// excludeIds：过滤本次会话已展示过的酒，保证换一杯不会立刻回到刚看过的杯。
function coldStartBand(size = 8, globalModel?: GlobalModel, excludeIds?: string[]): RankedDrink[] {
  const EX = excludeIds && excludeIds.length ? new Set(excludeIds) : null;
  const pool = EX ? DRINKS.filter((d) => !EX.has(d.id)) : DRINKS;
  const bySpirit: Record<string, Drink[]> = {};
  for (const d of pool) {
    (bySpirit[d.baseSpirit] = bySpirit[d.baseSpirit] || []).push(d);
  }
  const spirits = Object.keys(bySpirit);
  const interleaved: Drink[] = [];
  let added = true;
  while (added) {
    added = false;
    for (const s of spirits) {
      const bucket = bySpirit[s];
      if (bucket.length) {
        interleaved.push(bucket.shift()!);
        added = true;
      }
    }
  }
  // 按天旋转起点：不同日期首屏不雷同，且当天稳定（非每次刷新都变）
  const daySeed = Math.floor(Date.now() / 86400000) % Math.max(1, interleaved.length);
  const rotated = interleaved.slice(daySeed).concat(interleaved.slice(0, daySeed));
  return rotated.map((d) => scoreDrink(d, {}, undefined, globalModel)).slice(0, Math.max(3, size));
}

// 高分带：score 达阈值或在顶部 N 内；探索时在此带内轮转，保证「换一杯」始终是好酒
// excludeIds：把本次会话已展示过的酒排出候选池，避免循环重复。
export function topBand(prefs: RecPrefs, size = 8, learned?: LearnedPrefs, globalModel?: GlobalModel, excludeIds?: string[]): RankedDrink[] {
  if (!hasSignal(prefs, learned)) return coldStartBand(size, globalModel, excludeIds);
  const ranked = rankDrinks(prefs, learned, globalModel, excludeIds);
  const top = ranked.length ? ranked[0].score : 0;
  const threshold = Math.max(40, Math.round(top * 0.7));
  let band = ranked.filter((r) => r.score >= threshold);
  if (band.length < 3) {
    band = ranked.slice(0, Math.min(size, ranked.length));
  }
  return band.slice(0, Math.max(3, size));
}

// ---- 关系图谱组合层（主流程生效，非酒柜专属）----
// 架构定位：第一层 scoreDrink 算出「倾向分」(显式偏好公式 + 埋点反推属性偏好) 为主；
// 第二层图谱只做「组合」，绝不新增打分来源、绝不推翻分数优先级：
//   ① tie-break 重排：同分(或近分)的酒，按图谱邻接度(相对 anchors：当前卡/收藏/已互动)降序，
//      让与用户当下语境最相关的酒排在前面；分数不同则分数说了算。
//   ② 气泡守卫：带内单一基酒占比 > 50% 时，注入 anchors 的跨界(mirror)/同族进阶(family)邻居，
//      打破「总推同一基酒」的茧房，但仅替换尾部低相关杯、保留带首 2 杯。
// anchors 来源：cabinetFavs(收藏) ∪ behavior 高频互动(调成×2+浏览+停留) ∪ anchorId(当前卡)。
// 冷启动且无任何锚点时图谱不生效（无关系可联），这正符合「公式为主、图谱组合」的优先级。

function collectAnchors(prefs: RecPrefs, anchorId?: string): Drink[] {
  const ids = new Set<string>();
  if (prefs.cabinetFavs) prefs.cabinetFavs.forEach((id) => ids.add(id));
  if (anchorId) ids.add(anchorId);
  try {
    const store = loadBehaviorStore();
    if (store && store.drinks) {
      Object.keys(store.drinks)
        .map((id) => ({
          id,
          w:
            (store.drinks[id].makeCompleteCount || 0) * 2 +
            (store.drinks[id].detailViewCount || 0) +
            (store.drinks[id].dwellMsTotal || 0) / 600000
        }))
        .filter((x) => x.w > 0)
        .sort((a, b) => b.w - a.w)
        .slice(0, 3)
        .forEach((x) => ids.add(x.id));
    }
  } catch (e) {
    /* 行为库读取失败不影响图谱组合 */
  }
  return [...ids].map((id) => getDrinkById(id)).filter(Boolean) as Drink[];
}

// 单杯对 anchors 的图谱亲和度 0..1：同族(family)封顶 0.6，跨界(mirror)按风味距离线性 0..0.4
function graphAffinity(d: Drink, anchors: Drink[]): number {
  if (!anchors.length) return 0;
  let best = 0;
  for (const a of anchors) {
    if (!a) continue;
    if (a.baseSpirit === d.baseSpirit) best = Math.max(best, 0.6);
    const dist = flavorDistance(a, d);
    if (dist <= 1.8) best = Math.max(best, 0.4 * (1 - dist / 1.8));
  }
  return best;
}

// 图谱组合重排：分数优先，同分(近分)内按图谱亲和度降序——只做 tie-break，不推翻倾向
function rankWithGraph(band: RankedDrink[], anchors: Drink[]): RankedDrink[] {
  if (!anchors.length) return band;
  const aff = new Map<string, number>();
  band.forEach((r) => aff.set(r.id, graphAffinity(getDrinkById(r.id) as Drink, anchors)));
  return band.slice().sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return (aff.get(b.id) || 0) - (aff.get(a.id) || 0);
  });
}

// 探索偏移：把高分带（或冷启动多样带）旋转一个随机起点，使「第一杯」也是带内一员而非永远第一。
// useBehavior=true（默认）：自动从埋点反推属性级偏好并注入打分，让推荐随使用越变越准。
// 防信息茧房：偏好明显且带内全为已探索基酒时，注入 1 杯未探索基酒（"换一杯"能碰到新口味）。
// anchorId：当前正在展示的卡片 id，作为图谱关系锚点（主流程实时结合关系图谱）。
export function buildExplorationBand(prefs: RecPrefs, size = 8, useBehavior = true, globalModel?: GlobalModel, excludeIds?: string[], anchorId?: string): RankedDrink[] {
  const EX = excludeIds && excludeIds.length ? new Set(excludeIds) : null;
  const learned = useBehavior ? learnFromBehavior() : undefined;
  let band = topBand(prefs, size, learned, globalModel, excludeIds);
  if (band.length <= 1) return band;

  // 防信息茧房：偏好明显且带内全为已探索基酒时，注入 1 杯未探索基酒（排除已展示过的）
  if (learned && learned.active && learned.baseSpiritAffinity) {
    const explored = new Set(Object.keys(learned.baseSpiritAffinity));
    const allExplored = band.every((r) => {
      const d = getDrinkById(r.id);
      return d && explored.has(d.baseSpirit);
    });
    if (allExplored) {
      const unexplored = DRINKS.filter((d) => !explored.has(d.baseSpirit) && (!EX || !EX.has(d.id)));
      if (unexplored.length) {
        const pick = unexplored
          .map((d) => scoreDrink(d, prefs, learned, globalModel))
          .sort((a, b) => b.score - a.score)[0];
        if (pick) {
          const insertAt = 1 + Math.floor(Math.random() * (band.length - 1));
          band = band.slice(0, insertAt).concat(pick, band.slice(insertAt));
        }
      }
    }
  }

  // 关系图谱组合层（主流程生效，不限于酒柜）：先按图谱亲和度做同分 tie-break 重排
  const anchors = collectAnchors(prefs, anchorId);
  band = rankWithGraph(band, anchors);

  // 关系图谱组合注入（主流程生效，不限于酒柜）：
  //  (1) 当前卡锚点相关卡：anchorId 存在时，注入其跨界(mirror)/同族(family)邻居 1–2 张，
  //      让「下一杯」与正在看的酒相关——实时结合关系图谱（主流程核心组合手段）。
  //  (2) 气泡守卫：带内单一基酒占比 > 50% 时，再注入 anchors 的邻居打破茧房。
  //  两者都只替换带尾部低相关杯、保留带首 2 杯(分数主导核心)，图谱始终服从公式倾向。
  if (anchors.length >= 1) {
    const injectCands: Drink[] = [];
    if (anchorId) {
      const ad = getDrinkById(anchorId);
      if (ad) injectCands.push(...mirrorNeighbors([ad], 1), ...familyNeighbors([ad], 1));
    }
    const spiritCount: Record<string, number> = {};
    band.forEach((r) => {
      const d = getDrinkById(r.id);
      if (d) spiritCount[d.baseSpirit] = (spiritCount[d.baseSpirit] || 0) + 1;
    });
    const dominant = Math.max(0, ...Object.values(spiritCount));
    if (dominant > band.length / 2) {
      injectCands.push(...mirrorNeighbors(anchors, 2), ...familyNeighbors(anchors, 1));
    }
    const inject = injectCands
      .map((m) => scoreDrink(m, prefs, learned, globalModel))
      .filter((r) => !band.some((b) => b.id === r.id) && (!EX || !EX.has(r.id)))
      .slice(0, 2);
    if (inject.length) {
      const keep = band.slice(0, 2); // 分数主导核心（带首 2 杯）始终保留
      const rest = band.slice(2).filter((r) => !inject.some((i) => i.id === r.id));
      // 邻居卡插在核心之后、挤掉低优先尾卡（图谱服从公式倾向，不喧宾夺主）
      band = keep.concat(inject).concat(rest).slice(0, Math.max(3, size));
    }
  }

  // 末尾去重（防注入重复）
  const seen = new Set<string>();
  band = band.filter((r) => (seen.has(r.id) ? false : (seen.add(r.id), true)));

  const off = Math.floor(Math.random() * band.length);
  return band.slice(off).concat(band.slice(0, off));
}

export { getDrinkById };
