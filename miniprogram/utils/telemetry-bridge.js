// 遥测桥接层（运行时版，同 telemetry-bridge.ts 逻辑；DevTools 运行此文件）
// 当前默认 LocalTelemetryBackend（零后端，全局模型恒为 null）。未来 C 仅填 CloudTelemetryBackend 两桩方法。

// 全局模型：云端下发的"群体智慧"，端侧学习时与之混合
// GlobalModel = { baseSpiritPrior, moodPrior, scenePrior, drinkPopularity, weights, generatedAt }

function LocalTelemetryBackend() {}
LocalTelemetryBackend.prototype.mode = 'local';
LocalTelemetryBackend.prototype.isCloudEnabled = function () {
  return false;
};
LocalTelemetryBackend.prototype.reportInteraction = function () {
  // 本地：行为已存端侧（behavior.js），无需上报
  return Promise.resolve();
};
LocalTelemetryBackend.prototype.fetchGlobalModel = function () {
  return Promise.resolve(null);
};

// 云端后端（C 用，桩实现）。未接线：需先开通云开发并 wx.cloud.init({env})。
function CloudTelemetryBackend(envId) {
  this.envId = envId;
}
CloudTelemetryBackend.prototype.mode = 'cloud';
CloudTelemetryBackend.prototype.isCloudEnabled = function () {
  return true;
};
CloudTelemetryBackend.prototype.reportInteraction = function () {
  // 未来 C 调用形态（官方文档 wx.cloud.callFunction）：
  // return wx.cloud.callFunction({ name: 'reportTelemetry', data: { env: this.envId, event: _event } });
  return Promise.reject(
    new Error('CloudTelemetryBackend.reportInteraction 未接线：请先开通云开发并在 app.js 初始化 wx.cloud.init')
  );
};
CloudTelemetryBackend.prototype.fetchGlobalModel = function () {
  // 未来 C 调用形态（云函数聚合 + 云数据库读取）：
  // const res = await wx.cloud.callFunction({ name: 'getGlobalModel', data: { env: this.envId } });
  // return res.result || null;
  return Promise.reject(new Error('CloudTelemetryBackend.fetchGlobalModel 未接线：云函数 getGlobalModel 尚未部署'));
};

// 当前激活后端（默认 local）。未来切 C：把这里换成 new CloudTelemetryBackend(CLOUD_ENV_ID)。
var TELEMETRY_MODE = 'local';
function getTelemetryBackend() {
  if (TELEMETRY_MODE === 'cloud') {
    // 未来：return new CloudTelemetryBackend(CLOUD_ENV_ID);
    throw new Error('TELEMETRY_MODE=cloud 但未配置 CLOUD_ENV_ID');
  }
  return new LocalTelemetryBackend();
}

module.exports = {
  LocalTelemetryBackend: LocalTelemetryBackend,
  CloudTelemetryBackend: CloudTelemetryBackend,
  getTelemetryBackend: getTelemetryBackend,
  TELEMETRY_MODE: TELEMETRY_MODE
};
