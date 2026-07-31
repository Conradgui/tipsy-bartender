// 酒品数据加载链 — Canonical Runtime Integration (CRI). CommonJS mirror.
// 加载链：catalog 副本 → canonicalGuard → adapter → legacyGuard → DRINKS；失败回退 fallback。
'use strict';
var getFavorites = require('./storage').getFavorites;
var getMakeCompleteCount = require('./behavior').getMakeCompleteCount;
var buildDrinks = require('./catalog-adapter').buildDrinks;
var FALLBACK_DRINKS = require('./drinks-fallback').FALLBACK_DRINKS;

// 运行时数据：优先来自 catalog 同步副本，失败回退 Legacy 快照。
var DRINKS = buildDrinks(FALLBACK_DRINKS);

function getDrinkById(id) {
  return DRINKS.find(function (d) { return d.id === id; });
}

var DISCOVERY_COLLECTIONS = ['经典必喝', '清爽易饮', '风味进阶'];
var BASE_SPIRITS = ['金酒', '威士忌', '朗姆', '伏特加', '龙舌兰', '白兰地', '清酒'];

function deriveLead(list) {
  var citrus = list.some(function (d) { return d.liquid === 'citrus' || d.liquid === 'grass'; });
  var sour = list.filter(function (d) { return d.flavor['酸'] !== '弱'; }).length;
  var fresh = list.filter(function (d) { return d.flavor['清爽'] !== '弱'; }).length;
  if (citrus) return '柑橘系、带清爽的酸感';
  if (sour >= fresh && sour > 0) return '明亮的酸感';
  if (fresh > 0) return '轻盈清爽';
  return '顺口易饮';
}

function buildInsight() {
  var ids = getFavorites();
  var favCount = ids.length;
  var list = ids.map(function (id) { return getDrinkById(id); }).filter(Boolean);

  var madeCount = 0;
  var repeatCount = 0;
  var evidenceDrinkCount = 0;
  for (var i = 0; i < ids.length; i++) {
    var m = getMakeCompleteCount(ids[i]);
    if (m >= 1) madeCount += 1;
    if (m >= 2) repeatCount += 1;
    evidenceDrinkCount += 1;
  }

  var evidenceScore = favCount + madeCount + repeatCount * 2;
  var established = repeatCount >= 1 && evidenceDrinkCount >= 2;

  if (favCount === 0) {
    return { label: '口味还在路上', body: '先去发现一杯喜欢的，收藏、调过几杯之后，我会帮你看出更清晰的口味偏好。' };
  }
  if (established) {
    var lead = deriveLead(list);
    return {
      label: '你的口味偏好',
      body: '你偏爱' + lead + '的风味，已经形成一个比较稳定的偏好。可以试试同家族里更特别的款，或进阶的 Sour 系。'
    };
  }
  if (evidenceScore <= 2) {
    return {
      label: '刚开始有一点线索',
      body: '你收下了这杯。多收几杯、或同一杯调过两次，我就能更确定你的偏好。'
    };
  }
  return {
    label: '口味轮廓正在成形',
    body: '你已经有几杯收藏，偏好正在成形。再多调过一两杯不同的，我会看得更清楚。'
  };
}

module.exports = {
  DRINKS: DRINKS,
  getDrinkById: getDrinkById,
  DISCOVERY_COLLECTIONS: DISCOVERY_COLLECTIONS,
  BASE_SPIRITS: BASE_SPIRITS,
  buildInsight: buildInsight,
  deriveLead: deriveLead
};
