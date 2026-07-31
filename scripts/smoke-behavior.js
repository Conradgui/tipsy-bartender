// Phase B/C DevTools/Node 侧冒烟校验
// 目的：在真机验收前，先对「埋点 + 跨页信号」的纯逻辑做一次性自动校验，
//       捕获回归（去重 / Cold-Warm 阈值 / context 往返 / pendingReroll 一次性 / 迁移 / FIFO）。
// 不覆盖：UI/setData/真机时序/跨页跳转（这些只能真机跑，见 plans/phase-bc-devicetest-checklist.md）。
// 运行：node scripts/smoke-behavior.js   （或由 npm run test:behavior）
'use strict';

// ── wx shim：内存存储，模拟设备 Storage（behavior.js 仅用 getStorageSync/setStorageSync）──
const _store = new Map();
global.wx = {
  getStorageSync(k) { return _store.has(k) ? _store.get(k) : undefined; },
  setStorageSync(k, v) { _store.set(k, v); },
};

const behavior = require('../miniprogram/utils/behavior.js');
const ctx = require('../miniprogram/utils/context-store.js');

let pass = 0, fail = 0;
function ok(name, cond) {
  if (cond) { pass++; console.log('PASS  ' + name); }
  else { fail++; console.log('FAIL  ' + name); }
}
function store() { return behavior.loadBehaviorStore(); }

// ── AC-B4/B6：recommendation_impression 同 presentationId 30s 内去重（不重复计）──
(function () {
  const pid = 'pres-dedup-1';
  behavior.recordEvent({ type: 'recommendation_impression', drinkId: 'gin-tonic', source: 'discover', presentationId: pid });
  const a1 = store().stats['gin-tonic'].impressionCount;
  behavior.recordEvent({ type: 'recommendation_impression', drinkId: 'gin-tonic', source: 'discover', presentationId: pid });
  const a2 = store().stats['gin-tonic'].impressionCount;
  ok('impression 同 presentationId 去重 (计 1 非 2)', a1 === 1 && a2 === 1);
})();

// ── AC-B1：detail_view 同 navigationEntryId 去重 ──
(function () {
  const nid = 'nav-dedup-1';
  behavior.recordEvent({ type: 'detail_view', drinkId: 'mojito', source: 'detail', navigationEntryId: nid });
  const a1 = store().stats['mojito'].detailViewCount;
  behavior.recordEvent({ type: 'detail_view', drinkId: 'mojito', source: 'detail', navigationEntryId: nid });
  const a2 = store().stats['mojito'].detailViewCount;
  ok('detail_view 同 navigationEntryId 去重', a1 === 1 && a2 === 1);
})();

// ── AC-B9 补充：同 drinkId 无 presentationId，30s 内重复曝光走时间窗去重 ──
// （验证 behavior.js impressionGuard 时间窗分支；删此分支会 FAIL）
(function () {
  const did = 'citrus-basis';
  behavior.recordEvent({ type: 'recommendation_impression', drinkId: did, source: 'discover' });
  const b1 = store().stats[did].impressionCount;
  behavior.recordEvent({ type: 'recommendation_impression', drinkId: did, source: 'discover' });
  const b2 = store().stats[did].impressionCount;
  ok('同 drinkId 30s 内无 presId 去重 (计 1)', b1 === 1 && b2 === 1);
})();

// ── AC-CW1：冷用户（无收藏 / 无调成）→ isColdUser=true ──
(function () {
  ok('冷用户 isColdUser=true', behavior.isColdUser() === true);
})();

// ── AC-CW2：收藏≥2 → isColdUser=false ──
(function () {
  wx.setStorageSync('favorites', ['a', 'b']);
  ok('收藏≥2 → isColdUser=false', behavior.isColdUser() === false);
})();

// ── AC-B2：make_complete 计数 + 温用户翻转 ──
(function () {
  _store.clear();
  wx.setStorageSync('favorites', []);
  ok('清空收藏后回到冷用户', behavior.isColdUser() === true);
  behavior.incrementMakeComplete('old-fashioned');
  ok('调成 1 杯 → isColdUser=false', behavior.isColdUser() === false);
  ok('makeCompleteCount=1', behavior.getMakeCompleteCount('old-fashioned') === 1);
  behavior.incrementMakeComplete('old-fashioned');
  ok('makeCompleteCount 累加=2', behavior.getMakeCompleteCount('old-fashioned') === 2);
})();

// ── AC-C2/C3：pendingReroll 消费即清除 + context 往返 ──
(function () {
  ctx.setPendingReroll(true);
  ok('consumePendingReroll 首次=true', ctx.consumePendingReroll() === true);
  ok('consumePendingReroll 二次=false（一次性信号）', ctx.consumePendingReroll() === false);
  ctx.setContext({ mood: '放松', feel: '平衡' });
  const g = ctx.getContext();
  ok('context 往返 mood/feel', g.mood === '放松' && g.feel === '平衡');
  ctx.clearContext();
  ok('clearContext 清空', ctx.getContext().mood === undefined);
})();

// ── AC-B8/FIFO：事件日志截断到 300（用唯一 drinkId 规避 impressionGuard 去重）──
// 行为：list 超出 EVENT_LOG_CAP(300) 时从队首 splice，保留最新 300 条。
(function () {
  for (let i = 0; i < 305; i++) {
    behavior.recordEvent({
      type: 'recommendation_impression',
      drinkId: 'fifo-' + i,
      source: 'discover',
      presentationId: 'pres-fifo-' + i,
    });
  }
  const evs = store().events;
  ok('事件日志 FIFO 截断 ===300', evs.length === 300);
  ok('FIFO 从队首裁剪（首条=fifo-5，末条=fifo-304）',
    evs[0].drinkId === 'fifo-5' && evs[evs.length - 1].drinkId === 'fifo-304');
})();

// ── AC-BF1 迁移：非法 store → 返回合法 v1 schema ──
(function () {
  wx.setStorageSync('behaviorStore', { foo: 'bar' }); // 非法
  const s = behavior.loadBehaviorStore();
  ok('非法 store 迁移为合法 v1', s.schemaVersion === 1 && typeof s.stats === 'object');
})();

console.log('\n=== Phase B/C Smoke (Node) ===');
console.log(pass + ' passed, ' + fail + ' failed.');
process.exit(fail ? 1 : 0);
