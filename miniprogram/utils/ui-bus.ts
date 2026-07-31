// 全局 UI 信号总线（极小、无依赖）
// 用场：custom tab bar 是框架渲染在页面之上的组件，wx.hideTabBar() 对其无效。
// 因此用模块级事件让 Bottom Sheet 在打开时通知 custom-tab-bar 自身隐藏，
// 保证 Modal Mask > Sheet > Footer 层级，TabBar 彻底在遮罩之后、不可交互、不占空间。
type Listener = (hidden: boolean) => void;

const listeners: Listener[] = [];

export function setTabBarHidden(hidden: boolean): void {
  // slice 防止 listener 内部取消订阅导致下标错位
  listeners.slice().forEach((cb) => {
    try {
      cb(hidden);
    } catch (e) {
      // ignore
    }
  });
}

export function onTabBarHidden(cb: Listener): () => void {
  listeners.push(cb);
  return () => {
    const i = listeners.indexOf(cb);
    if (i >= 0) listeners.splice(i, 1);
  };
}
