// 买点分析（Buying-point Analysis）
//
// 解决「数据链路第 5 环：买点分析」此前为空的问题。
// 与 behavior（行为事件分析）的关系：
//   - behavior.analyze        = 用户行为统计（收藏/调成/换走）
//   - buying-analysis（本模块）= 跨多杯的「买点」汇总：从一组酒款配方合并出采购清单，并去重、按使用杯数排序
//
// 同时提供 collectHaveIngredients()：从收藏酒款配方收集「用户已拥有的配料名」，
// 供 recommend.ts 的 haveIngredients 信号使用（显式输入，不触碰 Phase D 红线）。

import { getDrinkById } from './drinks';

export interface ShoppingSpec {
  amount: string;
  drinkName: string;
}

export interface ShoppingItem {
  name: string;          // 配料名
  specs: ShoppingSpec[]; // 该配料在每杯中的用量
  usedByCount: number;   // 被几杯酒用到（排序依据）
}

export interface ShoppingListResult {
  drinksCount: number;       // 参与汇总的酒款数
  ingredientsCount: number;  // 去重后的配料种数
  items: ShoppingItem[];
  exportedAt: string;        // ISO 8601
}

// 从一组酒款 id 收集「用户已拥有的配料名」（用于「根据买点推荐」信号，显式输入）
export function collectHaveIngredients(drinkIds: string[]): string[] {
  const set = new Set<string>();
  for (const id of drinkIds) {
    const d = getDrinkById(id);
    if (d && d.recipe) d.recipe.forEach((r) => set.add(r.name));
  }
  return [...set];
}

// 买点分析：汇总多杯配方 → 按配料去重 → 标注每杯用量与出现杯数 → 按使用频率排序
export function aggregateShoppingList(drinkIds: string[]): ShoppingListResult {
  const byName = new Map<string, ShoppingSpec[]>();
  for (const id of drinkIds) {
    const d = getDrinkById(id);
    if (!d || !d.recipe) continue;
    const drinkName = d.name;
    for (const r of d.recipe) {
      if (!byName.has(r.name)) byName.set(r.name, []);
      byName.get(r.name)!.push({ amount: r.amount, drinkName });
    }
  }
  const items: ShoppingItem[] = [...byName.entries()].map(([name, specs]) => ({
    name,
    specs,
    usedByCount: specs.length
  }));
  items.sort((a, b) => b.usedByCount - a.usedByCount || a.name.localeCompare(b.name));
  return {
    drinksCount: drinkIds.length,
    ingredientsCount: items.length,
    items,
    exportedAt: new Date().toISOString()
  };
}

// 人类可读纯文本（复制到微信 / 备忘录）
export function buildShoppingListText(result: ShoppingListResult): string {
  const lines: string[] = [];
  lines.push('🛒 我的调酒采购清单');
  lines.push(`收藏 ${result.drinksCount} 杯 · 共需 ${result.ingredientsCount} 种配料`);
  lines.push('');
  for (const it of result.items) {
    lines.push(`· ${it.name}（${it.usedByCount} 杯用到）`);
    for (const s of it.specs) lines.push(`    - ${s.amount}（${s.drinkName}）`);
  }
  lines.push('');
  lines.push(`生成时间：${result.exportedAt}`);
  return lines.join('\n');
}
