// 简化风味图谱（Flavor Graph）— 运行时版，同 flavor-graph.ts 逻辑；DevTools 运行此文件。
// 注意：drinks.js 顶部会 require 本文件（buildInsight 用 suggestFromFavorites），形成循环依赖；
// 且 drinks.js 用 `module.exports = {...}` 整体重赋值 exports。循环加载时若在此处捕获 drinks 引用，
// 会拿到重赋值之前的旧空对象。故此处**不在模块加载时**捕获，改在函数内重新 require('./drinks')——
// require 每次返回当前 module.exports，函数调用时 drinks 已完全加载，引用即有效。

var FLAVOR_NUM = { 弱: 1, 中: 2, 强: 3 };
// 导出供 taste-profile 复用（不重复定义）

function flavorVec(d) {
  return [d.flavor.酸, d.flavor.甜, d.flavor.苦, d.flavor.烈, d.flavor.清爽].map(function (lv) {
    return FLAVOR_NUM[lv] || 1;
  });
}

function flavorDistance(a, b) {
  var va = flavorVec(a);
  var vb = flavorVec(b);
  var s = 0;
  for (var i = 0; i < va.length; i++) s += (va[i] - vb[i]) * (va[i] - vb[i]);
  return Math.sqrt(s);
}

function mirrorNeighbors(favs, limit, threshold) {
  limit = limit || 3;
  threshold = threshold || 1.8;
  var DRINKS = require('./drinks').DRINKS;
  var out = [];
  for (var i = 0; i < DRINKS.length; i++) {
    var d = DRINKS[i];
    if (favs.some(function (f) { return f.id === d.id; })) continue;
    var best = null;
    for (var j = 0; j < favs.length; j++) {
      var f = favs[j];
      if (f.baseSpirit === d.baseSpirit) continue;
      var dist = flavorDistance(f, d);
      if (best === null || dist < best) best = dist;
    }
    if (best !== null && best <= threshold) out.push({ d: d, dist: best });
  }
  out.sort(function (a, b) { return a.dist - b.dist; });
  return out.slice(0, limit).map(function (o) { return o.d; });
}

function familyNeighbors(favs, limit) {
  limit = limit || 3;
  var DRINKS = require('./drinks').DRINKS;
  var spirits = {};
  favs.forEach(function (f) { spirits[f.baseSpirit] = true; });
  var out = [];
  for (var i = 0; i < DRINKS.length; i++) {
    var d = DRINKS[i];
    if (favs.some(function (f) { return f.id === d.id; })) continue;
    if (!spirits[d.baseSpirit]) continue;
    out.push(d);
  }
  return out.slice(0, limit);
}

function suggestFromFavorites(favIds) {
  var getDrinkById = require('./drinks').getDrinkById;
  var favs = favIds.map(function (id) { return getDrinkById(id); }).filter(Boolean);
  if (favs.length < 3) return null;
  var mirrors = mirrorNeighbors(favs, 1);
  if (mirrors.length) {
    var m = mirrors[0];
    return { name: m.name, reason: '和你收的酒风味相近，但换了' + m.baseSpirit + '，可以扩宽口味' };
  }
  var fam = familyNeighbors(favs, 1);
  if (fam.length) {
    var f = fam[0];
    return { name: f.name, reason: '和已收藏的' + f.baseSpirit + '系同家族，可以进阶试试' };
  }
  return null;
}

module.exports = {
  FLAVOR_NUM: FLAVOR_NUM,
  flavorDistance: flavorDistance,
  mirrorNeighbors: mirrorNeighbors,
  familyNeighbors: familyNeighbors,
  suggestFromFavorites: suggestFromFavorites
};
