'use strict';
/*
 * scripts/run-filter-partition-tests.js — 筛选维度 partition 不变量回归 + liquid/token 注册守卫。
 *
 * 目的（P1.2 / P1.3，见 plans/ROADMAP.md）：
 *   1. 锁死「所有单值筛选维度在 DRINKS 上是互斥 + 穷举 + 并集=DRINKS.length + 每桶≥1」的 partition 不变量。
 *      这是项目红线（筛选维度必须单选 partition）的工程防线：未来扩杯 / 改数据若破坏该不变量
 *      （如某杯 missing mood、某 partition 桶空 → 选中即空集挫败；或某杯落入未知桶 → drinkMatchesFilter 行为漂移），
 *      本测试立即红灯，避免真机才暴露。
 *   2. liquid 注册守卫：每杯 d.liquid 必须 ∈ tokens.LIQUID 已注册键（LIQUID_KEYS），
 *      防止漏登记 liquid 致 LIQUID[d.liquid] 为 undefined 全页崩溃（历史红线坑）。
 *   3. baseSpirit 注册守卫：每杯 d.baseSpirit 必须 ∈ 7 个 canonical 中文标签。
 *   4. 末尾打印各维度在 50 杯下的真实分布，作为 taxonomy.v1.json coverage 刷新的事实输入。
 *
 * 复用 catalog-adapter.js（纯函数、不引 wx/storage/behavior），直接吃 data/catalog.v1.json 源，
 * 与运行时加载链一致，不依赖同步副本。
 *
 * 运行：npm run test:partition   (或 node scripts/run-filter-partition-tests.js)
 */

const path = require('path');
const adapter = require(path.join(__dirname, '..', 'miniprogram', 'utils', 'catalog-adapter.js'));

const DATA = path.join(__dirname, '..', 'data');
const catalog = require(path.join(DATA, 'catalog.v1.json'));
const names = adapter.loadIngredientNames();

let built;
try {
  built = adapter.buildDrinksFromCatalog(catalog, names);
} catch (e) {
  console.error('FATAL: buildDrinksFromCatalog 失败 — ' + e.message);
  process.exit(1);
}

const results = [];
function rec(name, pass, info) {
  results.push({ name, pass: !!pass, info: info || '' });
  console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${info ? '  — ' + info : ''}`);
}

const N = built.length;

// ---------------------------------------------------------------------------
// 维度推导（与 miniprogram/utils/filter.ts / discover.ts 的逻辑保持一致）
// ---------------------------------------------------------------------------
function condOf(d) {
  const tools = d.requiredTools || [];
  const hasSpecial = tools.some((t) => t === 'muddler' || t === 'fine_strainer' || t === 'bar_spoon');
  if (tools.length === 0) return '直调可做';
  if (hasSpecial) return '特别工具';
  return '摇合制作'; // 工具非空且无特别工具 → 标准摇合
}
function acidOf(d) {
  const o = { '弱': 1, '中': 2, '强': 3 };
  const sv = o[d.flavor.酸] || 1;
  const sw = o[d.flavor.甜] || 1;
  if (sv > sw) return '偏酸';
  if (sv === sw) return '均衡';
  return '偏甜';
}
function bitterOf(d) { return d.flavor.苦 === '弱' ? '不苦' : '微苦'; }
function bodyOf(d) { return d.flavor.清爽 === '弱' ? '清爽' : '醇和'; }
function feelOf(d) { // 本质单值（flavor.烈 每杯唯一）；代码当前多选 OR，列 deviation
  const l = d.flavor.烈;
  if (l === '弱') return '轻盈';
  if (l === '中') return '平衡';
  return '浓烈';
}

const MOOD_LABELS = ['放松', '开心', '热闹', '安静'];
const FEEL_LABELS = ['轻盈', '平衡', '浓烈'];
const BASE_LABELS = Object.keys(adapter.BASE_SPIRIT_LABEL).map((k) => adapter.BASE_SPIRIT_LABEL[k]);
const LIQUID_KEYS = Object.keys(adapter.LIQUID_KEYS);

// partition 校验：单值维度，每杯恰好落入一个 allowed 桶
function checkPartition(label, bucketFn, allowed) {
  const dist = {};
  let outOfDomain = 0;
  for (const d of built) {
    const b = bucketFn(d);
    if (!allowed.includes(b)) outOfDomain++;
    dist[b] = (dist[b] || 0) + 1;
  }
  const unionEq = Object.values(dist).reduce((a, c) => a + c, 0) === N;
  const eachAtLeast1 = allowed.every((b) => (dist[b] || 0) >= 1);
  const pass = outOfDomain === 0 && unionEq && eachAtLeast1;
  return { pass, dist, info: `outOfDomain=${outOfDomain} unionEq=${unionEq} each≥1=${eachAtLeast1}` };
}

// ---------------------------------------------------------------------------
// P1.2-a 单值 partition 维度不变量
// ---------------------------------------------------------------------------
const pBase = checkPartition('baseSpirit', (d) => d.baseSpirit, BASE_LABELS);
rec('PART-BASE-1 基酒 partition（互斥+穷举+并集=50+每桶≥1）', pBase.pass, pBase.info + ' ' + JSON.stringify(pBase.dist));

const pColl = checkPartition('collection', (d) => d.collection, ['经典必喝', '清爽易饮', '风味进阶']);
rec('PART-COLL-1 精选集 partition', pColl.pass, pColl.info + ' ' + JSON.stringify(pColl.dist));

const pCond = checkPartition('condPref', condOf, ['直调可做', '摇合制作', '特别工具']);
rec('PART-COND-1 设备复杂度 partition（直调/摇合/特别工具）', pCond.pass, pCond.info + ' ' + JSON.stringify(pCond.dist));

const pAcid = checkPartition('acidPref', acidOf, ['偏酸', '均衡', '偏甜']);
rec('PART-ACID-1 酸甜 partition（偏酸/均衡/偏甜）', pAcid.pass, pAcid.info + ' ' + JSON.stringify(pAcid.dist));

const pBitter = checkPartition('bitterPref', bitterOf, ['不苦', '微苦']);
rec('PART-BITTER-1 苦度 partition（不苦/微苦）', pBitter.pass, pBitter.info + ' ' + JSON.stringify(pBitter.dist));

const pBody = checkPartition('bodyPref', bodyOf, ['清爽', '醇和']);
rec('PART-BODY-1 口感 partition（清爽/醇和）', pBody.pass, pBody.info + ' ' + JSON.stringify(pBody.dist));

// mood：单选收窄维度。保证「选中任一 mood 不会空集」= 每杯至少 1 个 canonical mood + 4 标签全覆盖
const moodCoverage = {};
let moodEmpty = 0;
let moodOutOfDomain = 0;
for (const d of built) {
  if (!d.moodTags || d.moodTags.length === 0) moodEmpty++;
  for (const t of d.moodTags || []) {
    if (!MOOD_LABELS.includes(t)) moodOutOfDomain++;
    moodCoverage[t] = (moodCoverage[t] || 0) + 1;
  }
}
const moodEachAtLeast1 = MOOD_LABELS.every((m) => (moodCoverage[m] || 0) >= 1);
rec('PART-MOOD-1 每杯≥1 canonical mood 且 4 标签全覆盖（选中任一 mood 不会空集）',
  moodEmpty === 0 && moodOutOfDomain === 0 && moodEachAtLeast1,
  `empty=${moodEmpty} outOfDomain=${moodOutOfDomain} each≥1=${moodEachAtLeast1} ` + JSON.stringify(moodCoverage));

// feels：本质单值（flavor.烈 每杯唯一），但 filter.ts 当前以 feels[] 多选 OR 实现 → 已知 deviation
const feelDist = {};
let feelOutOfDomain = 0;
for (const d of built) {
  const f = feelOf(d);
  if (!FEEL_LABELS.includes(f)) feelOutOfDomain++;
  feelDist[f] = (feelDist[f] || 0) + 1;
}
rec('PART-FEEL-1 酒感本质单值 partition（flavor.烈 每杯唯一 → 轻盈/平衡/浓烈穷举）[deviation: UI 当前多选 OR]',
  feelOutOfDomain === 0 && Object.values(feelDist).reduce((a, c) => a + c, 0) === N,
  `outOfDomain=${feelOutOfDomain} ` + JSON.stringify(feelDist));

// scene：多值维度（scenarios[]），非 partition；保证「选中任一 scene 不会空集」= 每杯至少 1 个 canonical scene
const SCENE_LABELS = Object.keys(adapter.SCENE_LABEL).map((k) => adapter.SCENE_LABEL[k]);
const sceneCoverage = {};
let sceneEmpty = 0;
let sceneOutOfDomain = 0;
for (const d of built) {
  if (!d.scenarios || d.scenarios.length === 0) sceneEmpty++;
  for (const s of d.scenarios || []) {
    if (!SCENE_LABELS.includes(s)) sceneOutOfDomain++;
    sceneCoverage[s] = (sceneCoverage[s] || 0) + 1;
  }
}
const sceneEachAtLeast1 = SCENE_LABELS.every((s) => (sceneCoverage[s] || 0) >= 1);
rec('PART-SCENE-1 每杯≥1 canonical scene 且 4 标签全覆盖 [deviation: 多值维度，UI 多选 OR]',
  sceneEmpty === 0 && sceneOutOfDomain === 0 && sceneEachAtLeast1,
  `empty=${sceneEmpty} outOfDomain=${sceneOutOfDomain} each≥1=${sceneEachAtLeast1} ` + JSON.stringify(sceneCoverage));

// ---------------------------------------------------------------------------
// P1.3 liquid / token 注册守卫
// ---------------------------------------------------------------------------
const liquidBad = built.filter((d) => !LIQUID_KEYS.includes(d.liquid)).map((d) => d.id);
rec('GUARD-LIQUID-1 每杯 liquid ∈ tokens.LIQUID 已注册键（防 LIQUID[d.liquid] undefined 崩溃）',
  liquidBad.length === 0, liquidBad.length ? '未注册: ' + liquidBad.join(',') : '全部 ' + LIQUID_KEYS.length + ' 键合法');

const baseBad = built.filter((d) => !BASE_LABELS.includes(d.baseSpirit)).map((d) => d.id);
rec('GUARD-BASE-1 每杯 baseSpirit ∈ 7 个 canonical 中文标签',
  baseBad.length === 0, baseBad.length ? '越界: ' + baseBad.join(',') : '全部合法');

// flavor 五维等级合法（兜底，重复 CRI 但不依赖 CRI 顺序）
const flavorOk = built.every((d) => ['酸', '甜', '苦', '烈', '清爽'].every((k) => ['弱', '中', '强'].includes(d.flavor[k])));
rec('GUARD-FLAVOR-1 flavor 五维均为 弱/中/强', flavorOk);

// ---------------------------------------------------------------------------
// 真实分布输出（taxonomy.v1.json coverage 刷新输入）
// ---------------------------------------------------------------------------
console.log('\n=== 50 杯真实分布（taxonomy coverage 刷新输入）===');
console.log('baseSpirit :', JSON.stringify(pBase.dist));
console.log('collection :', JSON.stringify(pColl.dist));
console.log('condPref   :', JSON.stringify(pCond.dist));
console.log('acidPref   :', JSON.stringify(pAcid.dist));
console.log('bitterPref :', JSON.stringify(pBitter.dist));
console.log('bodyPref   :', JSON.stringify(pBody.dist));
console.log('moodTags   :', JSON.stringify(moodCoverage));
console.log('feel(本质) :', JSON.stringify(feelDist));
console.log('scene      :', JSON.stringify(sceneCoverage));

const failed = results.filter((r) => !r.pass);
console.log(`\n=== Filter Partition & Guard Test Report ===`);
console.log(`${results.length - failed.length}/${results.length} passed.`);
if (failed.length) {
  console.log('FAILED: ' + failed.map((f) => f.name).join(', '));
  process.exit(1);
}
console.log('ALL GREEN — partition 不变量锁死，liquid/baseSpirit 注册守卫通过。');
process.exit(0);
