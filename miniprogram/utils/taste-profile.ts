// 酒柜口味画像：基于关系图谱（基酒家族 + 风味向量）对收藏做分类打标与占比聚合。
//
// 零后端、纯端侧。单一事实源：Drink.baseSpirit（7 类家族）+ Drink.flavor（5 维：酸/甜/苦/烈/清爽）。
// 数值化复用 flavor-graph 的 FLAVOR_NUM（弱=1/中=2/强=3），不重复定义。
// 不调用 flavorDistance / mirrorNeighbors / familyNeighbors——那些是「酒与酒」的距离与邻居，
// 本模块只取「单杯的主导风味维度」，混用语义会导致打标结果不可解释。
//
// 【循环依赖纪律】本模块被 drinks.ts 在 buildInsight 中 require，同时需要 drinks 的
// getDrinkById / BASE_SPIRITS。故**不在模块加载时**捕获 drinks 引用，改在函数内
// require('./drinks')——require 每次返回当前 module.exports，调用时 drinks 已加载完毕。
// 由于本文件顶层不 require('./drinks')，drinks↔taste-profile 实际不构成加载期环。

import type { Drink, BaseSpirit } from './drinks';
import { FLAVOR_NUM } from './flavor-graph'; // flavor-graph 的 FLAVOR_NUM 是其自有常量，顶层引入安全

// 5 维风味顺序即并列优先级：酸 > 甜 > 苦 > 烈 > 清爽
const FLAVOR_KEYS: Array<keyof Drink['flavor']> = ['酸', '甜', '苦', '烈', '清爽'];
const FLAVOR_SIG_ORDER: FlavorSig[] = ['酸结构', '甜结构', '苦结构', '烈结构', '清爽结构'];

export type FlavorSig = '酸结构' | '甜结构' | '苦结构' | '烈结构' | '清爽结构';
export type FamilyBucket = 'family.high' | 'family.mid' | 'family.low';
export type FlavorBucket = 'flavorSig.high' | 'flavorSig.mid' | 'flavorSig.low';

// 出卡门槛：收藏 >=5 杯 且 存在明确基酒倾向（topFamilyPct >= 0.20）
export const MIN_TOTAL = 5;
export const MIN_TOP_FAMILY_PCT = 0.2;

// 1) 每杯酒的分类打标结果
export interface DrinkTag {
  drinkId: string;
  family: BaseSpirit;
  flavorSig: FlavorSig;
  flavorVec: { 酸: number; 甜: number; 苦: number; 烈: number; 清爽: number };
}

// 2) 占比聚合（一次聚合 = 一张画像卡的输入）
export interface ProfileAggregate {
  total: number;
  familyCount: Record<string, number>;
  flavorSigCount: Record<string, number>;
  familyPct: Record<string, number>; // 0~1 精确浮点（不舍入，保证 sum === 1；展示层才取整）
  flavorSigPct: Record<string, number>;
  topFamily: BaseSpirit | null;
  topFlavorSig: FlavorSig | null;
  topFamilyPct: number;
  topFlavorSigPct: number;
}

// 3) 画像卡输出（与 TasteInsight 同形，可直接替换进 buildInsight）
export interface TasteProfileCard {
  source: 'graph-bucket';
  family: BaseSpirit | null;
  flavorSig: FlavorSig | null;
  familyPct: number;
  flavorSigPct: number;
  label: string;
  body: string;
}

function toFlavorVec(d: Drink): { 酸: number; 甜: number; 苦: number; 烈: number; 清爽: number } {
  return {
    酸: FLAVOR_NUM[d.flavor.酸] || 1,
    甜: FLAVOR_NUM[d.flavor.甜] || 1,
    苦: FLAVOR_NUM[d.flavor.苦] || 1,
    烈: FLAVOR_NUM[d.flavor.烈] || 1,
    清爽: FLAVOR_NUM[d.flavor.清爽] || 1,
  };
}

// 单杯打标：决定 family / flavorSig / flavorVec。
// 未知基酒直接抛错（数据脏就显式崩，绝不静默归到一个错误类别）。
export function tagDrink(d: Drink): DrinkTag {
  const { BASE_SPIRITS } = require('./drinks'); // 懒加载，规避循环依赖
  if ((BASE_SPIRITS as string[]).indexOf(d.baseSpirit) < 0) {
    throw new Error(`tagDrink: 未知基酒「${d.baseSpirit}」(drinkId=${d.id})，无法归类到关系图谱`);
  }
  const vec = toFlavorVec(d);
  // 取最大值维度；并列时保留 FLAVOR_KEYS 中更早者（即 酸>甜>苦>烈>清爽 优先级）
  let maxIdx = 0;
  let maxVal = -1;
  FLAVOR_KEYS.forEach((k, i) => {
    const v = vec[k];
    if (v > maxVal) {
      maxVal = v;
      maxIdx = i;
    }
  });
  // 全弱（maxVal<=1）：兜底归清爽结构，不返回 null 把复杂度甩给上层
  const flavorSig: FlavorSig = maxVal <= 1 ? '清爽结构' : FLAVOR_SIG_ORDER[maxIdx];
  return { drinkId: d.id, family: d.baseSpirit as BaseSpirit, flavorSig, flavorVec: vec };
}

// 批量打标：跳过解析不出的脏 id；单杯归类异常也跳过（批量场景不能因一条脏数据拖垮整张画像）。
export function tagFavorites(ids: string[]): DrinkTag[] {
  const { getDrinkById } = require('./drinks'); // 懒加载，规避循环依赖
  const tags: DrinkTag[] = [];
  for (const id of ids) {
    const d = getDrinkById(id);
    if (!d) continue;
    try {
      tags.push(tagDrink(d));
    } catch (e) {
      continue;
    }
  }
  return tags;
}

// 占比聚合：count + pct + top（并列按字母序稳定打破，保证同一份收藏永远得到同一张卡）
export function aggregate(tags: DrinkTag[]): ProfileAggregate {
  const familyCount: Record<string, number> = {};
  const flavorSigCount: Record<string, number> = {};
  let total = 0;
  for (const t of tags) {
    familyCount[t.family] = (familyCount[t.family] || 0) + 1;
    flavorSigCount[t.flavorSig] = (flavorSigCount[t.flavorSig] || 0) + 1;
    total += 1;
  }
  const familyPct: Record<string, number> = {};
  const flavorSigPct: Record<string, number> = {};
  Object.keys(familyCount).forEach((k) => {
    familyPct[k] = familyCount[k] / total;
  });
  Object.keys(flavorSigCount).forEach((k) => {
    flavorSigPct[k] = flavorSigCount[k] / total;
  });
  const topFamily = topKey(familyCount);
  const topFlavorSig = topKey(flavorSigCount) as FlavorSig | null;
  return {
    total,
    familyCount,
    flavorSigCount,
    familyPct,
    flavorSigPct,
    topFamily: topFamily as BaseSpirit | null,
    topFlavorSig,
    topFamilyPct: topFamily ? familyPct[topFamily] || 0 : 0,
    topFlavorSigPct: topFlavorSig ? flavorSigPct[topFlavorSig] || 0 : 0,
  };
}

// 选文案：按区间门槛决定出卡，再查文案库。null = 数据不足，由 buildInsight 回退到「形成中/刚开始」。
export function pickProfileCard(
  agg: ProfileAggregate,
  options?: { total?: number; ids?: string[] }
): TasteProfileCard | null {
  const total = options && options.total != null ? options.total : agg.total;
  if (total < MIN_TOTAL) return null;
  if (!agg.topFamily || !agg.topFlavorSig) return null;
  if (agg.topFamilyPct < MIN_TOP_FAMILY_PCT) return null;

  const familyBucket = familyBucketOf(agg.topFamilyPct);
  const flavorBucket = flavorBucketOf(agg.topFlavorSigPct);

  const tasteCopy = require('./taste-copy'); // 懒加载，避免与 taste-copy 的加载顺序耦合
  const { suggestFromFavorites } = require('./flavor-graph'); // 懒加载，收尾建议与既有口径一致
  const suggestion = options && options.ids ? suggestFromFavorites(options.ids) : undefined;

  const { label, body } = tasteCopy.lookupCopy(
    tasteCopy.TASTE_COPY,
    agg.topFamily,
    agg.topFlavorSig,
    familyBucket,
    flavorBucket,
    agg.topFamilyPct,
    agg.topFlavorSigPct,
    suggestion
  );

  return {
    source: 'graph-bucket',
    family: agg.topFamily,
    flavorSig: agg.topFlavorSig,
    familyPct: agg.topFamilyPct,
    flavorSigPct: agg.topFlavorSigPct,
    label,
    body,
  };
}

// 并列时按字母序稳定打破（先按 count 降序，相等取字典序更小者）
function topKey(count: Record<string, number>): string | null {
  const keys = Object.keys(count);
  if (!keys.length) return null;
  keys.sort((a, b) => {
    const d = count[b] - count[a];
    if (d !== 0) return d;
    return a < b ? -1 : 1;
  });
  return keys[0];
}

// 区间桶：>=0.40 主线(high) / [0.20,0.40) 偏好(mid) / <0.20 偶尔(low)
export function familyBucketOf(pct: number): FamilyBucket {
  if (pct >= 0.4) return 'family.high';
  if (pct >= 0.2) return 'family.mid';
  return 'family.low';
}

export function flavorBucketOf(pct: number): FlavorBucket {
  if (pct >= 0.4) return 'flavorSig.high';
  if (pct >= 0.2) return 'flavorSig.mid';
  return 'flavorSig.low';
}
