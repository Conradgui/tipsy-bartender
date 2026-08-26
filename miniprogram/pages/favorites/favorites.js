"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const drinks_1 = require("../../utils/drinks");
const tokens_1 = require("../../utils/tokens");
const storage_1 = require("../../utils/storage");
const behavior_1 = require("../../utils/behavior");
const icons_1 = require("../../utils/icons");
function drinkVM(d) {
    const g = tokens_1.LIQUID[d.liquid];
    const made = (0, behavior_1.getMakeCompleteCount)(d.id);
    return { id: d.id, name: d.name, glass: d.glass, c1: g.c1, c2: g.c2, visual: d.visual || '', madeText: made >= 1 ? `已调 ${made} 次` : '' };
}
Page({
    data: {
        subtitle: '喜欢的，都安静地收在这里。',
        emptyMain: '你的酒柜还是空的。',
        emptySub: '先去发现一杯喜欢的，收藏几杯后，我会帮你看出你的口味偏好。',
        hasFav: false,
        count: 0,
        insight: { label: '口味还在路上', body: '' },
        grid: [],
        cartIcon: icons_1.CART
    },
    onShow() {
        const tabbar = this.getTabBar && this.getTabBar();
        if (tabbar)
            tabbar.setData({ selected: 3 });
        const ids = (0, storage_1.getFavorites)();
        if (!ids.length) {
            this.setData({ hasFav: false });
            return;
        }
        const drinks = ids.map((id) => (0, drinks_1.getDrinkById)(id)).filter(Boolean).map(drinkVM);
        const insight = (0, drinks_1.buildInsight)();
        this.setData({ hasFav: true, count: ids.length, insight, grid: drinks });
    },
    onDiscover() {
        wx.switchTab({ url: '/pages/discover/discover' });
    },
    // 生成采购清单（买点分析）：从收藏酒款配方汇总配料 → 购物页
    onShopping() {
        wx.navigateTo({ url: '/pages/shopping/shopping' });
    },
    onOpenDrink(e) {
        const id = e.currentTarget.dataset.id;
        wx.navigateTo({ url: `/pages/detail/detail?id=${id}&source=favorites` });
    },
    // 卡片直接取消收藏（修 P0-H，可选）
    onUnfav(e) {
        const id = e.currentTarget.dataset.id;
        (0, storage_1.toggleFavorite)(id);
        (0, behavior_1.recordEvent)({ type: 'favorite_remove', drinkId: id, source: 'favorites' });
        const ids = (0, storage_1.getFavorites)();
        if (!ids.length) {
            this.setData({ hasFav: false });
            return;
        }
        const drinks = ids.map((i) => (0, drinks_1.getDrinkById)(i)).filter(Boolean).map(drinkVM);
        const insight = (0, drinks_1.buildInsight)();
        this.setData({ hasFav: true, count: ids.length, insight, grid: drinks });
    },

    // 仅开发者：长按「你的酒柜」标题触发，导出本机行为日志 JSON（非用户功能）→ 导出页
    onExportLongPress() {
        const json = behavior_1.exportBehaviorStore();
        wx.setStorageSync('exportBuffer', json);
        wx.setStorageSync('exportTitle', '行为数据导出');
        wx.navigateTo({ url: '/pages/export/export' });
    }
});
