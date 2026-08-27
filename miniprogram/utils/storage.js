"use strict";
// 本地存储：First-launch 引导 + 收藏状态
// 性能：favorites 加内存缓存——首次 getFavorites() 同步读 wx.getStorageSync，后续命中模块级数组。
// 启动期 app.onLaunch 调一次 primeFavorites() 预热，切页 onShow 再读就不走 storage 了。
Object.defineProperty(exports, "__esModule", { value: true });
exports.hasSeenIntro = hasSeenIntro;
exports.markSeenIntro = markSeenIntro;
exports.primeFavorites = primeFavorites;
exports.getFavorites = getFavorites;
exports.isFavorite = isFavorite;
exports.toggleFavorite = toggleFavorite;
const INTRO_KEY = 'hasSeenIntro';
const FAV_KEY = 'favorites';
// 内存缓存：null = 未初始化（待 prime），[] = 已初始化且空
let _favCache = null;
function hasSeenIntro() {
    try {
        return wx.getStorageSync(INTRO_KEY) === true;
    }
    catch (e) {
        return false;
    }
}
function markSeenIntro() {
    try {
        wx.setStorageSync(INTRO_KEY, true);
    }
    catch (e) {
        // ignore
    }
}
// 启动期预热：仅 app.onLaunch 调用一次，之后 getFavorites/isFavorite 全走 _favCache
function primeFavorites() {
    if (_favCache !== null)
        return;
    try {
        const v = wx.getStorageSync(FAV_KEY);
        _favCache = Array.isArray(v) ? v.slice() : [];
    }
    catch (e) {
        _favCache = [];
    }
}
function getFavorites() {
    if (_favCache !== null)
        return _favCache;
    // 未预热（冷启动异常路径）：降级走 storage，惰性初始化
    try {
        const v = wx.getStorageSync(FAV_KEY);
        _favCache = Array.isArray(v) ? v.slice() : [];
    }
    catch (e) {
        _favCache = [];
    }
    return _favCache;
}
function isFavorite(id) {
    const list = getFavorites();
    return list.indexOf(id) >= 0;
}
// 返回切换后的收藏状态
function toggleFavorite(id) {
    const list = getFavorites();
    const idx = list.indexOf(id);
    let nowFav;
    if (idx >= 0) {
        list.splice(idx, 1);
        nowFav = false;
    }
    else {
        list.push(id);
        nowFav = true;
    }
    try {
        wx.setStorageSync(FAV_KEY, list);
    }
    catch (e) {
        // ignore
    }
    // 同步到 app 全局 + 内存缓存
    const app = getApp();
    if (app && app.globalData)
        app.globalData.favorites = list;
    _favCache = list;
    return nowFav;
}
