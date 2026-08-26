"use strict";
// 调酒灵感小程序 · 应用入口
// 设计基准：v3.2.6 冻结稿；750rpx 体系，390px 视觉宽度。
// 字体：统一使用系统字体栈（见 app.wxss 的 --font-*）；wx.loadFontFace 不支持本地包路径，不启用自定义字体加载。
App({
    globalData: {
        favorites: []
    },
    onLaunch() {
        // 消除切页时的白屏闪：将 WebView 背景设为深色（与主题一致）
        try {
            wx.setBackgroundColor({ backgroundColor: '#14181A' });
        }
        catch (e) {
            // ignore
        }
        // 读取已收藏列表
        try {
            const fav = wx.getStorageSync('favorites');
            if (Array.isArray(fav))
                this.globalData.favorites = fav;
        }
        catch (e) {
            // ignore
        }
        // 字体：wx.loadFontFace 仅支持远程 http(s) URL，无法加载包内本地 woff2
        // （模拟器实测报 invalid url），故不调用字体加载，全部回退 app.wxss 系统字体栈（--font-*）。
    },
});
