// 推荐偏好（RecPrefs）持久化层 — 让发现页的显式筛选在 App 重启后保留，
// 并供酒柜「分析语」卡消费，使两卡「相互联动、相互对应」（推荐系统「其二」配套的持久化前提）。
//
// 仅持久化「用户显式选择的筛选」：
//   mood / feel / baseSpirits / acidPref / bitterPref / bodyPref / scene / easyOnly
// 派生字段 haveIngredients / cabinetFavs 由收藏态运行时计算，不入库（避免与 favoritesStore 双源）。
//
// 注意：RecPrefs 类型来自 recommend.ts，这里仅用 import type（编译期擦除、不引 runtime），
// 避免引入 rec-prefs ↔ recommend 的运行时循环依赖（项目已知坑）。

import type { RecPrefs } from './recommend';

const KEY = 'recPrefs';

const EMPTY: RecPrefs = {};

export function loadRecPrefs(): RecPrefs {
  try {
    const v = wx.getStorageSync(KEY);
    return v && typeof v === 'object' ? (v as RecPrefs) : EMPTY;
  } catch (e) {
    return EMPTY;
  }
}

export function getRecPrefs(): RecPrefs {
  return loadRecPrefs();
}

// 合并写入：值为 undefined / null 的键从存储中剔除（用于用户取消选择）
export function saveRecPrefs(partial: Partial<RecPrefs>): RecPrefs {
  const cur = loadRecPrefs();
  const next: Record<string, unknown> = { ...(cur as Record<string, unknown>) };
  (Object.keys(partial) as (keyof RecPrefs)[]).forEach((k) => {
    const val = partial[k];
    if (val === undefined || val === null) delete next[k as string];
    else next[k as string] = val;
  });
  try {
    wx.setStorageSync(KEY, next);
  } catch (e) {
    // ignore（存储不可用时静默降级，仅丢失跨会话记忆）
  }
  return next as RecPrefs;
}

export function clearRecPrefs(): void {
  try {
    wx.removeStorageSync(KEY);
  } catch (e) {
    // ignore
  }
}
