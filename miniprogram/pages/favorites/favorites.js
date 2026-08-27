// 重定向兼容层（详见 .ts）
Page({
  onLoad() {
    wx.reLaunch({ url: '/pages/hub/hub?tab=favorites' });
  }
});
