// 验证：酒柜口味画像（关系图谱分类打标 + 区间文案库）
// 实跑（mock wx storage）。10 组断言，每组内部含若干子检查，任一子检查失败即整组失败。
// 文案校验遵循 `plans/taste-copy-guidelines.md`。
// 运行：node scripts/verify-taste-profile.js
'use strict';
var store = {};
global.wx = {
  getStorageSync: function (k) { return k in store ? store[k] : ''; },
  setStorageSync: function (k, v) { store[k] = v; },
  removeStorageSync: function (k) { delete store[k]; },
};

var drinks = require('../miniprogram/utils/drinks.js');
var tp = require('../miniprogram/utils/taste-profile.js');
var tc = require('../miniprogram/utils/taste-copy.js');
var DRINKS = drinks.DRINKS;

var pass = 0, fail = 0;
function section(no, title, checks) {
  // checks: [{name, ok, extra}] —— 全部 ok 才算该组通过
  var bad = checks.filter(function (c) { return !c.ok; });
  console.log('\n[' + no + '] ' + title);
  checks.forEach(function (c) {
    console.log('   ' + (c.ok ? '· ' : 'X ') + c.name + (c.ok || !c.extra ? '' : '  >> ' + c.extra));
  });
  if (bad.length) { fail++; console.log('   => FAIL (' + bad.length + ' 个子检查未过)'); }
  else { pass++; console.log('   => PASS'); }
}

// 复刻 tagDrink 的风味结构推导，仅用于构造确定性测试数据
function sigOf(d) {
  var f = d.flavor;
  var order = ['酸', '甜', '苦', '烈', '清爽'];
  var num = { 弱: 1, 中: 2, 强: 3 };
  var mi = 0, mv = -1;
  order.forEach(function (k, i) { var v = num[f[k]]; if (v > mv) { mv = v; mi = i; } });
  return mv <= 1 ? '清爽结构' : order[mi] + '结构';
}

// —— 确定性的 17 杯场景：9 杯金酒 + 8 杯「非金酒但酸结构」
// 预期：主导家族 = 金酒 (9/17 ≈ 52.9%），主导风味 = 酸结构 (11/17 ≈ 64.7%），命中 combo「金酒|酸结构」
var gin = DRINKS.filter(function (d) { return d.baseSpirit === '金酒'; });
var othersSour = DRINKS.filter(function (d) { return d.baseSpirit !== '金酒' && sigOf(d) === '酸结构'; });
var fav17 = gin.concat(othersSour.slice(0, 8)).map(function (d) { return d.id; });

// 1. tagDrink · 金酒·酸强
var t1 = tp.tagDrink({ id: 'x1', baseSpirit: '金酒', flavor: { 酸: '强', 甜: '弱', 苦: '弱', 烈: '弱', 清爽: '弱' } });
section(1, 'tagDrink · 金酒·酸强 → 家族金酒 / 风味酸结构', [
  { name: 'family === 金酒', ok: t1.family === '金酒', extra: t1.family },
  { name: 'flavorSig === 酸结构', ok: t1.flavorSig === '酸结构', extra: t1.flavorSig },
  { name: 'flavorVec 数值化正确（酸=3）', ok: t1.flavorVec.酸 === 3 },
]);

// 2. tagDrink · 朗姆·甜强苦中（优先级 酸>甜>苦>烈>清爽）
var t2 = tp.tagDrink({ id: 'x2', baseSpirit: '朗姆', flavor: { 酸: '弱', 甜: '强', 苦: '中', 烈: '弱', 清爽: '弱' } });
section(2, 'tagDrink · 朗姆·甜强苦中 → 甜结构', [
  { name: 'flavorSig === 甜结构', ok: t2.flavorSig === '甜结构', extra: t2.flavorSig },
  { name: 'family === 朗姆', ok: t2.family === '朗姆' },
]);

// 3. tagDrink · 全弱 →兜底清爽结构（不抛错）
var t3;
var t3ok = true;
try {
  t3 = tp.tagDrink({ id: 'x3', baseSpirit: '伏特加', flavor: { 酸: '弱', 甜: '弱', 苦: '弱', 烈: '弱', 清爽: '弱' } });
} catch (e) { t3ok = false; }
section(3, 'tagDrink · 全弱 → 兜底清爽结构，不抛错', [
  { name: '未抛错', ok: t3ok },
  { name: 'flavorSig === 清爽结构', ok: !!t3 && t3.flavorSig === '清爽结构', extra: t3 && t3.flavorSig },
]);

// 4. aggregate · 17 杯混合
var tags17 = tp.tagFavorites(fav17);
var agg17 = tp.aggregate(tags17);
var famSum = 0;
Object.keys(agg17.familyPct).forEach(function (k) { famSum += agg17.familyPct[k]; });
var flvSum = 0;
Object.keys(agg17.flavorSigPct).forEach(function (k) { flvSum += agg17.flavorSigPct[k]; });
section(4, 'aggregate · 17 杯：total / 脏数据 / 占比之和 = 1', [
  { name: 'total === 17', ok: agg17.total === 17, extra: String(agg17.total) },
  { name: 'tagFavorites 数 === 17（脏数据已跳过）', ok: tags17.length === 17, extra: String(tags17.length) },
  { name: 'familyPct 之和 === 1（精确浮点，不舍入）', ok: Math.abs(famSum - 1) < 1e-9, extra: String(famSum) },
  { name: 'flavorSigPct 之和 === 1', ok: Math.abs(flvSum - 1) < 1e-9, extra: String(flvSum) },
]);

// 5. aggregate · topFamily 唯一主导 ≥40%
section(5, 'aggregate · topFamily 唯一主导（≥40%）', [
  { name: 'topFamily === 金酒', ok: agg17.topFamily === '金酒', extra: String(agg17.topFamily) },
  { name: 'topFamilyPct >= 0.40', ok: agg17.topFamilyPct >= 0.4, extra: String(agg17.topFamilyPct) },
  { name: 'topFamilyPct === 9/17（精确）', ok: Math.abs(agg17.topFamilyPct - 9 / 17) < 1e-12, extra: String(agg17.topFamilyPct) },
  { name: 'topFlavorSig === 酸结构', ok: agg17.topFlavorSig === '酸结构', extra: String(agg17.topFlavorSig) },
]);

// 6. pickProfileCard · 17 杯主线金酒+酸结构
var card = tp.pickProfileCard(agg17, { total: 17, ids: fav17 });
section(6, 'pickProfileCard · 17 杯金酒+酸结构 出卡', [
  { name: 'source === graph-bucket', ok: !!card && card.source === 'graph-bucket' },
  { name: 'label 含「金酒」', ok: !!card && card.label.indexOf('金酒') >= 0, extra: card && card.label },
  { name: 'body 含场景意象词（「吧台灯」或「老朋友」或「干净」之类）', ok: !!card && /(吧台灯|老朋友|干净|常待|长情|晚风|日常|角落|压轴|习惯)/.test(card.body), extra: card && card.body },
  { name: 'body 无数字（指南 § 三.1）', ok: !!card && !/\d/.test(card.body), extra: card && card.body },
  { name: 'body 无报告词（指南 § 三.3）', ok: !!card && !/(占比|反映|主要|数据|趋势|收藏的)/.test(card.body), extra: card && card.body },
  { name: 'familyPct === 9/17', ok: !!card && Math.abs(card.familyPct - 9 / 17) < 1e-12 },
  { name: 'flavorSigPct === 11/17', ok: !!card && Math.abs(card.flavorSigPct - 11 / 17) < 1e-12 },
  { name: '命中 combo 文案（含吧台灯）', ok: !!card && card.body.indexOf('吧台灯') >= 0, extra: card && card.body },
  { name: '带收尾建议句（可行动）', ok: !!card && card.body.indexOf('不如试试') >= 0, extra: card && card.body },
]);

// 7. pickProfileCard · 4 杯 → null（门槛 total < 5）
var fav4 = fav17.slice(0, 4);
var card4 = tp.pickProfileCard(tp.aggregate(tp.tagFavorites(fav4)), { total: 4, ids: fav4 });
section(7, 'pickProfileCard · 4 杯 → null（total < 5）', [
  { name: '返回 null', ok: card4 === null, extra: JSON.stringify(card4) },
]);

// 8. pickProfileCard · 6 杯六不同家族 → null（topFamilyPct < 0.20）
var sixFamilies = ['金酒', '威士忌', '朗姆', '伏特加', '龙舌兰', '白兰地'];
var sixDiff = sixFamilies.map(function (fam) {
  return DRINKS.filter(function (d) { return d.baseSpirit === fam; })[0].id;
});
var agg6 = tp.aggregate(tp.tagFavorites(sixDiff));
var card6 = tp.pickProfileCard(agg6, { total: 6, ids: sixDiff });
section(8, 'pickProfileCard · 6 杯六不同家族 → null（topFamilyPct < 0.20）', [
  { name: '前提成立：6 杯分属 6 个家族', ok: Object.keys(agg6.familyCount).length === 6, extra: JSON.stringify(agg6.familyCount) },
  { name: 'topFamilyPct === 1/6 ≈ 0.167', ok: Math.abs(agg6.topFamilyPct - 1 / 6) < 1e-12, extra: String(agg6.topFamilyPct) },
  { name: '返回 null', ok: card6 === null, extra: JSON.stringify(card6) },
]);

// 9. lookupCopy · combo 命中优先 + 文案库完整性（按 guideline § 七 校验）
var comboRes = tc.lookupCopy(tc.TASTE_COPY, '金酒', '酸结构', 'family.high', 'flavorSig.high', 0.5294, 0.6471);
var famOnly = tc.lookupCopy(tc.TASTE_COPY, '清酒', '苦结构', 'family.mid', 'flavorSig.low', 0.25, 0.1, { name: '测试酒', reason: '测试理由' });
var famNoSug = tc.lookupCopy(tc.TASTE_COPY, '清酒', '苦结构', 'family.mid', 'flavorSig.low', 0.25, 0.1);
var entries = [];
['byFamily', 'byFlavorSig', 'byCombo'].forEach(function (table) {
  var t = tc.TASTE_COPY[table];
  Object.keys(t).forEach(function (k) {
    if (table === 'byCombo') entries.push({ path: table + '.' + k, e: t[k] });
    else Object.keys(t[k]).forEach(function (b) { entries.push({ path: table + '.' + k + '.' + b, e: t[k][b] }); });
  });
});
var badDigit = entries.filter(function (x) { return /\d/.test(x.e.body); });
var reportWords = ['占比', '反映', '主要', '数据', '趋势', '收藏的'];
var badReport = entries.filter(function (x) { return reportWords.some(function (w) { return x.e.body.indexOf(w) >= 0; }); });
var badLabelLen = entries.filter(function (x) { return x.e.label.length > 12; });
var badBodyLen = entries.filter(function (x) { return x.e.body.length > 60; });
var badEmpty = entries.filter(function (x) { return !x.e.body || x.e.body.trim() === ''; });
// 拼接撞头（指南 § 三.8）：非 combo 路径下 family.body + flavor.body 拼接时前 4 字不可相同
var midBumps = [];
var lowBumps = [];
var families = Object.keys(tc.TASTE_COPY.byFamily);
var sigs = Object.keys(tc.TASTE_COPY.byFlavorSig);
families.forEach(function (fam) {
  sigs.forEach(function (sig) {
    var fb = tc.TASTE_COPY.byFamily[fam]['family.mid'].body;
    var sgb = tc.TASTE_COPY.byFlavorSig[sig]['flavorSig.mid'].body;
    if (fb.slice(0, 4) === sgb.slice(0, 4)) midBumps.push(fam + '|mid + ' + sig + '|mid 撞 [' + fb.slice(0, 4) + ']');
  });
});
families.forEach(function (fam) {
  sigs.forEach(function (sig) {
    var fb = tc.TASTE_COPY.byFamily[fam]['family.low'].body;
    var sgb = tc.TASTE_COPY.byFlavorSig[sig]['flavorSig.low'].body;
    if (fb.slice(0, 4) === sgb.slice(0, 4)) lowBumps.push(fam + '|low + ' + sig + '|low 撞 [' + fb.slice(0, 4) + ']');
  });
});
section(9, 'lookupCopy · combo 命中 + 文案库完整性（按 guideline）', [
  { name: 'combo 命中：label === 金酒系 · 酸结构', ok: comboRes.label === '金酒系 · 酸结构', extra: comboRes.label },
  { name: 'combo 命中：不拼接 byFamily 家族句（不出现「的收藏都是金酒系」）', ok: comboRes.body.indexOf('的收藏都是金酒系') < 0, extra: comboRes.body },
  { name: 'combo 命中：body 含场景意象（吧台灯）', ok: comboRes.body.indexOf('吧台灯') >= 0, extra: comboRes.body },
  { name: '未命中 combo 时回退拼接（家族句+风味句+suggestion 建议句）', ok: famOnly.body.indexOf('清酒') >= 0 && famOnly.body.indexOf('苦底') >= 0 && famOnly.body.indexOf('不如试试「测试酒」') >= 0, extra: famOnly.body },
  { name: '无 suggestion 时收尾回退通用建议句', ok: famNoSug.body.indexOf('可以挑同家族里更特别的款') >= 0, extra: famNoSug.body },
  { name: '无 suggestion 时 tail 末尾不带句号（指南 § 三.4）', ok: !/[。.!！？]$/.test(famNoSug.body), extra: famNoSug.body },
  { name: '全 ' + entries.length + ' 条文案均无数字（0-9）', ok: badDigit.length === 0, extra: JSON.stringify(badDigit.map(function (x) { return x.path; })) },
  { name: '全 ' + entries.length + ' 条文案均无报告词（占比/反映/主要/数据/趋势/收藏的）', ok: badReport.length === 0, extra: JSON.stringify(badReport.map(function (x) { return x.path; })) },
  { name: '全 ' + entries.length + ' 条 label ≤ 12 字', ok: badLabelLen.length === 0, extra: JSON.stringify(badLabelLen.map(function (x) { return x.path + '=' + x.e.label.length; })) },
  { name: '全 ' + entries.length + ' 条 body ≤ 60 字', ok: badBodyLen.length === 0, extra: JSON.stringify(badBodyLen.map(function (x) { return x.path + '=' + x.e.body.length; })) },
  { name: '全 ' + entries.length + ' 条 body 非空', ok: badEmpty.length === 0 },
  { name: '拼接撞头：35 种 mid+mid 组合前 4 字全不同（指南 § 三.8）', ok: midBumps.length === 0, extra: midBumps.slice(0, 5).join('; ') },
  { name: '拼接撞头：35 种 low+low 组合前 4 字全不同（指南 § 三.8）', ok: lowBumps.length === 0, extra: lowBumps.slice(0, 5).join('; ') },
]);

// 10. buildInsight 集成 · 17 杯 + recPrefs{mood:'放松'} + 降级路径
// 注意：storage.js 有模块级 _favCache（首次 getFavorites() 后缓存），故切换收藏场景必须清 require 缓存。
function freshDrinks() {
  Object.keys(require.cache).forEach(function (k) {
    if (k.indexOf('/utils/storage.js') >= 0 || k.indexOf('/utils/drinks.js') >= 0) delete require.cache[k];
  });
  return require('../miniprogram/utils/drinks.js');
}

store['favorites'] = fav17;
var insight = drinks.buildInsight({ recPrefs: { mood: '放松' } });

// 降级：0 杯 → 空状态
store['favorites'] = [];
var insight0 = freshDrinks().buildInsight({});
// 降级：4 杯（低于门槛）→ 回落到既有「口味轮廓正在成形」分支，而非图谱画像
store['favorites'] = fav17.slice(0, 4);
var insight4 = freshDrinks().buildInsight({});
section(10, 'buildInsight 集成 · 17 杯 + recPrefs 联动（不再显示「形成中」）', [
  { name: 'label 含「金酒」', ok: insight.label.indexOf('金酒') >= 0, extra: insight.label },
  { name: 'body 无数字（指南 § 三.1）', ok: !/\d/.test(insight.body), extra: insight.body },
  { name: 'body 无报告词', ok: !/(占比|反映|主要|数据|趋势|收藏的)/.test(insight.body), extra: insight.body },
  { name: 'body 末尾无句号（指南 § 三.4）', ok: !/[。.!！？]$/.test(insight.body), extra: insight.body },
  { name: 'body 含「放松」联动句（RecPrefs 链路未断）', ok: insight.body.indexOf('放松') >= 0, extra: insight.body },
  { name: '不再出现「形成中」', ok: insight.body.indexOf('形成中') < 0, extra: insight.body },
  { name: '不再出现「刚开始」', ok: insight.body.indexOf('刚开始') < 0, extra: insight.body },
  { name: '降级：0 杯 → 空状态「口味还在路上」', ok: insight0.label === '口味还在路上', extra: insight0.label },
  { name: '降级：4 杯 → 回落「口味轮廓正在成形」（非图谱画像）', ok: insight4.label === '口味轮廓正在成形' && insight4.body.indexOf('已收下') >= 0, extra: insight4.label + ' / ' + insight4.body },
]);

console.log('\n================ 结果：' + pass + '/10 组 PASS，' + fail + ' 组 FAIL ================');
console.log('\n【17 杯场景 buildInsight 实际返回】(DoD 证据)');
console.log('  label: ' + insight.label);
console.log('  body : ' + insight.body);
process.exit(fail === 0 ? 0 : 1);