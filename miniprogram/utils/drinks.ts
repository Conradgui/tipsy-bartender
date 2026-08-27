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

export function buildInsight(): TasteInsight {
  const ids = getFavorites();
  const favCount = ids.length;
  const list = ids.map((id) => getDrinkById(id)).filter(Boolean) as Drink[];

  let madeCount = 0;
  let repeatCount = 0;        // 重复调成（>=2 次）的酒数
  let evidenceDrinkCount = 0; // 带任意证据的酒数（收藏即证据；调成也计）
  for (const id of ids) {
    const m = getMakeCompleteCount(id);
    if (m >= 1) madeCount += 1;
    if (m >= 2) repeatCount += 1;
    // 每杯收藏本身即一条证据（favoritesStore 为唯一事实源）
    evidenceDrinkCount += 1;
  }

  const evidenceScore = favCount + madeCount + repeatCount * 2;

  // §10 Established 门槛：必须有重复调成（repeatMakeCount>=1）且至少 2 杯带证据；
  // 单纯收藏（无论多少杯）不得触发 Established。
  const established = repeatCount >= 1 && evidenceDrinkCount >= 2;

  // low：几乎没有信号
  if (favCount === 0) {
    return { label: '口味还在路上', body: '先去发现一杯喜欢的，收藏、调过几杯之后，我会帮你看出更清晰的口味偏好。' };
  }

  // established：证据充足，给轻口味归纳（不提杯数，避免 Decorative Precision）
  if (established) {
    const lead = deriveLead(list);
    return {
      label: '你的口味偏好',
      body: `你偏爱${lead}的风味，已经形成一个比较稳定的偏好。可以试试同家族里更特别的款，或进阶的 Sour 系。`
    };
  }

  // emerging：信号在积累，但还不足以归纳出口味结论
  if (evidenceScore <= 2) {
    return {
      label: '刚开始有一点线索',
      body: '你收下了这杯。多收几杯、或同一杯调过两次，我就能更确定你的偏好。'
    };
  }

  // 已收下若干杯：给出具体可行动的口味归纳 + 一句推荐（即使尚未重复调成）。
  // §9：收藏即证据，9 杯已足以看出基酒/风味倾向，不必等「重复调成」才给 actionable 文案。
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
    body: `你偏爱${lead}的风味，已收下 ${topSpirits}。${suggTxt}`
  };
}
