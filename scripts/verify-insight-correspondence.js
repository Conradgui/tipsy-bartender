// 验证：酒柜「分析语」卡与首页推荐卡基于同一套口味模型（learnFromBehavior）联动对应
// 对应推荐系统「其二」：两卡相互联动、相互对应。
// 用法：node scripts/verify-insight-correspondence.js
'use strict';

// ---- mock wx storage（必须在 require 业务模块前）----
const store = {};
global.wx = {
  getStorageSync: function (k) { return k in store ? store[k] : ''; },
  setStorageSync: function (k, v) { store[k] = v; }
};

// 加载顺序：behavior → recommend(会带起 drinks/flavor-graph) → drinks
const behavior = require('../miniprogram/utils/behavior.js');
const recommend = require('../miniprogram/utils/recommend.js');
const drinks = require('../miniprogram/utils/drinks.js');

// 选金酒酒款作为「用户偏好」信号源（与首页推荐同一向量）
const ginDrinks = drinks.DRINKS.filter(function (d) { return d.baseSpirit === '金酒'; });
if (ginDrinks.length < 3) { console.error('FAIL: 金酒酒款不足 3 杯'); process.exit(1); }
const favIds = ginDrinks.slice(0, 3).map(function (d) { return d.id; });

// 收藏这 3 杯（组件层保证有收藏才显示分析语）
store['favorites'] = favIds.slice();

// 构造行为库：每杯 调成2次 + 浏览3次 + 停留，让 learnFromBehavior 激活且金酒亲和度最高
const now = Date.now();
const stats = {};
favIds.forEach(function (id) {
  stats[id] = {
    impressionCount: 0,
    detailViewCount: 3,
    makeStartCount: 0,
    makeCompleteCount: 2,
    swapAwayCount: 0,
    dwellMsTotal: 60000,
    dwellCount: 6,
    lastViewedAt: now,
    lastMadeAt: now
  };
});
// 再加一杯非金酒（威士忌）只有 1 次浏览，制造对比
const whisky = drinks.DRINKS.find(function (d) { return d.baseSpirit === '威士忌'; });
if (whisky) {
  stats[whisky.id] = {
    impressionCount: 0, detailViewCount: 1, makeStartCount: 0,
    makeCompleteCount: 0, swapAwayCount: 0, dwellMsTotal: 0, dwellCount: 0,
    lastViewedAt: now, lastMadeAt: 0
  };
}
store['behaviorStore'] = { schemaVersion: 1, stats: stats, events: [] };

// ---- 运行（与 tab-favorites 组件一致：learnFromBehavior + rankDrinks 榜首）----
const learned = recommend.learnFromBehavior();
const ranked = recommend.rankDrinks({}, learned);
const topDrink = ranked.length ? { id: ranked[0].id, name: ranked[0].name } : undefined;
const insight = drinks.buildInsight({ learned: learned, topDrink: topDrink });

// ---- 断言 ----
let pass = 0, fail = 0;
function assert(name, cond) {
  if (cond) { pass++; console.log('  ✓ ' + name); }
  else { fail++; console.log('  ✗ ' + name); }
}

console.log('A. 埋点口味模型激活且金酒为最高亲和度基酒');
assert('learnFromBehavior.active === true', learned.active === true);
const affKeys = Object.keys(learned.baseSpiritAffinity || {});
const topAffSpirit = affKeys.length
  ? affKeys.slice().sort(function (a, b) { return learned.baseSpiritAffinity[b] - learned.baseSpiritAffinity[a]; })[0]
  : null;
assert('金酒 在 baseSpiritAffinity 中且最高', topAffSpirit === '金酒');

console.log('B. 推荐榜首与口味模型一致（首页推荐卡倾向）');
const topDrinkObj = ranked.length ? drinks.getDrinkById(ranked[0].id) : null;
assert('rankDrinks 榜首基酒 === 金酒', !!topDrinkObj && topDrinkObj.baseSpirit === '金酒');
assert('推荐榜首的基酒属于 learned 亲和度集合', !!topDrinkObj && !!learned.baseSpiritAffinity[topDrinkObj.baseSpirit]);

console.log('C. 分析语与推荐卡同源（联动对应）');
assert('buildInsight 文本含「金酒」', insight.body.indexOf('金酒') >= 0);
assert('buildInsight 给出与推荐榜首一致的「试试 X」建议', !topDrink || insight.body.indexOf(topDrink.name) >= 0);
assert('分析语 label 合理', insight.label === '你的口味偏好' || insight.label === '口味轮廓正在成形');

console.log('D. 回归：无 learned 时退回收藏证据口径，不报错');
const insightFallback = drinks.buildInsight({});
assert('无 learned 时仍产出 label/body', !!insightFallback.label && !!insightFallback.body);

console.log('\n结果: ' + pass + ' 通过, ' + fail + ' 失败');
process.exit(fail ? 1 : 0);
