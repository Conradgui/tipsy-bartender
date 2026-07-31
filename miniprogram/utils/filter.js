// 筛选逻辑（filter 页与 library 页共用的单一真相源）
var DRINKS = require('./drinks').DRINKS;

// 空筛选（必须导出：filter-store 用它初始化 current / draft）
// 与 filter.ts 的 EMPTY_SEL 保持同步（双文件纪律）
var EMPTY_SEL = {
  bases: [],
  feels: [],
  mood: '',
  condPref: '',
  scene: [],
  acidPref: '',
  bitterPref: '',
  bodyPref: ''
};

// drinkMatchesFilter(d, sel) → boolean
function drinkMatchesFilter(d, sel) {
  if (sel.bases && sel.bases.length && sel.bases.indexOf(d.baseSpirit) < 0) return false;

  // 心情：单一维度 radio 单选；有值时按 moodTags 收窄
  if (sel.mood) {
    if (d.moodTags.indexOf(sel.mood) < 0) return false;
  }

  if (sel.feels && sel.feels.length) {
    var ok = sel.feels.some(function (f) {
      if (f === '轻盈') return d.flavor.烈 === '弱';
      if (f === '平衡') return d.flavor.烈 === '中';
      if (f === '浓烈') return d.flavor.烈 === '强';
      return true;
    });
    if (!ok) return false;
  }

  // 制作条件：设备复杂度（radio 单选，同一维度横向切分）
  if (sel.condPref) {
    var tools = d.requiredTools || [];
    var hasBasic = tools.indexOf('shaker') >= 0 || tools.indexOf('strainer') >= 0;
    var hasSpecial = tools.some(function (t) {
      return t === 'muddler' || t === 'fine_strainer' || t === 'bar_spoon';
    });
    if (sel.condPref === '直调可做' && tools.length !== 0) return false;
    if (sel.condPref === '摇合制作' && (tools.length === 0 || hasSpecial)) return false;
    if (sel.condPref === '特别工具' && !hasSpecial) return false;
  }

  if (sel.scene && sel.scene.length) {
    if (!sel.scene.some(function (s) { return d.scenarios.indexOf(s) >= 0; })) return false;
  }

  if (sel.acidPref) {
    var _o = { '\u5f31': 1, '\u4e2d': 2, '\u5f3a': 3 };
    var sv = _o[d.flavor['\u9178']] || 1, swv = _o[d.flavor['\u751c']] || 1;
    if (sel.acidPref === '\u504f\u9178' && !(sv > swv)) return false;
    if (sel.acidPref === '\u5747\u8861' && !(sv === swv)) return false;
    if (sel.acidPref === '\u504f\u751c' && !(swv > sv)) return false;
  }

  if (sel.bitterPref) {
    if (sel.bitterPref === '\u4e0d\u82e6' && d.flavor['\u82e6'] !== '\u5f31') return false;
    if (sel.bitterPref === '\u5fae\u82e6' && d.flavor['\u82e6'] === '\u5f31') return false;
  }

  if (sel.bodyPref) {
    if (sel.bodyPref === '清爽' && d.flavor.清爽 !== '弱') return false;
    if (sel.bodyPref === '醇和' && d.flavor.清爽 === '弱') return false;
  }

  return true;
}

function countFiltered(sel) {
  return DRINKS.filter(function (d) { return drinkMatchesFilter(d, sel); }).length;
}

function filterDrinks(sel, collection) {
  return DRINKS.filter(function (d) {
    return (!collection || d.collection === collection) && drinkMatchesFilter(d, sel);
  });
}

module.exports = { EMPTY_SEL: EMPTY_SEL, drinkMatchesFilter: drinkMatchesFilter, countFiltered: countFiltered, filterDrinks: filterDrinks };
