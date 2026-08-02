# 推荐数据闭环架构 · 计划与执行记录

> 目的：把"用户行为 → 埋点 → 推荐 → 再行为 → 推荐自迭代"这条数据闭环，在当前架构里到底通到哪一层、缺口在哪、未来怎么接云，讲清楚并落地。
> 范围：本期做 **A（深化单机学习）** + **C 的接口契约（不接后端）**；B/D 暂不实现；全局自迭代（跨用户实时）仍为未来能力。

---

## 一、闭环现状结论（已用代码核实）

把"闭环"拆成两个量级，结论才精确：

| 层级 | 状态 | 证据 |
|---|---|---|
| **① 单机个性化闭环** | ✅ 已通（真实运行代码） | `discover.ts:151/259` 每次出推荐都调 `buildExplorationBand(prefs)`（默认 `useBehavior=true`）→ `learnFromBehavior()` 读 `behaviorStore` → `scoreDrink` 叠 `+12` 行为加成。即"你用的每一杯→埋点→下次推荐已算进你的偏好"。零后端、实时。 |
| **② 全局自迭代闭环** | ❌ 未自动打通 | 权重常量（`mood28/feel18…`）写死在 `recommend.ts`，不参与闭环。要变好只能走 `导出JSON → 离线分析 → 开发者手动调权 → 发版`。跨用户学习完全没有；权重自动调优没有。 |

**概念澄清（重要）：** "纯前端/零后端"有两种语义——
- 语义 A：零后端基础设施（不搭服务器/数据库）。当前即此，可持续。
- 语义 B：永不引入任何共享存储/聚合。在此前提下，"跨用户全局自迭代"在原理上不可能（每个设备只装着自己一人的数据，没有"其他人"可学）。

结论：**单机闭环纯前端 100% 可做（A 即此）；跨用户实时自迭代无法在"纯单机+零共享"下实现。** 能做到的折中是"把全局智慧冻结进发布包"（方法 D），仍零后端，但叫"静态全局"，不是实时自迭代。

---

## 二、A：深化单机学习（本期落地）

### 2.1 概念
当前 `learnFromBehavior` 只取"互动最多的一杯酒"反推属性，学不到"金酒+威士忌都爱"这种多重喜好，也无时间衰减。A 把它升级为：
1. **跨多杯聚合**：遍历 `behaviorStore.stats` 全部酒，按互动量加权，产出每个基酒/心情/场景的**亲和度向量**（0..1），而非单一代表值。
2. **时间衰减**：每杯互动乘"酒级时间衰减因子"（基于 `lastMadeAt/lastViewedAt`），近期行为权重更高。选 `stats` 的酒级时间戳而非 `events[]` 日志——后者是 300 条 FIFO 审计缓冲，作核心学习信号不稳。
3. **防信息茧房（探索机制）**：`buildExplorationBand` 在用户已有明显偏好、且高分带全是"已探索基酒"时，强制注入 1 杯"未探索基酒"，保证"换一杯"能碰到新口味。

### 2.2 算法（落地口径）
- 单杯权 `w = (makeComplete*2 + detailView) * recencyFactor(lastMadeAt, lastViewedAt)`。
- `recencyFactor = clamp(exp(-ageDays / 21), 0.3, 1)`（半衰期 21 天，旧互动衰减到 0.3 地板）。
- 累加 `baseTally / moodTally / sceneTally`（加权），酸/甜/苦/酒体走加权投票。
- 归一化到 0..1（按最大值），保留 `>0.15` 阈值的亲和度（过滤 1 次误触噪声）。
- **活跃度地板改为累计加权样本量** `AGG_FLOOR=5`（原单杯 `ACTIVITY_FLOOR=3` 升级）：总互动太少不激活，防误点放大。
- `scoreDrink` 行为加成改用亲和度：任一对用户有亲和度（>阈值）的基酒/心情/场景命中即 `+1` 命中（支持多重喜好），酸/苦/酒体用 blended 单值判断；封顶 `+12` 不变（沿用已验证的 `learnedHits*4` 上限，保证不反超显式选择、不惩罚新用户）。

### 2.3 护栏（不变）
- 活跃度地板（累计样本量门槛）。
- 封顶不反超（行为分仅作封顶加成 ≤12，不进归一化分母）。
- 忽略负反馈（`swapAway` 只记录不减数）。
- 探索机制（防茧房，见 2.1③）。

### 2.4 验收标准（node 模拟）
1. 多重喜好（金酒高/威士忌低）→ `learned.active=true`，两基酒亲和度均 > 阈值。
2. 威士忌酒也能拿到行为加成（不只最爱的金酒）。
3. 累计样本量 < `AGG_FLOOR` → `active=false`。
4. 探索带在偏好明显时含 ≥1 杯未探索基酒。

---

## 三、C：轻量云聚合的接口契约（本期只建接缝，不接后端）

### 3.1 设计目标
让未来 C 接入时**不动主链路**，只填实现。抽象出一个可替换的"遥测后端"。

### 3.2 契约（`utils/telemetry-bridge.ts` + 运行时 `.js`）
```ts
// 全局模型：云端下发的"群体智慧"，端侧学习时与之混合
export interface GlobalModel {
  baseSpiritPrior?: Record<string, number>;   // 各基酒群体亲和度 0..1
  moodPrior?: Record<string, number>;
  scenePrior?: Record<string, number>;
  drinkPopularity?: Record<string, number>;    // 酒品流行度（轻量协同过滤）
  weights?: Record<string, number>;            // 可选：云侧算好的打分权重
  generatedAt?: number;
}

// 遥测后端：本地 or 云端，可替换
export interface TelemetryBackend {
  readonly mode: 'local' | 'cloud';
  isCloudEnabled(): boolean;
  reportInteraction(event): Promise<void>;        // C 时上报；local 时为 no-op
  fetchGlobalModel(): Promise<GlobalModel | null>; // C 时取全局模型；local 返回 null
}

export class LocalTelemetryBackend implements TelemetryBackend { /* 当前默认，fetchGlobalModel→null */ }
export class CloudTelemetryBackend implements TelemetryBackend { /* 桩：含官方 CloudBase 调用形态注释，未接线抛明确错误 */ }

export function getTelemetryBackend(): TelemetryBackend { /* 当前返回 Local；切 C 时改此一处 */ }
```
- `recommend` 接可选 `globalModel?: GlobalModel` 参数（`scoreDrink/rankDrinks/topBand/buildExplorationBand` 透传）。本地恒 `null` → 行为零变化；未来云端取到后传入即生效（如 `drinkPopularity` 作 ≤3 分的小幅流行度加成，不主导）。
- **为什么是"接缝"而非"实现"**：C 需要你先在微信公众平台开通云开发环境、`app.js` 调 `wx.cloud.init({env})`；这些前置动作你还没做，本期故意不碰（不引入 `wx.cloud` 调用、不写 env ID）。契约 + 桩 + 调用点已就位，C 落地时改 `getTelemetryBackend()` 一处 + 填 `CloudTelemetryBackend` 两方法即可。

### 3.3 未来 C 要用的微信云开发 API（已据官方文档检索，详见第四节）
- 云数据库 `wx.cloud.database().collection('telemetry')`：存聚合事件/群体统计。
- 云函数 `wx.cloud.callFunction({name:'reportTelemetry' | 'getGlobalModel'})`：上报 / 取全局模型（云端用定时触发器重算群体画像与权重）。
- 云调用 `Cloud.callFunction` + 内容安全 `msgSecCheck/imgSecCheck`：仅当 C 扩展到"用户自创酒配方分享"（roadmap Layer1/Layer4）时才需，纯匿名埋点聚合不需要。

---

## 四、微信云开发申请/开通指引（回答"我该怎么申请"）

依据官方文档（微信开放文档 `wxcloudservice/wxcloud/quick-start/miniprogram`、腾讯云 CloudBase 快速入门）整理：

1. **注册小程序取 AppID**：微信公众平台 `mp.weixin.qq.com` → 开发管理 → 开发设置 → AppID。**个人主体即可使用云开发**（多个来源确认"个人可直接注册"，无需企业/公司）。
2. **开发者工具开通**：微信开发者工具新建/打开项目 → 工具栏点「云开发」按钮 → 同意条款 →「开通」→ 创建环境（填环境名称 + 环境 ID，配额选"按量付费"或默认；新用户有开发期免费环境）。
3. **代码初始化**：在 `app.js` 的 `onLaunch` 里 `wx.cloud.init({ env: '<你的环境ID>' })`。此后全项目可用云数据库/云函数/云存储。
4. **建集合与云函数**：云开发控制台 → 数据库 → 新建集合（如 `telemetry`）；项目右键 → 新建 Node.js 云函数（如 `reportTelemetry` / `getGlobalModel`）。
5. **C 落地时**：`reportTelemetry` 接收端侧事件写库；定时触发器聚合出 `GlobalModel`；`getGlobalModel` 下发给端侧混合进打分。
6. **注意**：个人主体可用核心能力（DB+函数+存储）。内容安全/部分开放接口（云调用）在涉及用户生成内容时才需要，且按微信规则处理。

> 本指引为方向性步骤；具体 UI 文案以你开通时的微信开发者工具/云控制台实时界面为准。

---

## 五、执行记录

### 5.1 改动文件
- `miniprogram/utils/recommend.ts` / `recommend.js`：A 深化（`learnFromBehavior` 多杯聚合+时间衰减+多重喜好；`scoreDrink` 用亲和度；`buildExplorationBand` 加探索机制；接 `globalModel` 可选参数）。
- `miniprogram/utils/telemetry-bridge.ts` / `telemetry-bridge.js`：C 接口契约（新建）。
- `README.md` §3.3：最终版口径更新。
- `plans/recommendation-loop-architecture.md`：本文件。

### 5.2 验证（node 模拟，2026-08-02）
- 回归：空参 `buildExplorationBand({})` 返回非空带（修复了漏写 `.js` 默认参数导致的线上空推荐 bug）。
- 多重喜好：金酒高/威士忌低埋点 → 两基酒亲和度均 > 0.15，且金酒 > 威士忌。
- 封顶/特异性：任意酒行为分 ≤ 12；金酒最高行为分 ≥ 朗姆最高（最爱的基酒占优）；威士忌(次爱) > 0。
- 活跃度地板：累计加权样本 < 5 → `active=false`。
- 防茧房：裸 `buildExplorationBand({})` 与强制金酒偏好时，探索带均含未探索基酒。
- C 接缝：默认 Local 后端非云端、`fetchGlobalModel→null`；传入 `GlobalModel.drinkPopularity` 时朗姆拿到 ≤3 流行度加成且理由出现，本地无 globalModel 时恒为 0（惰性）。
- 共 **16/16 通过**。双文件 `node --check` 通过；`.js` 镜像与 `.ts` 逻辑一致。

### 5.3 提交
- 提交见 git log（HEAD）；推送 `origin/main`。
