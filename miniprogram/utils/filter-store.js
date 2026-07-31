"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getAppliedFilter = getAppliedFilter;
exports.setAppliedFilter = setAppliedFilter;
exports.clearAppliedFilter = clearAppliedFilter;
exports.getDraftFilter = getDraftFilter;
exports.setDraftFilter = setDraftFilter;
exports.clearDraftFilter = clearDraftFilter;
// 跨页筛选状态（模块级单例，非后端 / 非 LLM）
// 承载 Filter→Library（ISS-02）与 Discover→Library 的待应用筛选。
const filter_1 = require("./filter");
// 防御：EMPTY_SEL 必须与 filter.js 同步导出；若未来再漏，用本地兜底保证字段完整，
// 避免 library / filter 页 onShow 中 f.bases.indexOf 因 undefined 崩溃。
const EMPTY = filter_1.EMPTY_SEL || { bases: [], feels: [], condPref: '', scene: [], acidPref: '', bitterPref: '', bodyPref: '' };
let current = { ...EMPTY, collection: '' };
function getAppliedFilter() {
    return { ...current };
}
function setAppliedFilter(p) {
    current = { ...current, ...p };
}
function clearAppliedFilter() {
    current = { ...filter_1.EMPTY_SEL, collection: '' };
}
// B8：Filter 草稿（Session 内保留），与 appliedFilter（已提交给 Library）分离。
let draft = { ...EMPTY };
function getDraftFilter() {
    return { ...draft };
}
function setDraftFilter(p) {
    draft = { ...draft, ...p };
}
function clearDraftFilter() {
    draft = { ...filter_1.EMPTY_SEL };
}
