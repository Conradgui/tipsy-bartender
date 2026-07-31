'use strict';
/*
 * scripts/refresh-taxonomy-coverage.js — 用 50 杯真实分布刷新 taxonomy.v1.json 的 coverage。
 *
 * 背景：taxonomy 是筛选维度契约文档，但其 coverage 统计仍停留在 8 杯时代（见 $meta.catalog_size_now:8）。
 * 扩杯至 50 后该统计已失真。本脚本从 data/catalog.v1.json 实时计算各维度覆盖，写回 taxonomy，
 * 并诚实标注 feels/scene 与 single_select 契约的运行时 deviation（filter.ts 当前以多选 OR 实现）。
 *
 * 未来扩杯后只需重跑：npm run refresh:taxonomy
 *
 * 运行：node scripts/refresh-taxonomy-coverage.js
 */
const fs = require('fs');
const path = require('path');
const adapter = require(path.join(__dirname, '..', 'miniprogram', 'utils', 'catalog-adapter.js'));

const ROOT = path.join(__dirname, '..');
const catalog = require(path.join(ROOT, 'data', 'catalog.v1.json'));
const TAX = path.join(ROOT, 'data', 'taxonomy.v1.json');

const names = adapter.loadIngredientNames();
const built = adapter.buildDrinksFromCatalog(catalog, names);
const N = built.length;

// 维度推导（与 run-filter-partition-tests.js 一致）
function condOf(d) {
  const t = d.requiredTools || [];
  const sp = t.some((x) => x === 'muddler' || x === 'fine_strainer' || x === 'bar_spoon');
  if (t.length === 0) return '直调可做';
  if (sp) return '特别工具';
  return '摇合制作';
}
function acidOf(d) {
  const o = { '弱': 1, '中': 2, '强': 3 };
  const sv = o[d.flavor.酸] || 1;
  const sw = o[d.flavor.甜] || 1;
  if (sv > sw) return '偏酸';
  if (sv === sw) return '均衡';
  return '偏甜';
}
function feelOf(d) {
  const l = d.flavor.烈;
  if (l === '弱') return '轻盈';
  if (l === '中') return '平衡';
  return '浓烈';
}
const inv = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [v, k]));
const baseInv = inv(adapter.BASE_SPIRIT_LABEL);
const moodInv = inv(adapter.MOOD_LABEL);
const sceneInv = inv(adapter.SCENE_LABEL);
const collInv = inv(adapter.COLLECTION_LABEL);
const feelInv = { '轻盈': 'light', '平衡': 'medium', '浓烈': 'strong' };
const acidInv = { '偏酸': 'sour', '均衡': 'balanced', '偏甜': 'sweet' };

// coverage 计算：单值维度按 bucket；多标签维度（mood/scene）累加每杯标签
const cov = { baseSpirit: {}, desiredState: {}, alcoholIntensity: {}, flavorPreference: {}, scene: {}, collection: {} };
for (const d of built) {
  const b = baseInv[d.baseSpirit]; if (b) cov.baseSpirit[b] = (cov.baseSpirit[b] || 0) + 1;
  const f = feelInv[feelOf(d)]; if (f) cov.alcoholIntensity[f] = (cov.alcoholIntensity[f] || 0) + 1;
  const a = acidInv[acidOf(d)]; if (a) cov.flavorPreference[a] = (cov.flavorPreference[a] || 0) + 1;
  const c = collInv[d.collection]; if (c) cov.collection[c] = (cov.collection[c] || 0) + 1;
  for (const t of (d.moodTags || [])) { const id = moodInv[t]; if (id) cov.desiredState[id] = (cov.desiredState[id] || 0) + 1; }
  for (const s of (d.scenarios || [])) { const id = sceneInv[s]; if (id) cov.scene[id] = (cov.scene[id] || 0) + 1; }
}

const tax = JSON.parse(fs.readFileSync(TAX, 'utf8'));
const dimKeyMap = {
  baseSpirit: 'baseSpirit',
  desiredState: 'desiredState',
  alcoholIntensity: 'alcoholIntensity',
  flavorPreference: 'flavorPreference',
  scene: 'scene',
  collection: 'collection',
};
for (const [tk, dk] of Object.entries(dimKeyMap)) {
  const dim = tax.dimensions[tk];
  if (!dim) continue;
  const map = cov[dk];
  for (const v of dim.values) {
    const c = map[v.id] || 0;
    v.coverage = c;
    v.coveragePct = +(c / N * 100).toFixed(1);
  }
  if (tk === 'alcoholIntensity') {
    dim.runtime_deviation = 'filter.ts 当前以 feels[] 多选 OR 实现（非 single_select）；维度本质单值（flavor.烈 每杯唯一），建议后续改 radio 单选以符合红线 partition 纪律。';
  }
  if (tk === 'scene') {
    dim.runtime_deviation = 'filter.ts 当前以 scene[] 多选 OR 实现（非 single_select）；scenarios[] 每杯可多场景，属已知 deviation，保留多选 OR。';
  }
}

tax.$meta.catalog_size_now = N;
tax.$meta.catalog_size_target = '50 (首里程碑已达成 2026-07-21)';
tax.$meta.coverage_change_note = `All coverage counts recomputed from ${N} live drinks on 2026-07-21 via refresh-taxonomy-coverage.js. Re-run after any catalog expansion.`;

fs.writeFileSync(TAX, JSON.stringify(tax, null, 2) + '\n', 'utf8');
console.log(`taxonomy.v1.json coverage refreshed for ${N} drinks (with feels/scene deviation notes).`);
