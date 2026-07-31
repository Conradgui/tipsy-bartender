// 本地存储：First-launch 引导 + 收藏状态

const INTRO_KEY = 'hasSeenIntro';
const FAV_KEY = 'favorites';

export function hasSeenIntro(): boolean {
  try {
    return wx.getStorageSync(INTRO_KEY) === true;
  } catch (e) {
    return false;
  }
}

export function markSeenIntro(): void {
  try {
    wx.setStorageSync(INTRO_KEY, true);
  } catch (e) {
    // ignore
  }
}

export function getFavorites(): string[] {
  try {
    const v = wx.getStorageSync(FAV_KEY);
    return Array.isArray(v) ? v : [];
  } catch (e) {
    return [];
  }
}

export function isFavorite(id: string): boolean {
  return getFavorites().indexOf(id) >= 0;
}

// 返回切换后的收藏状态
export function toggleFavorite(id: string): boolean {
  const list = getFavorites();
  const idx = list.indexOf(id);
  let nowFav: boolean;
  if (idx >= 0) {
    list.splice(idx, 1);
    nowFav = false;
  } else {
    list.push(id);
    nowFav = true;
  }
  try {
    wx.setStorageSync(FAV_KEY, list);
  } catch (e) {
    // ignore
  }
  // 同步到 app 全局
  const app = getApp() as any;
  if (app && app.globalData) app.globalData.favorites = list;
  return nowFav;
}
