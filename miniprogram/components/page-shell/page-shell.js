"use strict";
// Page Shell：统一顶栏安全区适配（修 P0-A）
// 基于真实 statusBarHeight + 微信胶囊位置计算 --page-top / --capsule-safe-right 等 CSS 变量，
// 5 个页面复用，禁止逐页 magic number。tab 页用紧凑顶栏，详情页（showBack）用完整导航高度。
Component({
    properties: {
        title: { type: String, value: '' },
        showBack: { type: Boolean, value: false },
        tab: { type: Boolean, value: false },
        glows: { type: String, value: 'top-bottom' } /* none | top-bottom | bg-bottom */
    },
    data: {
        styleVars: ''
    },
    lifetimes: {
        attached() {
            this.computeSafe();
        }
    },
    methods: {
        computeSafe() {
            const fallback = '--status-bar-height:44rpx;--nav-bar-height:44rpx;--page-top:88rpx;--capsule-safe-right:100rpx;--tabbar-height:84rpx;';
            try {
                const win = typeof wx.getWindowInfo === 'function' ? wx.getWindowInfo() : {};
                const statusBar = win.statusBarHeight || 44;
                const winW = win.windowWidth || 375;
                const menu = typeof wx.getMenuButtonBoundingClientRect === 'function'
                    ? wx.getMenuButtonBoundingClientRect()
                    : { top: 24, height: 32, left: 300 };
                const toRpx = (px) => Math.round((px * 750) / winW);
                const statusBarRpx = toRpx(statusBar);
                const navBarRpx = toRpx((menu.top - statusBar) * 2 + menu.height);
                // tab 页（无 title/showBack）的内容区顶部额外留出 32rpx 缓冲，避免问候/标题紧贴状态栏
                const pageTopRpx = this.data.showBack || this.data.title ? statusBarRpx + navBarRpx : statusBarRpx + 32;
                const capsuleSafeRightRpx = toRpx(winW - menu.left);
                const vars = `--status-bar-height:${statusBarRpx}rpx;--nav-bar-height:${navBarRpx}rpx;` +
                    `--page-top:${pageTopRpx}rpx;--capsule-safe-right:${capsuleSafeRightRpx}rpx;--tabbar-height:84rpx;`;
                this.setData({ styleVars: vars });
            }
            catch (e) {
                this.setData({ styleVars: fallback });
            }
        },
        onBack() {
            // 仅详情页使用 show-back；冒泡给宿主页自行决定返回逻辑（B1 来源返回）
            this.triggerEvent('back');
        }
    }
});
