"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const ui_bus_1 = require("../utils/ui-bus");
Component({
    data: {
        selected: 0,
        hidden: false,
        list: [
            { pagePath: '/pages/discover/discover', text: '发现' },
            { pagePath: '/pages/filter/filter', text: '筛选' },
            { pagePath: '/pages/library/library', text: '资料库' },
            { pagePath: '/pages/favorites/favorites', text: '酒柜' }
        ]
    },
    lifetimes: {
        attached() {
            // 订阅 Bottom Sheet 的隐藏信号（custom tab bar 不受 wx.hideTabBar 影响）
            (0, ui_bus_1.onTabBarHidden)((hidden) => this.setData({ hidden }));
        }
    },
    methods: {
        switchTab(e) {
            const path = e.currentTarget.dataset.path;
            wx.switchTab({ url: path });
        }
    }
});
