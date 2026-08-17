"use strict";
// 调酒灵感小程序 · 应用入口
// 设计基准：v3.2.6 冻结稿；750rpx 体系，390px 视觉宽度。
// 字体：Noto Serif SC / Noto Sans SC，生产环境通过 wx.loadFontFace 加载（见 loadFonts）。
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
        this.loadFonts();
    },
    // 生产环境：将下方 url 替换为托管在自有 CDN 的 Noto Serif/Sans SC ttf/woff 地址。
    // 字体缺失时自动回退到系统字体（Songti SC / PingFang SC），不影响布局与可读性。
    loadFonts() {
        const fonts = [
            { family: 'Noto Serif SC', url: '' },
            { family: 'Noto Sans SC', url: '' }
        ];
        fonts.forEach((f) => {
            if (!f.url)
                return;
            wx.loadFontFace({
                family: f.family,
                source: `url("${f.url}")`,
                success: () => { },
                fail: () => { }
            });
        });
    }
});
