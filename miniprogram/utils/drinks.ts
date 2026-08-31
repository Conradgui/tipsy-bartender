// 酒品数据加载链 — Canonical Runtime Integration (CRI)
//
// 单一事实源：data/catalog.v1.json（手写）→ scripts/sync-catalog.js 单向同步进包
//              → miniprogram/data/catalog.js（运行时 require 的 .js 模块副本，规避微信 require('.json') 失败）。
// 加载链：catalog 副本 → canonicalGuard → catalog-adapter → legacyGuard → DRINKS。
// 任意环节失败 → 自动回退 drinks-fallback（8 杯 Legacy 只读快照），不返空。
//
// 不再手工双写 catalog + 本文件内联数据：改动酒品只改 data/catalog.v1.json，再跑
// npm run sync:catalog。
import type { GlassType } from './tokens';
import { getFavorites } from './storage';
import { getMakeCompleteCount } from './behavior';
import { buildDrinks } from './catalog-adapter';
import { FALLBACK_DRINKS } from './drinks-fallback';
import { suggestFromFavorites } from './flavor-graph';
import { MIN_TOTAL, tagFavorites, aggregate, pickProfileCard } from './taste-profile'; // 酒柜口味画像（关系图谱分类打标+区间文案）
import type { LearnedPrefs, RecPrefs } from './recommend'; // 仅类型（编译期擦除），不引 runtime，规避 drinks↔recommend 循环依赖

export type FlavorLevel = '强' | '中' | '弱';

export interface Drink {
  id: string;
  name: string;
  enName: string;
  category: string;          // 分类（如 经典鸡尾酒）
  baseSpirit: string;        // 基酒（用于筛选 / 资料库按基酒挑）
  glass: GlassType;          // 杯型 → Mini Drink Visual
  liquid: string;            // LIQUID key
  visual: string;            // SVG 资产包内路径（如 /assets/cocktails/xx.svg），空串则回落 liquid 渐变
  moodTags: string[];        // 心情（发现页快捷）
  quickFacts: string[];      // ≤3
  summary: string;           // Bartender 推荐语（Above-the-Fold）
  reasons: string[];         // 为什么适合你（≤3）
  flavor: { 酸: FlavorLevel; 甜: FlavorLevel; 苦: FlavorLevel; 烈: FlavorLevel; 清爽: FlavorLevel };
  scenarios: string[];       // 适合场景
  recipe: { name: string; amount: string }[];
  steps: string[];
  story: string;
  altText: string;           // 替代方案
  collection: string;        // 精选集（经典必喝 / 清爽易饮 / 风味进阶）
  estimatedMinutes: number;  // 预计出杯分钟数（结构化筛选：5分钟内）
  difficulty: number;        // 难度 1-3（1 = 新手友好）
  requiredTools: string[];   // 所需工具（空数组 = 无需专业工具）
}

// 运行时数据：优先来自 catalog 同步副本，失败回退 Legacy 快照。
export const DRINKS: Drink[] = buildDrinks(FALLBACK_DRINKS);

export function getDrinkById(id: string): Drink | undefined {
  return DRINKS.find((d) => d.id === id);
}

export const DISCOVERY_COLLECTIONS = ['经典必喝', '清爽易饮', '风味进阶'];

export const BASE_SPIRITS = ['金酒', '威士忌', '朗姆', '伏特加', '龙舌兰', '白兰地', '清酒'];

// 7 类基酒联合类型（关系图谱纵向轴）；taste-profile 复用，避免重复定义
export type BaseSpirit = (typeof BASE_SPIRITS)[number];

// 收藏洞察（Filled 状态，基于已收藏酒计算）
export interface TasteInsight {
  label: string;
  body: string;
}

// B6 · 收藏洞察由「证据成熟度」(low / emerging / established) 驱动，与单一收藏阈值脱钩。
// 证据 = 收藏数 + 调成数 + 重复调成数（重复调成权重更高，是更明确的口味信号）。
function deriveLead(list: Drink[]): string {
  const citrus = list.some((d) => d.liquid === 'citrus' || d.liquid === 'grass');
  const sour = list.filter((d) => d.flavor.酸 !== '弱').length;
  const fresh = list.filter((d) => d.flavor.清爽 !== '弱').length;
  if (citrus) return '柑橘系、带清爽的酸感';
  if (sour >= fresh && sour > 0) return '明亮的酸感';
  if (fresh > 0) return '轻盈清爽';
  return '顺口易饮';
}

// 与首页推荐同源：接收 learnFromBehavior() 产出（埋点反推的口味向量）+ 推荐榜首 + 持久化的显式筛选 recPrefs，
// 保证「分析语」卡与「推荐卡」基于同一套口味模型，并随时反映发现页的筛选选择（相互联动、相互对应，见「其二」）。
export function buildInsight(input?: {
  learned?: LearnedPrefs;
  topDrink?: { id: string; name: string };
  recPrefs?: RecPrefs;
}): TasteInsight {
  const learned = input?.learned;
  const topDrink = input?.topDrink;
  const recPrefs = input?.recPrefs;
  const ids = getFavorites();
  const favCount = ids.length;
  const list = ids.map((id) => getDrinkById(id)).filter(Boolean) as Drink[];

  let madeCount = 0;
  let repeatCount = 0; // 重复调成（>=2 次）的酒数
  for (const id of ids) {
    const m = getMakeCompleteCount(id);
    if (m >= 1) madeCount += 1;
    if (m >= 2) repeatCount += 1;
  }
  const evidenceScore = favCount + madeCount + repeatCount * 2;

  // §10 Established 门槛：必须有重复调成（repeatMakeCount>=1）且至少 2 杯带证据；
  // 单纯收藏（无论多少杯）不得触发 Established。
  const established = repeatCount >= 1 && favCount >= 2;

  // 空状态（组件层已拦截 favCount===0，这里兜底）；无收藏不附筛选联动语（口径不符）
  if (favCount === 0) {
    return { label: '口味还在路上', body: '先去发现一杯喜欢的，收藏、调过几杯之后，我会帮你看出更清晰的口味偏好。' };
  }

  // 显式筛选联动语：发现页选了 mood/feel 时，分析语同步反映「你最近在找什么」（两卡联动的核心）
  const note = filterNote(recPrefs);

  // ① 图谱分类画像优先分支：收藏 ≥5 杯且存在明确基酒倾向时，用关系图谱分类打标 + 文案库给出带占比的口味画像。
  // 这是「17 杯收藏仍显示『形成中』」的根治点——收藏本身已是强信号，直接给可解释、有比例的分类画像。
  if (favCount >= MIN_TOTAL) {
    const tags = tagFavorites(ids);
    const agg = aggregate(tags);
    const card = pickProfileCard(agg, { total: favCount, ids });
    if (card) {
      return { label: card.label, body: card.body + note };
    }
  }

  // ② 与首页推荐同源：埋点口味模型已激活 → 用同一套口味向量写分析语（核心：两卡对应）
  if (learned && learned.active) {
    const topSpirits = Object.keys(learned.baseSpiritAffinity || {})
      .sort((a, b) => (learned.baseSpiritAffinity![b] || 0) - (learned.baseSpiritAffinity![a] || 0))
      .slice(0, 2);
    const spiritTxt = topSpirits.length ? topSpirits.join('、') : '';
    const lead = flavorLeadFromLearned(learned);
    const conf = established ? '已经形成一个比较稳定的偏好' : '口味线索正在成形';
    const suggTxt = topDrink
      ? `不如就试试「${topDrink.name}」——它正合你现在的口味倾向。`
      : '可以挑同家族里更特别的款，或换一种基酒扩宽口味。';
    return {
      label: established ? '你的口味偏好' : '口味轮廓正在成形',
      body: `你偏爱${lead}${spiritTxt ? `、尤其常喝${spiritTxt}` : ''}的风味，${conf}。${suggTxt}${note}`
    };
  }

  // ② 埋点未激活：退回「收藏证据」口径（与推荐冷启动一致，不夸大结论）
  if (evidenceScore <= 2) {
    return {
      label: '刚开始有一点线索',
      body: `你收下了这杯。多收几杯、同一杯调过两次、或多翻看几款，我就能更确定你的偏好。${note}`
    };
  }

  // 已收下若干杯：给出具体可行动的口味归纳 + 一句推荐（即使尚未重复调成）。
  // §9：收藏即证据，已收下若干杯即足以看出基酒/风味倾向，不必等「重复调成」才给 actionable 文案。
  const spiritTally: Record<string, number> = {};
  for (const d of list) spiritTally[d.baseSpirit] = (spiritTally[d.baseSpirit] || 0) + 1;
  const topSpirits = Object.keys(spiritTally)
    .sort((a, b) => spiritTally[b] - spiritTally[a])
    .slice(0, 2)
    .map((s) => `${spiritTally[s]} 杯${s}`)
    .join('、');
  const lead = deriveLead(list);
  const sug = suggestFromFavorites(ids);
  const suggTxt = sug
    ? `不如试试「${sug.name}」——${sug.reason}。`
    : '可以挑同家族里更特别的款，或换一种基酒扩宽口味。';

  return {
    label: '口味轮廓正在成形',
    body: `你偏爱${lead}的风味，已收下 ${topSpirits}。${suggTxt}${note}`
  };}

// 显式筛选联动语：把持久化的 recPrefs（mood/feel 等）转成分析语里的「你最近在找什么」一句。
// recPrefs 缺省或无 mood/feel 时返回空串（不改变原文案，兼容上一轮验证）。
function filterNote(recPrefs?: RecPrefs): string {
  if (!recPrefs) return '';
  const parts: string[] = [];
  if (recPrefs.mood) parts.push(recPrefs.mood);
  if (recPrefs.feel) parts.push(recPrefs.feel);
  if (!parts.length) return '';
  return ` 你最近常按「${parts.join('·')}」找酒，我也会照这个方向多推`;
}

// 与首页推荐 evaluate() 的酸/酒体维度同源：把 learned 连续口味偏好转成分析语用的风味走向词
function flavorLeadFromLearned(l: LearnedPrefs): string {
  const sour = l.acidPref === '偏酸';
  const sweet = l.acidPref === '偏甜';
  const fresh = l.bodyPref === '清爽';
  if (sour && fresh) return '明亮偏酸、清爽';
  if (sour) return '明亮的酸感';
  if (fresh) return '轻盈清爽';
  if (sweet) return '圆润偏甜';
  return '顺口易饮';
}
