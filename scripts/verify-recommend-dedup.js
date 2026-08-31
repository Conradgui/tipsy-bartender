// 验证脚本：推荐卡片去重 + 实时优化（埋点联动）
// 忠实复刻 components/tab-discover 的会话队列逻辑（fillQueue/presentNext），
// 直接驱动运行时引擎 utils/recommend.js + 埋点 utils/behavior.js（mock wx 存储）。

'use strict';

// ── mock wx 存储（内存实现）──
const mem = {};
global.wx = {
  getStorageSync: (k) => (Object.prototype.hasOwnProperty.call(mem, k) ? mem[k] : ''),
  setStorageSync: (k, v) => { mem[k] = v; }
};

const behavior = require('../miniprogram/utils/behavior');
const { buildExplorationBand, learnFromBehavior, rankDrinks, getDrinkById } = require('../miniprogram/utils/recommend');
const { mirrorNeighbors, familyNeighbors } = require('../miniprogram/utils/flavor-graph');
const { DRINKS } = require('../miniprogram/utils/drinks');

const REFILL = 8;
let failures = 0;
function assert(cond, msg) {
  if (!cond) { failures++; console.error('  ✗ FAIL: ' + msg); }
  else { console.log('  ✓ ' + msg); }
}

// 模拟一个 discover 会话队列（与组件逻辑一致）
function makeSession(prefs) {
  let recBand = [];
  let sessionSeen = [];
  let presSeq = 0;
  function fillQueue() {
    let band = buildExplorationBand(prefs, REFILL, true, undefined, sessionSeen);
    if (!band.length) {
      sessionSeen = [];
      band = buildExplorationBand(prefs, REFILL, true, undefined, []);
    }
    recBand = band;
  }
  function presentNext() {
    if (!recBand.length) fillQueue();
    if (!recBand.length) return null;
    const r = recBand[0];
    recBand = recBand.slice(1);
    sessionSeen = sessionSeen.concat(r.id);
    return r;
  }
  return { presentNext, get seen() { return sessionSeen; } };
}

console.log('\n=== 1. 目录规模 ===');
const N = DRINKS.length;
console.log('  目录酒数 = ' + N);
assert(N >= 40, '目录酒数充足（>=40）');

console.log('\n=== 2. 连续换一杯 60 次：一轮内零重复 + 去重生效 ===');
const sess = makeSession({});
const order = [];
let immediateRepeat = 0;
for (let i = 0; i < 60; i++) {
  const r = sess.presentNext();
  if (!r) { failures++; console.error('  ✗ 第' + i + '次换一杯返回 null（队列空）'); break; }
  if (order.length && order[order.length - 1] === r.id) immediateRepeat++;
  order.push(r.id);
}
assert(immediateRepeat === 0, '60 次换一杯无任何「上一杯==这一杯」即时重复');
// 单轮（前 N 杯）必须零重复；重复只应在整目录耗尽后的新一轮回绕出现
const firstRepeat = (() => {
  const seenIdx = {};
  for (let i = 0; i < order.length; i++) {
    if (seenIdx[order[i]] !== undefined) return i;
    seenIdx[order[i]] = i;
  }
  return -1;
})();
assert(firstRepeat === -1 || firstRepeat >= N, '重复仅在展示满 ' + N + ' 杯后的新一轮回绕出现（非固定 8 张循环）');
const uniqRound = new Set(order.slice(0, N)).size;
assert(uniqRound === N, '单轮 ' + N + ' 杯全部唯一（严格去重，打破循环展示）');
console.log('  展示序列前 12 杯: ' + order.slice(0, 12).join(' → '));

console.log('\n=== 4. 行为埋点 → 学习联动：浏览/点击/停留/调成驱动偏好 ===');
// 重置存储，针对某一杯金酒做密集互动
mem['behaviorStore'] = undefined;
const target = DRINKS.find((d) => d.baseSpirit === '金酒');
assert(!!target, '找到一杯金酒作互动标的: ' + (target && target.name));
const tid = target.id;
// 模拟用户：看了详情 + 停留 30s + 调成 1 次 + 看了推荐卡
behavior.recordEvent({ type: 'detail_view', drinkId: tid, source: 'detail', navigationEntryId: 'nav_' + tid + '_1' });
behavior.recordDwell(tid, 30000, 'detail');
behavior.recordEvent({ type: 'recommendation_impression', drinkId: tid, source: 'discover', presentationId: 'pres_a_' + tid });
behavior.incrementMakeComplete(tid);
const learned = learnFromBehavior();
console.log('  learned.active=' + learned.active + ' sampleSize=' + learned.sampleSize +
  ' baseSpiritAffinity=' + JSON.stringify(learned.baseSpiritAffinity));
assert(learned.active === true, '累计互动达标 → 学习激活(active=true)');
assert(learned.baseSpiritAffinity && learned.baseSpiritAffinity['金酒'] > 0, '金酒亲和度被注入（行为信号生效）');
assert(learned.sampleSize >= 5, 'sampleSize 达活跃度地板（>=5）');

console.log('\n=== 5. 偏好变化后重排：金酒标的会进入高分带前位 ===');
const ranked = buildExplorationBand({ mood: '开心' }, 12, true, undefined, []);
const posTarget = ranked.findIndex((r) => r.id === tid);
console.log('  标的在 mood=开心 探索带中的下标 = ' + posTarget + ' / ' + ranked.length);
assert(posTarget >= 0, '标的（金酒+被互动）出现在探索带内');

console.log('\n=== 6. 实时优化：行为埋点注入打分并改变推荐输出（real-time）===');
// buildExplorationBand 的 useBehavior=true 在每次补充队列时实时调用 learnFromBehavior()，
// 行为信号按亲和度维度给该基酒全部酒 +4（封顶 12，软信号防过拟合）。证明两点：
// (a) 信号确实进入打分（0 分酒 → +4）；(b) 当分数接近时，行为改变实际生成的推荐带。
mem['behaviorStore'] = undefined;
const tGin = DRINKS.find((d) => d.baseSpirit === '金酒' && (rankDrinks({ mood: '开心' }, undefined).find((r) => r.id === d.id).score === 0));
assert(!!tGin, '找到一杯 mood=开心 原始分=0 的金酒作标的: ' + (tGin && tGin.name));
const sNo = rankDrinks({ mood: '开心' }, undefined).find((r) => r.id === tGin.id).score;
behavior.recordEvent({ type: 'detail_view', drinkId: tGin.id, source: 'detail', navigationEntryId: 'nav_gin' });
behavior.recordDwell(tGin.id, 30000, 'detail');
behavior.incrementMakeComplete(tGin.id);
const learnedGin = learnFromBehavior();
const sWith = rankDrinks({ mood: '开心' }, learnedGin).find((r) => r.id === tGin.id).score;
console.log('  (a) 标的(mood=开心)打分: 无行为=' + sNo + ' → 有行为=' + sWith);
assert(sWith > sNo && sWith <= 12, '行为埋点注入打分且封顶≤12（信号落地生效：' + sNo + '→' + sWith + '）');
// (b) 显式偏好为朗姆酒时，金酒行为把金酒酒拉入推荐带（分数接近 → 行为决定成员）
const bandOff = buildExplorationBand({ baseSpirits: ['朗姆酒'] }, 8, false, undefined, []).map((r) => r.id).sort();
const bandOn = buildExplorationBand({ baseSpirits: ['朗姆酒'] }, 8, true, undefined, []).map((r) => r.id).sort();
const changed = JSON.stringify(bandOff) !== JSON.stringify(bandOn);
const ginOff = bandOff.filter((id) => getDrinkById(id).baseSpirit === '金酒').length;
const ginOn = bandOn.filter((id) => getDrinkById(id).baseSpirit === '金酒').length;
console.log('  (b) 显式偏好=朗姆酒 时推荐带金酒数: 无行为=' + ginOff + ' → 有行为=' + ginOn + '；内容变化=' + changed);
assert(changed && ginOn > ginOff, '行为埋点在分数接近时改变实际推荐输出（实时优化联动生效）');

console.log('\n=== 7. dwellUnits 封顶：停留 10 分钟以上只计 10 单位 ===');
mem['behaviorStore'] = undefined;
const t2 = DRINKS.find((d) => d.baseSpirit === '威士忌');
behavior.recordEvent({ type: 'detail_view', drinkId: t2.id, source: 'detail', navigationEntryId: 'nav_' + t2.id });
behavior.recordDwell(t2.id, 20 * 60 * 1000, 'detail'); // 20 分钟
const stat = behavior.getDrinkStat(t2.id);
assert(stat.dwellMsTotal <= 10 * 60 * 1000, '单次停留封顶 10 分钟（dwellMsTotal=' + stat.dwellMsTotal + '）');

console.log('\n=== 8. 关系图谱组合层（主流程，非酒柜专属）===');
// 架构：第一层 scoreDrink 算「倾向分」为主；第二层图谱只做组合（anchorId=当前卡），不推翻分数。
const G = DRINKS.find((d) => d.baseSpirit === '金酒');
const fam = familyNeighbors([G], 1)[0];
const mir = mirrorNeighbors([G], 1)[0];
assert(!!fam && !!mir, '锚点 G=' + G.name + ' 有同族(' + fam.name + ')/跨界(' + mir.name + ')邻居');

// 8a. 主流程+anchorId：图谱把当前卡邻居稳定注入下一轮（与无锚点对照）
let famNo = 0, famYes = 0, mirNo = 0, mirYes = 0;
const T8 = 400;
for (let i = 0; i < T8; i++) {
  const no = buildExplorationBand({ mood: '开心' }, 8, true, undefined, [], undefined).map((r) => r.id);
  const yes = buildExplorationBand({ mood: '开心' }, 8, true, undefined, [], G.id).map((r) => r.id);
  if (no.indexOf(fam.id) >= 0) famNo++;
  if (yes.indexOf(fam.id) >= 0) famYes++;
  if (no.indexOf(mir.id) >= 0) mirNo++;
  if (yes.indexOf(mir.id) >= 0) mirYes++;
}
console.log('  同族 ' + fam.name + ' 进带: 无锚点=' + (famNo / T8).toFixed(2) + ' / 有锚点=' + (famYes / T8).toFixed(2));
console.log('  跨界 ' + mir.name + ' 进带: 无锚点=' + (mirNo / T8).toFixed(2) + ' / 有锚点=' + (mirYes / T8).toFixed(2));
assert(famYes >= T8 - 2 && famNo <= 2, '主流程传 anchorId 后，当前卡同族邻居稳定进入推荐带（图谱组合生效）');
assert(mirYes >= T8 - 2 && mirNo <= 2, '主流程传 anchorId 后，当前卡跨界邻居稳定进入推荐带（图谱组合生效）');

// 8b. 分数优先：带首 2 杯(分数主导核心)始终保留，图谱注入不喧宾夺主
const top2 = rankDrinks({ mood: '开心' }, undefined).slice(0, 2).map((r) => r.id);
let top2Kept = 0;
for (let i = 0; i < 150; i++) {
  const band = buildExplorationBand({ mood: '开心' }, 8, true, undefined, [], G.id).map((r) => r.id);
  if (top2.every((id) => band.indexOf(id) >= 0)) top2Kept++;
}
console.log('  最高分 2 杯在带中的保留率 = ' + (top2Kept / 150).toFixed(2) + '（top2=' + top2.join(',') + '）');
assert(top2Kept === 150, '分数主导核心(带首 2 杯)始终保留，图谱仅替换低优先尾卡（不推翻倾向）');

// 8c. 冷启动/无有效锚点：图谱为 no-op，不影响推荐（符合"公式为主"）
let noop = 0;
for (let i = 0; i < 80; i++) {
  const a = new Set(buildExplorationBand({ mood: '开心' }, 8, true, undefined, [], undefined).map((r) => r.id));
  const b = new Set(buildExplorationBand({ mood: '开心' }, 8, true, undefined, [], 'nonexistent_id').map((r) => r.id));
  if (a.size === b.size && [...a].every((id) => b.has(id))) noop++;
}
assert(noop === 80, '冷启动/无有效锚点时图谱不生效（anchorId 不可解析 → 与无锚点一致）');

console.log('\n' + (failures === 0 ? '✅ 全部通过' : '❌ 失败 ' + failures + ' 项'));
process.exit(failures === 0 ? 0 : 1);
