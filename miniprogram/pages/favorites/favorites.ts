// 重定向兼容层：4 个 tab 现已是 hub 内的 swiper-item。保留本页仅用于兼容 deep link / 旧入口，
// 进入即跳回 hub 对应 tab（不再作为独立 tabBar 页）。
Page({
  onLoad() {
    wx.reLaunch({ url: '/pages/hub/hub?tab=favorites' });
  }
});
