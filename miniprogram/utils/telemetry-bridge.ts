// 遥测桥接层（Telemetry Bridge）
//
// 职责：把"推荐系统向何处学习"抽象成一个可替换的后端。
// 当前实现 = LocalTelemetryBackend（零后端，全局模型恒为 null）。
// 未来 C（轻量云聚合）只需实现 CloudTelemetryBackend 的桩方法，主链路零改动。
//
// 设计要点（详见 plans/recommendation-loop-architecture.md 第三节）：
//  - GlobalModel：云端下发的"群体智慧"（属性先验 / 酒品流行度 / 可选权重），端侧学习时与之混合。
//  - TelemetryBackend：local / cloud 可替换；reportInteraction 上报、fetchGlobalModel 取全局模型。
//  - getTelemetryBackend()：当前返回 Local；切 C 时改此一处（填入云环境 ID 并实例化 Cloud 后端）。
//  - 故意不在此引入 wx.cloud 调用 / env ID：C 的前置（开通云开发 + app.js 初始化）用户尚未做。

import type { BehaviorEventEntry } from './behavior';

// 全局模型：云端下发的"群体智慧"，端侧学习时与之混合
export interface GlobalModel {
  baseSpiritPrior?: Record<string, number>; // 各基酒群体亲和度 0..1
  moodPrior?: Record<string, number>;       // 各心情群体亲和度 0..1
  scenePrior?: Record<string, number>;      // 各场景群体亲和度 0..1
  drinkPopularity?: Record<string, number>; // 酒品流行度（轻量协同过滤）0..1
  weights?: Record<string, number>;         // 可选：云侧算好的打分权重
  generatedAt?: number;
}

// 遥测后端：本地 or 云端，可替换
export interface TelemetryBackend {
  readonly mode: 'local' | 'cloud';
  isCloudEnabled(): boolean;
  reportInteraction(event: BehaviorEventEntry): Promise<void>;
  fetchGlobalModel(): Promise<GlobalModel | null>;
}

// ── 本地后端（当前默认）──
export class LocalTelemetryBackend implements TelemetryBackend {
  readonly mode = 'local' as const;
  isCloudEnabled(): boolean {
    return false;
  }
  async reportInteraction(_event: BehaviorEventEntry): Promise<void> {
    // 本地：行为已存端侧（behavior.ts），无需上报
  }
  async fetchGlobalModel(): Promise<GlobalModel | null> {
    return null;
  }
}

// ── 云端后端（C 用，桩实现）──
// ⚠️ 未接线：需先在微信公众平台开通云开发环境，并在 app.js 调 wx.cloud.init({ env })。
// 下方注释给出未来要填的 CloudBase 调用形态（来自官方文档）；届时把 throw 替换为真实调用即可。
export class CloudTelemetryBackend implements TelemetryBackend {
  readonly mode = 'cloud' as const;
  private envId: string;
  constructor(envId: string) {
    this.envId = envId;
  }
  isCloudEnabled(): boolean {
    return true;
  }
  async reportInteraction(_event: BehaviorEventEntry): Promise<void> {
    // 未来 C 调用形态（官方文档 wx.cloud.callFunction）：
    // return wx.cloud.callFunction({
    //   name: 'reportTelemetry',
    //   data: { env: this.envId, event: _event }
    // });
    throw new Error(
      'CloudTelemetryBackend.reportInteraction 未接线：请先开通云开发并在 app.js 初始化 wx.cloud.init'
    );
  }
  async fetchGlobalModel(): Promise<GlobalModel | null> {
    // 未来 C 调用形态（云函数聚合 + 云数据库读取）：
    // const res = await wx.cloud.callFunction({ name: 'getGlobalModel', data: { env: this.envId } });
    // return (res.result as GlobalModel) || null;
    throw new Error('CloudTelemetryBackend.fetchGlobalModel 未接线：云函数 getGlobalModel 尚未部署');
  }
}

// 当前激活后端（默认 local）。未来切 C：把这里换成 new CloudTelemetryBackend(CLOUD_ENV_ID) 即可，主链路不变。
export const TELEMETRY_MODE: 'local' | 'cloud' = 'local';
export function getTelemetryBackend(): TelemetryBackend {
  if (TELEMETRY_MODE === 'cloud') {
    // 未来：return new CloudTelemetryBackend(CLOUD_ENV_ID);
    throw new Error('TELEMETRY_MODE=cloud 但未配置 CLOUD_ENV_ID：请在 telemetry-bridge 填入环境 ID 并实例化 CloudTelemetryBackend');
  }
  return new LocalTelemetryBackend();
}
