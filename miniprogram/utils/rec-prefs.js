// 推荐偏好（RecPrefs）持久化层（运行时副本，与 rec-prefs.ts 同步）。
// 仅持久化「用户显式选择的筛选」；派生字段 haveIngredients / cabinetFavs 由收藏态运行时计算，不入库。

var KEY = 'recPrefs';
var EMPTY = {};

function loadRecPrefs() {
  try {
    var v = wx.getStorageSync(KEY);
    return v && typeof v === 'object' ? v : EMPTY;
  } catch (e) {
    return EMPTY;
  }
}

function getRecPrefs() {
  return loadRecPrefs();
}

// 合并写入：值为 undefined / null 的键从存储中剔除（用于用户取消选择）
function saveRecPrefs(partial) {
  var cur = loadRecPrefs();
  var next = Object.assign({}, cur);
  Object.keys(partial || {}).forEach(function (k) {
    var val = partial[k];
    if (val === undefined || val === null) delete next[k];
    else next[k] = val;
  });
  try {
    wx.setStorageSync(KEY, next);
  } catch (e) {
    // ignore
  }
  return next;
}

function clearRecPrefs() {
  try {
    wx.removeStorageSync(KEY);
  } catch (e) {
    // ignore
  }
}

module.exports = {
  loadRecPrefs: loadRecPrefs,
  getRecPrefs: getRecPrefs,
  saveRecPrefs: saveRecPrefs,
  clearRecPrefs: clearRecPrefs
};
