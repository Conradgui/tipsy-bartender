// 酒柜口味画像：运行时版，同 taste-profile.ts 逻辑；DevTools 运行此文件。
//
// 【循环依赖纪律】不在模块加载时捕获 drinks / taste-copy / flavor-graph，改在函数内 require
// （require 每次返回当前 module.exports，调用时依赖已加载完毕）。本文件顶层不 require('./drinks')，
// 因此 drinks↔taste-profile 不构成加载期环。见 flavor-graph.js 顶部同款说明。

var FLAVOR_KEYS = ['酸', '甜', '苦', '烈', '清爽'];
var FLAVOR_SIG_ORDER = ['酸结构', '甜结构', '苦结构', '烈结构', '清爽结构'];

// 出卡门槛：收藏 >=5 杯 且 存在明确基酒倾向（topFamilyPct >= 0.20）
var MIN_TOTAL = 5;
var MIN_TOP_FAMILY_PCT = 0.2;

function toFlavorVec(d) {
  var FLAVOR_NUM = require('./flavor-graph').FLAVOR_NUM;
  return {
    酸: FLAVOR_NUM[d.flavor.酸] || 1,
    甜: FLAVOR_NUM[d.flavor.甜] || 1,
    苦: FLAVOR_NUM[d.flavor.苦] || 1,
    烈: FLAVOR_NUM[d.flavor.烈] || 1,
    清爽: FLAVOR_NUM[d.flavor.清爽] || 1,
  };
}

// 单杯打标：未知基酒直接抛错（数据脏就显式崩，绝不静默归到错误类别）。
function tagDrink(d) {
  var BASE_SPIRITS = require('./drinks').BASE_SPIRITS;
  if (BASE_SPIRITS.indexOf(d.baseSpirit) < 0) {
    throw new Error('tagDrink: 未知基酒「' + d.baseSpirit + '」(drinkId=' + d.id + ')，无法归类到关系图谱');
  }
  var vec = toFlavorVec(d);
  var maxIdx = 0;
  var maxVal = -1;
  FLAVOR_KEYS.forEach(function (k, i) {
    var v = vec[k];
    if (v > maxVal) {
      maxVal = v;
      maxIdx = i;
    }
  });
  // 全弱（maxVal<=1）：兜底归清爽结构
  var flavorSig = maxVal <= 1 ? '清爽结构' : FLAVOR_SIG_ORDER[maxIdx];
  return { drinkId: d.id, family: d.baseSpirit, flavorSig: flavorSig, flavorVec: vec };
}

// 批量打标：跳过解析不出的脏 id；单杯归类异常也跳过。
function tagFavorites(ids) {
  var getDrinkById = require('./drinks').getDrinkById;
  var tags = [];
  for (var i = 0; i < ids.length; i++) {
    var d = getDrinkById(ids[i]);
    if (!d) continue;
    try {
      tags.push(tagDrink(d));
    } catch (e) {
      continue;
    }
  }
  return tags;
}

// 占比聚合：count + pct（精确浮点，不舍入，保证 sum === 1）+ top（并列按字母序稳定打破）
function aggregate(tags) {
  var familyCount = {};
  var flavorSigCount = {};
  var total = 0;
  for (var i = 0; i < tags.length; i++) {
    var t = tags[i];
    familyCount[t.family] = (familyCount[t.family] || 0) + 1;
    flavorSigCount[t.flavorSig] = (flavorSigCount[t.flavorSig] || 0) + 1;
    total += 1;
  }
  var familyPct = {};
  var flavorSigPct = {};
  Object.keys(familyCount).forEach(function (k) {
    familyPct[k] = familyCount[k] / total;
  });
  Object.keys(flavorSigCount).forEach(function (k) {
    flavorSigPct[k] = flavorSigCount[k] / total;
  });
  var topFamily = topKey(familyCount);
  var topFlavorSig = topKey(flavorSigCount);
  return {
    total: total,
    familyCount: familyCount,
    flavorSigCount: flavorSigCount,
    familyPct: familyPct,
    flavorSigPct: flavorSigPct,
    topFamily: topFamily,
    topFlavorSig: topFlavorSig,
    topFamilyPct: topFamily ? familyPct[topFamily] || 0 : 0,
    topFlavorSigPct: topFlavorSig ? flavorSigPct[topFlavorSig] || 0 : 0,
  };
}

// 选文案：按门槛决定出卡 + 查文案库；null = 数据不足。
function pickProfileCard(agg, options) {
  options = options || {};
  var total = options.total != null ? options.total : agg.total;
  if (total < MIN_TOTAL) return null;
  if (!agg.topFamily || !agg.topFlavorSig) return null;
  if (agg.topFamilyPct < MIN_TOP_FAMILY_PCT) return null;

  var familyBucket = familyBucketOf(agg.topFamilyPct);
  var flavorBucket = flavorBucketOf(agg.topFlavorSigPct);

  var tasteCopy = require('./taste-copy');
  var suggestFromFavorites = require('./flavor-graph').suggestFromFavorites;
  var suggestion = options.ids ? suggestFromFavorites(options.ids) : undefined;

  var res = tasteCopy.lookupCopy(
    tasteCopy.TASTE_COPY,
    agg.topFamily,
    agg.topFlavorSig,
    familyBucket,
    flavorBucket,
    agg.topFamilyPct,
    agg.topFlavorSigPct,
    suggestion
  );

  return {
    source: 'graph-bucket',
    family: agg.topFamily,
    flavorSig: agg.topFlavorSig,
    familyPct: agg.topFamilyPct,
    flavorSigPct: agg.topFlavorSigPct,
    label: res.label,
    body: res.body,
  };
}

// 并列时按字母序稳定打破（先按 count 降序，相等取字典序更小者）
function topKey(count) {
  var keys = Object.keys(count);
  if (!keys.length) return null;
  keys.sort(function (a, b) {
    var d = count[b] - count[a];
    if (d !== 0) return d;
    return a < b ? -1 : 1;
  });
  return keys[0];
}

// 区间桶：>=0.40 主线(high) / [0.20,0.40) 偏好(mid) / <0.20 偶尔(low)
function familyBucketOf(pct) {
  if (pct >= 0.4) return 'family.high';
  if (pct >= 0.2) return 'family.mid';
  return 'family.low';
}

function flavorBucketOf(pct) {
  if (pct >= 0.4) return 'flavorSig.high';
  if (pct >= 0.2) return 'flavorSig.mid';
  return 'flavorSig.low';
}

module.exports = {
  MIN_TOTAL: MIN_TOTAL,
  MIN_TOP_FAMILY_PCT: MIN_TOP_FAMILY_PCT,
  tagDrink: tagDrink,
  tagFavorites: tagFavorites,
  aggregate: aggregate,
  pickProfileCard: pickProfileCard,
  familyBucketOf: familyBucketOf,
  flavorBucketOf: flavorBucketOf,
};
