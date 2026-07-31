"use strict";
// 本地存储：First-launch 引导 + 收藏状态
Object.defineProperty(exports, "__esModule", { value: true });
exports.hasSeenIntro = hasSeenIntro;
exports.markSeenIntro = markSeenIntro;
exports.getFavorites = getFavorites;
exports.isFavorite = isFavorite;
exports.toggleFavorite = toggleFavorite;
const INTRO_KEY = 'hasSeenIntro';
const FAV_KEY = 'favorites';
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
function getFavorites() {
    try {
        const v = wx.getStorageSync(FAV_KEY);
        return Array.isArray(v) ? v : [];
    }
    catch (e) {
        return [];
    }
}
function isFavorite(id) {
    return getFavorites().indexOf(id) >= 0;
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
    // 同步到 app 全局
    const app = getApp();
    if (app && app.globalData)
        app.globalData.favorites = list;
    return nowFav;
}
