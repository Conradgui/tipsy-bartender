// 调酒灵感小程序 · 应用入口
// 设计基准：v3.2.6 冻结稿；750rpx 体系，390px 视觉宽度。
// 字体：7 个 woff2 由 jsDelivr CDN 托管（GitHub fonts 分支），wx.loadFontFace 远程加载；
// 加载完成前页面用 app.wxss 系统字体栈（--font-*）渲染，字体就位后自动切换，失败静默回退。

// 远程字体清单：family 名须与 app.wxss 各 --font-* 栈首项一致；
// desc.weight 区分同 family 的 regular / medium；desc.style 标记 italic 变体。
import { primeFavorites, getFavorites } from './utils/storage';

const CDN = 'https://cdn.jsdelivr.net/gh/Conradgui/tipsy-bartender@fonts/fonts-archive';
const FONTS: Array<{ family: string; url: string; desc?: { style?: string; weight?: string } }> = [
  { family: 'ZCOOL XiaoWei', url: `${CDN}/zcool-xiaowei.woff2` },                        // display：大标题 / 酒名
  { family: 'Noto Serif SC', url: `${CDN}/noto-serif-sc-regular.woff2` },               // serif 400
  { family: 'Noto Serif SC', url: `${CDN}/noto-serif-sc-medium.woff2`, desc: { weight: '500' } },
  { family: 'LXGW WenKai TC', url: `${CDN}/lxgw-wenkai-tc-regular.woff2` },              // wenkai：正文
  { family: 'Noto Sans SC', url: `${CDN}/noto-sans-sc-regular.woff2` },                 // sans 400
  { family: 'Noto Sans SC', url: `${CDN}/noto-sans-sc-medium.woff2`, desc: { weight: '500' } },
  { family: 'Cormorant Garamond', url: `${CDN}/cormorant-garamond-italic.woff2`, desc: { style: 'italic' } } // 英文点缀
];

App({
  globalData: {
    favorites: []
  },

  onLaunch() {
    // 消除切页时的白屏闪：将 WebView 背景设为深色（与主题一致）；
    // 旧基础库不支持该 API 时忽略，页面 .json 的 backgroundColor 仍提供兜底
    try {
      wx.setBackgroundColor({ backgroundColor: '#14181A' });
    } catch (e) {
      // ignore
    }
    // 性能：启动期一次性预热 favorites 内存缓存，
    // 后续 getFavorites / isFavorite 全走模块级数组，不再读 storage。
    primeFavorites();
    // 同步 globalData.favorites 给其他不经过 storage 的消费者
    try {
      this.globalData.favorites = getFavorites();
    } catch (e) {
      // ignore
    }
    // 字体加载推迟到首帧之后：wx.loadFontFace 在 DevTools 模拟器里会阻塞主线程约 1.3s，
    // 直接在 onLaunch 调用会触发「模拟器长时间没有响应」的看门狗。先让首页渲染，再后台加载。
    setTimeout(() => this.loadFonts(), 0);
  },

  // 远程字体加载：global = 页面间共享，只下载一次（基础库自带缓存）。
  // 任一字体失败均静默——页面继续用系统字体栈渲染，不阻塞启动、不弹错。
  loadFonts() {
    FONTS.forEach((f) => {
      wx.loadFontFace({
        family: f.family,
        source: `url("${f.url}")`,
        desc: f.desc,
        global: true,
        success: () => {},
        fail: () => {}
      });
    });
  },

});
