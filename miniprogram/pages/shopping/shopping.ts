import { getFavorites } from '../../utils/storage';
import { aggregateShoppingList, buildShoppingListText } from '../../utils/buying-analysis';

Page({
  data: {
    empty: true,
    drinksCount: 0,
    ingredientsCount: 0,
    items: [] as any[]
  },

  onLoad() {
    this.render();
  },

  onShow() {
    this.render();
  },

  // 从收藏酒款配方汇总买点 → 采购清单
  render() {
    const ids = getFavorites();
    if (!ids.length) {
      this.setData({ empty: true });
      return;
    }
    const result = aggregateShoppingList(ids);
    this.setData({
      empty: false,
      drinksCount: result.drinksCount,
      ingredientsCount: result.ingredientsCount,
      items: result.items
    });
  },

  // 复制可读清单到剪贴板
  onCopy() {
    const ids = getFavorites();
    if (!ids.length) return;
    const text = buildShoppingListText(aggregateShoppingList(ids));
    wx.setClipboardData({
      data: text,
      success: () => wx.showToast({ title: '已复制', icon: 'success' })
    });
  },

  onBack() {
    wx.navigateBack();
  }
});
