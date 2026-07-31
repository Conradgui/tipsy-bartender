// 跨页推荐上下文（模块级单例，Current App Session 生命周期，非后端 / 非 LLM）
// 承载 B4 / B5 / B9：recommendationContext（mood / feel）+ pendingReroll（Detail 换一杯 → Discover 消费）
// 与 filterState 严格分离（行为框架 §3）：本 store 只表达「今晚想喝什么」，不污染 Filter。
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getContext = getContext;
exports.setContext = setContext;
exports.clearContext = clearContext;
exports.setPendingReroll = setPendingReroll;
exports.consumePendingReroll = consumePendingReroll;
var context = {};
var pendingReroll = false;
function getContext() {
    return Object.assign({}, context);
}
function setContext(partial) {
    context = Object.assign({}, context, partial);
}
function clearContext() {
    context = {};
}
function setPendingReroll(v) {
    pendingReroll = v;
}
// 消费即清除（一次性信号，避免重复触发）
function consumePendingReroll() {
    var v = pendingReroll;
    pendingReroll = false;
    return v;
}
