const { getFavorites } = require('../../utils/storage');
const { aggregateShoppingList, buildShoppingListText } = require('../../utils/buying-analysis');

Page({
  data: {
    empty: true,
    drinksCount: 0,
    ingredientsCount: 0,
    items: []
  },

  onLoad() {
    this.render();
  },

  onShow() {
    this.render();
  },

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
