// 全局 tab 导航：替代 wx.switchTab。
// 若在 hub 栈内（4 个 tab 现在是 hub 内的 swiper-item），直接调 hub.switchTo 切 swiper；
// 若 hub 不在栈顶（如 detail 覆盖在 hub 上），先退回 hub 再切 tab，等价于旧 switchTab 关闭上层页；
// 若不在（如 deep link 进入 detail 且无 hub），reLaunch 回 hub 并带 tab 参数。
const TAB_INDEX: Record<string, number> = { discover: 0, filter: 1, library: 2, favorites: 3 };

export function goTab(name: string): void {
  const idx = TAB_INDEX[name] || 0;
  const pages: any[] = getCurrentPages();
  const hub = pages.find((p: any) => p.route === 'pages/hub/hub');
  if (hub) {
    hub.switchTo(idx);
    const top = pages[pages.length - 1];
    // hub 不在栈顶（detail 等覆盖）时，退回 hub 以显示目标 tab（旧 switchTab 会关闭上层页）
    if (!top || top.route !== 'pages/hub/hub') {
      wx.navigateBack({ delta: pages.length - pages.indexOf(hub) - 1 });
    }
  } else {
    wx.reLaunch({ url: `/pages/hub/hub?tab=${name}` });
  }
}
