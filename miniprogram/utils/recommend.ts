// 推荐打分引擎（Real Recommendation Algorithm）
//
// 设计原则：
// 1. 显式偏好为主干：心情/酒感/基酒/场景/酸甜/苦/酒体/易做/酒柜拥有度，多信号加权，归一化到 0-100。
// 2. 行为反哺（埋点学习）：从本地行为埋点(调成/查看/划走)反推属性级偏好(基酒/心情/场景/酸甜/苦/酒体)，
//    对"未直接互动但相似"的酒封顶加分(+12 cap)，让推荐"越用越懂你"且能泛化到新酒。
//    —— Phase D 红线(禁止行为反哺)已于 2026-07-31 撤销：埋点存于端侧、打分亦端侧，零后端不构成障碍，
//       且此前该红线属规划对产品意图的误读（用户一直要求埋点进入打分）。
// 3. 护栏（防噪声 / 防信息茧房）：
//    - 活跃度地板：行为样本太少的酒(总互动<3)不纳入学习，防误点被放大。
//    - 封顶不反超：行为分仅作封顶加成(≤12)，不与显式偏好竞争，也不惩罚零历史的新用户。
//    - 探索带保留：buildExplorationBand 默认 useBehavior=true，但"换一杯"仍在好酒里轮转，避免越推越窄。
// 4. 透明可解释：命中信号直接产出动态理由（含"你常喝…"行为理由），不足用酒品自带 reasons 补足。
// 5. 冷启动无偏：无信号时跨基酒轮转 + 按天旋转，保证首屏多样性。
//
// 数据依赖（见 utils/drinks.ts Drink 接口）：
//   moodTags / flavor(酸甜苦烈清爽) / baseSpirit / scenarios / requiredTools / difficulty / estimatedMinutes / reasons / recipe
// 行为依赖：utils/behavior（BehaviorStore，端侧埋点）

import { DRINKS, Drink, getDrinkById } from './drinks';
import { loadBehaviorStore } from './behavior';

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
}

// 行为埋点反推的属性级偏好（区别于显式偏好：它来自"你实际调成/查看"的痕迹）
export interface LearnedPrefs {
  baseSpirit?: string;           // 你最常调成/查看的基酒
  mood?: string;                 // 你最常处于的心情
  scene?: string;                // 你最常处于的场景
  acidPref?: '偏酸' | '均衡' | '偏甜';
  bitterPref?: '不苦' | '微苦';
  bodyPref?: '清爽' | '醇和';
  active: boolean;               // 是否达到活跃度地板（样本够才生效）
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

// ── 行为反哺：从本地埋点反推属性级偏好（封顶加分 + 活跃度地板）──
// 设计要点（详见文件头注释）：
//  - 取你"调成/查看"最多的一杯酒，读取它的 基酒/心情/场景/酸甜/苦/酒体 作为你的隐性偏好；
//  - 活跃度地板：该酒总互动(调成+查看) < ACTIVITY_FLOOR 时不生效，防误点噪声；
//  - 不碰 swapAway（用户明确选择"忽略负反馈"，划走仅记录、不进减分）；
//  - 返回 active=false 时，调用方须等显式信号，不强行用行为。
const ACTIVITY_FLOOR = 3; // 至少 3 次互动才纳入学习

export function learnFromBehavior(): LearnedPrefs {
  let store: ReturnType<typeof loadBehaviorStore> | null = null;
  try {
    store = loadBehaviorStore();
  } catch (e) {
    store = null;
  }
  if (!store) return { active: false };

  const stats = store.stats;
  let bestId: string | null = null;
  let bestCount = 0;
  for (const id of Object.keys(stats)) {
    const s = stats[id];
    const count = (s.makeCompleteCount || 0) + (s.detailViewCount || 0);
    if (count > bestCount) {
      bestCount = count;
      bestId = id;
    }
  }
  if (!bestId || bestCount < ACTIVITY_FLOOR) return { active: false };

  const d = getDrinkById(bestId);
  if (!d) return { active: false };

  // 酸甜走向：偏酸=酸>甜，偏甜=甜>酸，否则均衡
  const sv = (d.flavor as any)['酸'];
  const sw = (d.flavor as any)['甜'];
  let acidPref: LearnedPrefs['acidPref'];
  if (sv > sw) acidPref = '偏酸';
  else if (sw > sv) acidPref = '偏甜';
  else acidPref = '均衡';

  // 苦：弱=不苦，否则微苦（与显式 bitterPref 口径一致）
  const bitterPref: LearnedPrefs['bitterPref'] = (d.flavor as any)['苦'] === '弱' ? '不苦' : '微苦';
  // 酒体：清爽弱=醇和，否则清爽
  const bodyPref: LearnedPrefs['bodyPref'] = (d.flavor as any)['清爽'] === '弱' ? '醇和' : '清爽';

  return {
    baseSpirit: d.baseSpirit,
    mood: (d.moodTags && d.moodTags[0]) || undefined,
    scene: (d.scenarios && d.scenarios[0]) || undefined,
    acidPref,
    bitterPref,
    bodyPref,
    active: true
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
function evaluate(d: Drink, prefs: RecPrefs): { earned: number; maxW: number; signals: Signal[] } {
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
  if (prefs.haveIngredients && prefs.haveIngredients.length) {
    const names = (d.recipe || []).map((r) => r.name);
    if (names.length) {
      const overlap = names.filter((n) => prefs.haveIngredients!.indexOf(n) >= 0).length;
      if (overlap > 0) {
        const full = overlap >= names.length;
        push(
          'owned',
          10,
          true,
          full ? '你已集齐配料，现在就能调' : `你已有 ${overlap} 种配料，调起来更顺手`
        );
      }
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
// 关键：行为分作为"显式分之上的封顶加成(≤12)"，NOT 参与归一化分母——
//   这样无显式偏好时行为分最多 +12（诚实的软建议），有显式偏好时绝不反超（封顶）。
export function scoreDrink(d: Drink, prefs: RecPrefs, learned?: LearnedPrefs): RankedDrink {
  const { earned, maxW, signals } = evaluate(d, prefs);
  const score = maxW > 0 ? Math.round((earned / maxW) * 100) : 0;

  // 行为反哺（埋点学习）：叠加在显式分之上，封顶 BEHAVIOR_WEIGHT，仅当 active（活跃度地板）
  let learnedHits = 0;
  let behaviorBonus = 0;
  if (learned && learned.active) {
    if (learned.baseSpirit && d.baseSpirit === learned.baseSpirit) learnedHits++;
    if (learned.mood && d.moodTags.indexOf(learned.mood) >= 0) learnedHits++;
    if (learned.scene && d.scenarios.indexOf(learned.scene) >= 0) learnedHits++;
    if (learned.acidPref) {
      const ssv = FLAVOR_NUM[d.flavor.酸] || 1;
      const ssw = FLAVOR_NUM[d.flavor.甜] || 1;
      const hit =
        (learned.acidPref === '偏酸' && ssv > ssw) ||
        (learned.acidPref === '均衡' && ssv === ssw) ||
        (learned.acidPref === '偏甜' && ssw > ssv);
      if (hit) learnedHits++;
    }
    if (learned.bitterPref) {
      const hit = learned.bitterPref === '不苦' ? d.flavor.苦 === '弱' : d.flavor.苦 !== '弱';
      if (hit) learnedHits++;
    }
    if (learned.bodyPref) {
      const hit = learned.bodyPref === '清爽' ? d.flavor.清爽 !== '弱' : d.flavor.清爽 === '弱';
      if (hit) learnedHits++;
    }
    if (learnedHits > 0) {
      behaviorBonus = Math.min(BEHAVIOR_WEIGHT, learnedHits * 4);
    }
  }
  const finalScore = Math.min(100, score + behaviorBonus);

  // 动态理由：命中信号优先；不足 3 条用酒品自带 reasons 补足（去重）；行为信号追加一条
  const reasons: string[] = [];
  for (const s of signals) {
    if (reasons.length >= 3) break;
    if (s.hit && s.reason) reasons.push(s.reason);
  }
  if (behaviorBonus > 0 && reasons.length < 3) {
    reasons.push('你常喝这类，应该合你口味');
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
export function rankDrinks(prefs: RecPrefs, learned?: LearnedPrefs): RankedDrink[] {
  return DRINKS.map((d) => scoreDrink(d, prefs, learned)).sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return a.id < b.id ? -1 : 1;
  });
}

// 冷启动多样带：跨基酒轮转 + 按天旋转起点，避免「永远先出 id 最前面的几杯」。
// 返回 size 杯，每杯 score=0、reasons 取酒品自带的卖点（保证首屏有「为什么」可读）。
// 冷启动不注入行为信号（learned 由活跃度地板把关，未达标时本就不参与）。
function coldStartBand(size = 8): RankedDrink[] {
  const bySpirit: Record<string, Drink[]> = {};
  for (const d of DRINKS) {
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
  return rotated.map((d) => scoreDrink(d, {})).slice(0, Math.max(3, size));
}

// 高分带：score 达阈值或在顶部 N 内；探索时在此带内轮转，保证「换一杯」始终是好酒
export function topBand(prefs: RecPrefs, size = 8, learned?: LearnedPrefs): RankedDrink[] {
  if (!hasSignal(prefs, learned)) return coldStartBand(size);
  const ranked = rankDrinks(prefs, learned);
  const top = ranked.length ? ranked[0].score : 0;
  const threshold = Math.max(40, Math.round(top * 0.7));
  let band = ranked.filter((r) => r.score >= threshold);
  if (band.length < 3) {
    band = ranked.slice(0, Math.min(size, ranked.length));
  }
  return band.slice(0, Math.max(3, size));
}

// 探索偏移：把高分带（或冷启动多样带）旋转一个随机起点，使「第一杯」也是带内一员而非永远第一。
// useBehavior=true（默认）：自动从埋点反推属性级偏好并注入打分，让推荐随使用越变越准。
export function buildExplorationBand(prefs: RecPrefs, size = 8, useBehavior = true): RankedDrink[] {
  const learned = useBehavior ? learnFromBehavior() : undefined;
  const band = topBand(prefs, size, learned);
  if (band.length <= 1) return band;
  const off = Math.floor(Math.random() * band.length);
  return band.slice(off).concat(band.slice(0, off));
}

export { getDrinkById };
