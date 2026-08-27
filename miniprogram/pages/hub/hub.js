// hub 单页：swiper 承载 4 个 tab 组件，左右滑动切换（替代微信原生 tabBar 手势）
const TAB_INDEX = { discover: 0, filter: 1, library: 2, favorites: 3 };

Page({
  data: {
    tabIndex: 0
  },
  onLoad(opts) {
    const name = opts && opts.tab;
    this.setData({ tabIndex: TAB_INDEX[name] || 0 });
  },
  onTabTap(e) {
    this.setData({ tabIndex: e.detail.index });
  },
  onSwipe(e) {
    this.setData({ tabIndex: e.detail.current });
  },
  switchTo(index) {
    this.setData({ tabIndex: index });
  },
  onShareAppMessage() {
    return { title: '想喝点什么？我帮你挑一杯', path: '/pages/hub/hub' };
  },
  onShareTimeline() {
    return { title: '想喝点什么？我帮你挑一杯' };
  }
});
