// P3 · 行为数据导出页（隐藏触发：酒柜标题长按 → 屏显 JSON + 复制）
// 零后端：数据来自 Storage 中的 exportBuffer（由 favorites 页长按生成）。
Page({
  data: {
    title: '导出内容',
    json: '',
    len: 0
  },

  onLoad() {
    const title = wx.getStorageSync('exportTitle') || '导出内容';
    const json = wx.getStorageSync('exportBuffer') || '';
    wx.removeStorageSync('exportBuffer');
    wx.removeStorageSync('exportTitle');
    this.setData({ title, json, len: json.length });
  },

  onCopy() {
    if (!this.data.json) return;
    wx.setClipboardData({
      data: this.data.json,
      success: () => wx.showToast({ title: '已复制', icon: 'success' })
    });
  },

  onBack() {
    wx.navigateBack();
  }
});
