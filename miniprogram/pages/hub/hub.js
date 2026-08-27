// hub 单页：swiper 承载 4 个 tab 组件，左右滑动切换（替代微信原生 tabBar 手势）
const TAB_INDEX = { discover: 0, filter: 1, library: 2, favorites: 3 };
const TAB_NAME = ['discover', 'filter', 'library', 'favorites'];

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
  // 当前 tab 的分享数据：discover/library 提供 getShare 差异化文案，filter/favorites 走默认
  tabShare() {
    const comp = this.selectComponent('#tab' + this.data.tabIndex);
    if (comp && typeof comp.getShare === 'function') return comp.getShare();
    return { title: '想喝点什么？我帮你挑一杯', timeline: '想喝点什么？我帮你挑一杯' };
  },
  onShareAppMessage() {
    return { title: this.tabShare().title, path: '/pages/hub/hub?tab=' + TAB_NAME[this.data.tabIndex] };
  },
  onShareTimeline() {
    return { title: this.tabShare().timeline, query: 'tab=' + TAB_NAME[this.data.tabIndex] };
  }
});
