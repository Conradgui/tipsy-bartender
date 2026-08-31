// 酒品数据加载链 — Canonical Runtime Integration (CRI). CommonJS mirror.
// 加载链：catalog 副本 → canonicalGuard → adapter → legacyGuard → DRINKS；失败回退 fallback。
'use strict';
var getFavorites = require('./storage').getFavorites;
var getMakeCompleteCount = require('./behavior').getMakeCompleteCount;
var buildDrinks = require('./catalog-adapter').buildDrinks;
var FALLBACK_DRINKS = require('./drinks-fallback').FALLBACK_DRINKS;
var suggestFromFavorites = require('./flavor-graph').suggestFromFavorites;
var tasteProfile = require('./taste-profile'); // 酒柜口味画像（关系图谱分类打标+区间文案）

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

// 与首页推荐同源：接收 learnFromBehavior() 产出 + 推荐榜首，保证「分析语」卡与「推荐卡」基于同一套口味模型。
function buildInsight(input) {
  var learned = input && input.learned;
  var topDrink = input && input.topDrink;
  var recPrefs = input && input.recPrefs;
  var ids = getFavorites();
  var favCount = ids.length;
  var list = ids.map(function (id) { return getDrinkById(id); }).filter(Boolean);

  var madeCount = 0;
  var repeatCount = 0;
  for (var i = 0; i < ids.length; i++) {
    var m = getMakeCompleteCount(ids[i]);
    if (m >= 1) madeCount += 1;
    if (m >= 2) repeatCount += 1;
  }

  var evidenceScore = favCount + madeCount + repeatCount * 2;
  var established = repeatCount >= 1 && favCount >= 2;

  if (favCount === 0) {
    return { label: '口味还在路上', body: '先去发现一杯喜欢的，收藏、调过几杯之后，我会帮你看出更清晰的口味偏好。' };
  }

  // 显式筛选联动语：发现页选了 mood/feel 时，分析语同步反映「你最近在找什么」
  var note = filterNote(recPrefs);

  // ① 图谱分类画像优先分支：收藏 ≥5 杯且存在明确基酒倾向时，直接给带占比的分类画像（根治「17 杯仍形成中」）
  if (favCount >= tasteProfile.MIN_TOTAL) {
    var tags = tasteProfile.tagFavorites(ids);
    var agg = tasteProfile.aggregate(tags);
    var card = tasteProfile.pickProfileCard(agg, { total: favCount, ids: ids });
    if (card) {
      return { label: card.label, body: card.body + note };
    }
  }

  // ② 与首页推荐同源：埋点口味模型已激活
  if (learned && learned.active) {
    var aff = learned.baseSpiritAffinity || {};
    var topSpirits = Object.keys(aff)
      .sort(function (a, b) { return (aff[b] || 0) - (aff[a] || 0); })
      .slice(0, 2);
    var spiritTxt = topSpirits.length ? topSpirits.join('、') : '';
    var lead = flavorLeadFromLearned(learned);
    var conf = established ? '已经形成一个比较稳定的偏好' : '口味线索正在成形';
    var suggTxt = topDrink
      ? '不如就试试「' + topDrink.name + '」——它正合你现在的口味倾向。'
      : '可以挑同家族里更特别的款，或换一种基酒扩宽口味。';
    return {
      label: established ? '你的口味偏好' : '口味轮廓正在成形',
      body: '你偏爱' + lead + (spiritTxt ? '、尤其常喝' + spiritTxt : '') + '的风味，' + conf + '。' + suggTxt + note
    };
  }

  // ② 埋点未激活：退回收藏证据口径
  if (evidenceScore <= 2) {
    return {
      label: '刚开始有一点线索',
      body: '你收下了这杯。多收几杯、同一杯调过两次、或多翻看几款，我就能更确定你的偏好。' + note
    };
  }

  var spiritTally = {};
  list.forEach(function (d) { spiritTally[d.baseSpirit] = (spiritTally[d.baseSpirit] || 0) + 1; });
  var topSpirits2 = Object.keys(spiritTally)
    .sort(function (a, b) { return spiritTally[b] - spiritTally[a]; })
    .slice(0, 2)
    .map(function (s) { return spiritTally[s] + ' 杯' + s; })
    .join('、');
  var lead2 = deriveLead(list);
  var sug = suggestFromFavorites(ids);
  var suggTxt2 = sug
    ? '不如试试「' + sug.name + '」——' + sug.reason + '。'
    : '可以挑同家族里更特别的款，或换一种基酒扩宽口味。';
  return {
    label: '口味轮廓正在成形',
    body: '你偏爱' + lead2 + '的风味，已收下 ' + topSpirits2 + '。' + suggTxt2 + note
  };
}

// 与首页推荐 evaluate() 的酸/酒体维度同源：把 learned 连续口味偏好转成分析语用的风味走向词
function flavorLeadFromLearned(l) {
  var sour = l.acidPref === '偏酸';
  var sweet = l.acidPref === '偏甜';
  var fresh = l.bodyPref === '清爽';
  if (sour && fresh) return '明亮偏酸、清爽';
  if (sour) return '明亮的酸感';
  if (fresh) return '轻盈清爽';
  if (sweet) return '圆润偏甜';
  return '顺口易饮';
}

// 显式筛选联动语：把 recPrefs（mood/feel）转成分析语里的「你最近在找什么」一句；缺省返回空串。
function filterNote(recPrefs) {
  if (!recPrefs) return '';
  var parts = [];
  if (recPrefs.mood) parts.push(recPrefs.mood);
  if (recPrefs.feel) parts.push(recPrefs.feel);
  if (!parts.length) return '';
  return ' 你最近常按「' + parts.join('·') + '」找酒，我也会照这个方向多推';
}

module.exports = {
  DRINKS: DRINKS,
  getDrinkById: getDrinkById,
  DISCOVERY_COLLECTIONS: DISCOVERY_COLLECTIONS,
  BASE_SPIRITS: BASE_SPIRITS,
  buildInsight: buildInsight,
  deriveLead: deriveLead
};
