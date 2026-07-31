// 买点分析（运行时版，同 buying-analysis.ts 逻辑；DevTools 运行此文件）

const { getDrinkById } = require('./drinks');

function collectHaveIngredients(drinkIds) {
  const set = new Set();
  for (const id of drinkIds) {
    const d = getDrinkById(id);
    if (d && d.recipe) d.recipe.forEach((r) => set.add(r.name));
  }
  return [...set];
}

function aggregateShoppingList(drinkIds) {
  const byName = new Map();
  for (const id of drinkIds) {
    const d = getDrinkById(id);
    if (!d || !d.recipe) continue;
    const drinkName = d.name;
    for (const r of d.recipe) {
      if (!byName.has(r.name)) byName.set(r.name, []);
      byName.get(r.name).push({ amount: r.amount, drinkName });
    }
  }
  const items = [...byName.entries()].map(([name, specs]) => ({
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

function buildShoppingListText(result) {
  const lines = [];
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

module.exports = { collectHaveIngredients, aggregateShoppingList, buildShoppingListText };
