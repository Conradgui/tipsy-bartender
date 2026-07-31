// 推荐打分引擎（Real Recommendation Algorithm）
//
// 设计原则：
// 1. 纯偏好匹配，零行为历史反哺（遵守 Phase D 红线：不把收藏/调成数喂回排序）。
// 2. 多信号加权打分：每个用户信号按权重贡献，命中得分，归一化到 0-100。
// 3. 透明可解释：命中的信号直接产出「为什么推荐这杯」的动态理由，不足则用酒品自带 reasons 补足。
// 4. 探索性：rankDrinks 给全量排序；topBand 取高分带并做轮转偏移，保证「换一杯」在好酒里转、而非纯随机。
// 5. 冷启动无偏：无信号时不再按 id 取前 8 杯，而是跨基酒轮转 + 按天旋转，保证首屏探索多样性。
// 6. 买点信号：haveIngredients（来自收藏配方，显式输入）可给「你已有 X 种配料」加分——属显式偏好，不触碰 Phase D。
//
// 数据依赖（见 utils/drinks.ts Drink 接口）：
//   moodTags / flavor(酸甜苦烈清爽) / baseSpirit / scenarios / requiredTools / difficulty / estimatedMinutes / reasons / recipe

import { DRINKS, Drink, getDrinkById } from './drinks';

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

// 是否有任一有效信号（决定走「正常打分」还是「冷启动多样带」）
function hasSignal(prefs: RecPrefs): boolean {
  return !!(
    prefs.mood ||
    prefs.feel ||
    (prefs.baseSpirits && prefs.baseSpirits.length) ||
    prefs.acidPref ||
    prefs.bitterPref ||
    prefs.bodyPref ||
    prefs.scene ||
    prefs.easyOnly ||
    (prefs.haveIngredients && prefs.haveIngredients.length)
  );
}

// 单杯评估：返回获得分、满分权重、各信号明细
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
export function scoreDrink(d: Drink, prefs: RecPrefs): RankedDrink {
  const { earned, maxW, signals } = evaluate(d, prefs);
  const score = maxW > 0 ? Math.round((earned / maxW) * 100) : 0;

  // 动态理由：命中信号优先；不足 3 条用酒品自带 reasons 补足（去重）
  const reasons: string[] = [];
  for (const s of signals) {
    if (reasons.length >= 3) break;
    if (s.hit && s.reason) reasons.push(s.reason);
  }
  for (const r of d.reasons) {
    if (reasons.length >= 3) break;
    if (reasons.indexOf(r) < 0) reasons.push(r);
  }

  return {
    id: d.id,
    name: d.name,
    score,
    reasons,
    matched: signals.filter((s) => s.hit).map((s) => s.key)
  };
}

// 全量排序（分数降序；同分按 id 稳定排序）
export function rankDrinks(prefs: RecPrefs): RankedDrink[] {
  return DRINKS.map((d) => scoreDrink(d, prefs)).sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return a.id < b.id ? -1 : 1;
  });
}

// 冷启动多样带：跨基酒轮转 + 按天旋转起点，避免「永远先出 id 最前面的几杯」。
// 返回 size 杯，每杯 score=0、reasons 取酒品自带的卖点（保证首屏有「为什么」可读）。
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
export function topBand(prefs: RecPrefs, size = 8): RankedDrink[] {
  if (!hasSignal(prefs)) return coldStartBand(size);
  const ranked = rankDrinks(prefs);
  const top = ranked.length ? ranked[0].score : 0;
  const threshold = Math.max(40, Math.round(top * 0.7));
  let band = ranked.filter((r) => r.score >= threshold);
  if (band.length < 3) {
    band = ranked.slice(0, Math.min(size, ranked.length));
  }
  return band.slice(0, Math.max(3, size));
}

// 探索偏移：把高分带（或冷启动多样带）旋转一个随机起点，使「第一杯」也是带内一员而非永远第一
export function buildExplorationBand(prefs: RecPrefs, size = 8): RankedDrink[] {
  const band = topBand(prefs, size);
  if (band.length <= 1) return band;
  const off = Math.floor(Math.random() * band.length);
  return band.slice(off).concat(band.slice(0, off));
}

export { getDrinkById };
