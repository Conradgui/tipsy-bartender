import { getDrinkById, buildInsight } from '../../utils/drinks';
import { LIQUID } from '../../utils/tokens';
import { getFavorites, toggleFavorite } from '../../utils/storage';
import { getMakeCompleteCount, recordEvent, exportBehaviorStore } from '../../utils/behavior';
import { CART } from '../../utils/icons';

function drinkVM(d: any) {
  const g = LIQUID[d.liquid];
  const made = getMakeCompleteCount(d.id);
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
    grid: [] as any[],
    cartIcon: CART
  },

  onShow() {
    const tabbar = this.getTabBar && this.getTabBar();
    if (tabbar) tabbar.setData({ selected: 3 });

    const ids = getFavorites();
    if (!ids.length) {
      this.setData({ hasFav: false });
      return;
    }
    const drinks = ids.map((id) => getDrinkById(id)).filter(Boolean).map(drinkVM);
    const insight = buildInsight();
    this.setData({ hasFav: true, count: ids.length, insight, grid: drinks });
  },

  onDiscover() {
    wx.switchTab({ url: '/pages/discover/discover' });
  },

  // 生成采购清单（买点分析）：从收藏酒款配方汇总配料 → 购物页
  onShopping() {
    wx.navigateTo({ url: '/pages/shopping/shopping' });
  },

  onOpenDrink(e: any) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({ url: `/pages/detail/detail?id=${id}&source=favorites` });
  },

  // 卡片直接取消收藏（修 P0-H，可选）
  onUnfav(e: any) {
    const id = e.currentTarget.dataset.id;
    toggleFavorite(id);
    // §3 四个收藏入口统一记录事件（favoritesStore 已由 toggleFavorite 写入，单一事实源）
    recordEvent({ type: 'favorite_remove', drinkId: id, source: 'favorites' });
    const ids = getFavorites();
    if (!ids.length) {
      this.setData({ hasFav: false });
      return;
    }
    const drinks = ids.map((i) => getDrinkById(i)).filter(Boolean).map(drinkVM);
    const insight = buildInsight();
    this.setData({ hasFav: true, count: ids.length, insight, grid: drinks });
  },

  // 仅开发者：长按「你的酒柜」标题触发，导出本机行为日志 JSON（非用户功能）→ 导出页
  onExportLongPress() {
    const json = exportBehaviorStore();
    wx.setStorageSync('exportBuffer', json);
    wx.setStorageSync('exportTitle', '行为数据导出');
    wx.navigateTo({ url: '/pages/export/export' });
  }
});
