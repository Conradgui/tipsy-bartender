// 全局 tab 导航：替代 wx.switchTab（详见 nav.ts）
const TAB_INDEX = { discover: 0, filter: 1, library: 2, favorites: 3 };

function goTab(name) {
  const idx = TAB_INDEX[name] || 0;
  const pages = getCurrentPages();
  const hub = pages.find(function (p) { return p.route === 'pages/hub/hub'; });
  if (hub) {
    hub.switchTo(idx);
    const top = pages[pages.length - 1];
    // hub 不在栈顶（detail 等覆盖）时，退回 hub 以显示目标 tab（旧 switchTab 会关闭上层页）
    if (!top || top.route !== 'pages/hub/hub') {
      wx.navigateBack({ delta: pages.length - pages.indexOf(hub) - 1 });
    }
  } else {
    wx.reLaunch({ url: '/pages/hub/hub?tab=' + name });
  }
}

module.exports = { goTab: goTab };
