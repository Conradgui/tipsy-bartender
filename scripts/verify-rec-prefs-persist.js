// 验证 RecPrefs 持久化（推荐系统「其二」配套的持久化前提）
// 1) rec-prefs 模块 save/load/剔除 undefined/clear
// 2) buildInsight 接收 recPrefs 时追加联动句；缺省时文案不变（上一轮「其二」验证不回归）
// 用法：node scripts/verify-rec-prefs-persist.js

let pass = 0, fail = 0;
function assert(name, cond) {
  if (cond) { pass++; console.log('  ✓ ' + name); }
  else { fail++; console.log('  ✗ ' + name); }
}

// ── mock wx storage ──
const store = {};
global.wx = {
  getStorageSync: (k) => (k in store ? store[k] : ''),
  setStorageSync: (k, v) => { store[k] = v; },
  removeStorageSync: (k) => { delete store[k]; }
};

const recPrefs = require('/Users/conrad/WorkBuddy/调酒灵感小程序/miniprogram/utils/rec-prefs.js');
const drinks = require('/Users/conrad/WorkBuddy/调酒灵感小程序/miniprogram/utils/drinks.js');

console.log('A. rec-prefs 持久化 save / load');
recPrefs.saveRecPrefs({ mood: '放松', feel: '轻盈' });
assert('saveRecPrefs 落盘到 recPrefs 键', !!store['recPrefs'] && store['recPrefs'].mood === '放松');
const loaded = recPrefs.loadRecPrefs();
assert('loadRecPrefs 回读 mood/feel', loaded.mood === '放松' && loaded.feel === '轻盈');

console.log('B. undefined 值从存储剔除（用户取消选择）');
recPrefs.saveRecPrefs({ mood: undefined });
const after = recPrefs.loadRecPrefs();
assert('mood 被剔除', !('mood' in after));
assert('feel 仍保留', after.feel === '轻盈');

console.log('C. clearRecPrefs 清空');
recPrefs.clearRecPrefs();
assert('clear 后为空对象', Object.keys(recPrefs.loadRecPrefs()).length === 0);

console.log('D. buildInsight 联动语（recPrefs 有 mood）');
const firstId = drinks.DRINKS[0].id;
store['favorites'] = [firstId]; // 有收藏但无行为 → emerging 分支（同样会附联动句）
const withNote = drinks.buildInsight({ recPrefs: { mood: '放松' } });
assert('有 recPrefs 时附加联动句', withNote.body.indexOf('你最近常按「放松」找酒') >= 0);

console.log('E. buildInsight 缺省 recPrefs 文案不变（上一轮验证不回归）');
const noNote = drinks.buildInsight(); // 无 recPrefs
assert('缺省时不含联动句', noNote.body.indexOf('你最近常按') < 0);
assert('缺省 emerging 文案与基线一致',
  noNote.body === '你收下了这杯。多收几杯、同一杯调过两次、或多翻看几款，我就能更确定你的偏好。');

console.log('F. recPrefs mood+feel 组合联动句');
const both = drinks.buildInsight({ recPrefs: { mood: '热闹', feel: '浓烈' } });
assert('mood·feel 组合联动句', both.body.indexOf('你最近常按「热闹·浓烈」找酒') >= 0);

console.log('\n结果: ' + pass + ' 通过 / ' + fail + ' 失败');
process.exit(fail ? 1 : 0);
