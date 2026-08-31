// 简化风味图谱（Flavor Graph）— 零后端、静态邻接表。
//
// 设计目标：在酒款不多（~50 杯）时，用「基酒家族」+「风味向量」两条轴给推荐算法提供
// 纵向（同族进阶）与横向（跨界相似风味）的关联信号，打破「柜里都是朗姆 → 永远推朗姆」的
// 信息茧房。不接 LLM、不接后端，纯端侧计算。
//
// 轴定义：
//  - 纵向 sameFamily：相同 baseSpirit（朗姆 → 朗姆里的更复杂款）。
//  - 横向 flavorMirror：风味向量（酸/甜/苦/烈/清爽 数值化）相近、但基酒不同。
//    例：威士忌酸（酸结构）↔ 金酸酒 / 玛格丽特（同为酸结构、不同基酒）。
//
// 数据依赖：utils/drinks 的 Drink（flavor: {酸,甜,苦,烈,清爽} 各 弱/中/强；baseSpirit）。

import { Drink, getDrinkById, DRINKS } from './drinks';

export type LinkKind = 'family' | 'mirror';

// 风味等级 → 数值（弱<中<强），用于向量比较
// 导出供 taste-profile 复用（不重复定义）
export const FLAVOR_NUM: Record<string, number> = { 弱: 1, 中: 2, 强: 3 };

// 5 维风味向量：酸 / 甜 / 苦 / 烈 / 清爽
function flavorVec(d: Drink): number[] {
  return [d.flavor.酸, d.flavor.甜, d.flavor.苦, d.flavor.烈, d.flavor.清爽].map(
    (lv) => FLAVOR_NUM[lv as keyof typeof FLAVOR_NUM] || 1
  );
}

// 欧氏距离：越小越像。满分约 4.47（5 维各差 2 级）。
export function flavorDistance(a: Drink, b: Drink): number {
  const va = flavorVec(a);
  const vb = flavorVec(b);
  let s = 0;
  for (let i = 0; i < va.length; i++) s += (va[i] - vb[i]) * (va[i] - vb[i]);
  return Math.sqrt(s);
}

// 横向跨界：与 favs 中某杯风味相近（≤ threshold）、但不同基酒的酒，按接近度取前 limit。
export function mirrorNeighbors(favs: Drink[], limit = 3, threshold = 1.8): Drink[] {
  const out: Array<{ d: Drink; dist: number }> = [];
  for (const d of DRINKS) {
    if (favs.some((f) => f.id === d.id)) continue; // 排除已收藏
    let best: number | null = null;
    for (const f of favs) {
      if (f.baseSpirit === d.baseSpirit) continue; // 不同基酒才算跨界
      const dist = flavorDistance(f, d);
      if (best === null || dist < best) best = dist;
    }
    if (best !== null && best <= threshold) out.push({ d, dist: best });
  }
  out.sort((a, b) => a.dist - b.dist);
  return out.slice(0, limit).map((o) => o.d);
}

// 纵向同族：与 favs 同基酒、未收藏的酒，取前 limit（进阶尝试，不强求风味接近）。
export function familyNeighbors(favs: Drink[], limit = 3): Drink[] {
  const spirits = new Set(favs.map((f) => f.baseSpirit));
  const out: Drink[] = [];
  for (const d of DRINKS) {
    if (favs.some((f) => f.id === d.id)) continue;
    if (!spirits.has(d.baseSpirit)) continue;
    out.push(d);
  }
  return out.slice(0, limit);
}

// 为洞察卡提供一句具体建议：优先跨界（扩宽口味），否则同族进阶。无候选返回 null。
export function suggestFromFavorites(favIds: string[]): { name: string; reason: string } | null {
  const favs = favIds.map((id) => getDrinkById(id)).filter(Boolean) as Drink[];
  if (favs.length < 3) return null;
  const mirrors = mirrorNeighbors(favs, 1);
  if (mirrors.length) {
    const m = mirrors[0];
    return { name: m.name, reason: `和你收的酒风味相近，但换了${m.baseSpirit}，可以扩宽口味` };
  }
  const fam = familyNeighbors(favs, 1);
  if (fam.length) {
    const f = fam[0];
    return { name: f.name, reason: `和已收藏的${f.baseSpirit}系同家族，可以进阶试试` };
  }
  return null;
}
