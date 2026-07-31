# 埋点全链路设计 · Analytics Lifecycle（L2 专项）

> 范围：埋点不是"写进去就完事"。本设计覆盖三阶段：**采集（已建） → 导出（标准格式） → 分析（可复现）**。
> 约束：零后端。所有数据留本机 `wx.Storage`，不向任何服务器上报。因此导出 = 本地序列化，分析 = 离线进行。
> 状态：采集已落地（`utils/behavior.ts`）；导出与分析为**待实现**，本文件即其规格。
> **导出格式（Conrad 2026-07-21 指定）= JSON 单一格式**（不做 CSV）。**怎么梳理/使用导出的 JSON** 见独立文档 **[analytics-usage.md](./analytics-usage.md)**。

---

## 一、采集层（已建，无需返工）

`miniprogram/utils/behavior.ts`：
- `BehaviorStore` = `{ schemaVersion, stats, events }`，schemaVersion=1，含迁移与类型守卫。
- 10 事件类型：`recommendation_impression / recommendation_swap / detail_view / favorite_add / favorite_remove / preparation_open / make_start / make_complete / mood_select / filter_apply`。
- 去重：**仅 `recommendation_impression` 与 `detail_view` 两类**做 ID 级去重（presentationId/navigationId 优先，回退 drinkId+30s 时间窗）；其余 8 类事件不去重（行为计数类，重复可接受）。
- 事件缓冲：FIFO 上限 300。
- 派生 API：`exportBehaviorStore()`（全保真 JSON 导出）/ `getDrinkStat(id)` / `getMakeCompleteCount(id)` / `isColdUser()` / `incrementMakeComplete()` / `pickMatchCopy()`。

**已知断点（设计层，非 bug）**：采集端写满行为数据，但当前 v1 **唯一消费方**只有 `getMakeCompleteCount`（展示"已调 N 次"）与 `isColdUser`（Hero 冷暖文案）。行为数据经 `exportBehaviorStore()` 全保真导出为 JSON（酒柜页长按标题触发），但 v1 不反哺排序 → 数据"收而不用"，仅靠离线 `analyze-behavior.py` 利用。消费端（行为→推荐反哺）= Phase D，被封禁。所以 v1 推荐是 mood/酒感洗牌，**不读行为统计**。导出+分析层的目的，正是让这批数据在离线侧可被利用，为将来（若解禁 Phase D）提供燃料。

---

## 二、导出层（待实现）— 标准格式

### 2.1 入口（Entry）
零后端环境下，导出是**开发者/分析师侧**动作（也兼顾用户"导出我的本地数据"隐私诉求）。采用**隐藏式触发**（Conrad 采纳推荐）：
- **酒柜（资料库）页长按标题** → 「导出行为数据」（长按触发，普通用户无感，开发者可定期拉取）。
- 不做 DevTools-only：因需采集**真实使用**数据，必须在生产构建可见；隐藏长按兼顾"不干扰普通用户 + 开发者可用"。

### 2.2 标准格式（JSON 单一格式）
> Conrad 2026-07-21 指定：**导出只出 JSON**（不做 CSV）。JSON 全保真、可回灌、可被 `analyze-behavior.py` 直接读。

```
{
  "schemaVersion": 1,
  "exportedAt": "2026-07-21T20:00:00.000+08:00",   // ISO 8601, 毫秒, 带时区
  "source": "cocktail-miniprogram",
  "stats": {
    "<drinkId>": {
      "impressionCount": 0, "detailViewCount": 0, "makeStartCount": 0,
      "makeCompleteCount": 0, "swapAwayCount": 0,
      "lastViewedAt": 0, "lastMadeAt": 0
    }
  },
  "events": [
    {
      "eventId": "...", "sessionId": "...", "type": "...",
      "drinkId": "...", "drinkIdFrom": "...", "drinkIdTo": "...",
      "mood": "...", "feel": "...", "source": "...",
      "correlationId": "...", "navigationEntryId": "...", "presentationId": "...",
      "timestamp": "2026-07-21T20:00:00.000+08:00"
    }
  ]
}
```
字段与 `BehaviorEventEntry` / `DrinkStat` 一一对应；timestamp 统一 ISO 8601 字符串。

> 编码 UTF-8；数值字段缺失以 0 填充；时间字段 ISO 8601。**怎么把这份 JSON 归类/排序/变成决策，见 [analytics-usage.md](./analytics-usage.md)**。

### 2.3 交付机制（零后端约束下）
小程序**不能**直接把文件作为附件分享。可行路径（按稳妥度排序）：
1. **剪贴板 + 屏显**：`wx.setClipboardData` 复制 JSON 全文，并在导出页 `<textarea>` 展示，用户长按复制。最稳，适合小数据（<300 事件足够）。
2. **写文件 + 复制路径**：`wx.getFileSystemManager().writeFile` 到 `wx.env.USER_DATA_PATH/behavior-export-<ts>.json`，把路径给出，用户用电脑连手机导文件。适合大数据。
3. （可选，未来）接 Phase D/后端后改为 `wx.request` 上传；本设计不预设。

### 2.4 隐私
导出内容仅含本机行为，**无 PII、无账号**。符合"数据仅存本机"声明，可安全交付分析。

---

## 三、分析层（待实现）— 可复现方法

离线对导出的 **JSON** 跑。以下给出**指标定义 + 计算式**，配套参考脚本（`scripts/analyze-behavior.py`，待写，读 JSON）实现复现。

### 3.1 核心指标
| 指标 | 定义 / 计算 | 用途 |
|---|---|---|
| 曝光→详情转化率 | `detailViewCount / impressionCount` | 推荐卡片吸引力 |
| 制作完成率 | `makeCompleteCount / makeStartCount` | 配方可操作性 |
| 换一杯率（swap-away） | `swapAwayCount / (impressionCount + swapAwayCount)` | **高 = 推荐契合度差**，定位弱推荐 |
| 心情亲和 | 按 `mood_select` + 各 mood 下 `impression` 分布 | 哪类心情推哪杯最稳 |
| 冷→热转化 | 跨会话统计 `isColdUser()` 由 true→false 的比例（made≥1 或 fav≥2） | 产品是否"越用越懂你" |
| Top 杯榜 | 按 impression / makeComplete 排序 | 内容运营重点 |
| 筛选使用 | `filter_apply` 频次 + 维度（bases/mood/feel/scene）分布 | 筛选功能实用性 |

### 3.2 参考分析脚本（骨架，待实现）
`scripts/analyze-behavior.py`：
- 读导出的 `behavior-YYYYMMDD.json`；
- 输出上述指标表（打印 + 写 `analysis-<ts>.md`）；
- 纯标准库（`json`/`collections`/`datetime`），无第三方依赖，零后端可跑。

### 3.3 反哺闭环（窄口径已落地，全量仍属 Phase D）
当导出分析显示某 mood 下 swap-away 偏高，可：
1. 线下调整 `moodTags` 标注 / 候选集权重；或
2. 行为反哺（ADR-010 已落地）：端侧 `getStats()` 经 `learnFromBehavior()` 反推属性级偏好，对匹配酒**封顶 +12 加成**（不自动调权、不写偏好档案）。
3. 全量 Phase D（偏好画像 / Warm Hero / 自动 Ranking 调权）仍 🚫 未批准，属未来决策。
本设计为闭环预留了数据燃料；ADR-010 已先落地窄口径端侧反哺。

---

## 四、落地任务（L2 → 拆分为实现任务）
1. `behavior.ts` 加 `exportBehaviorStore(): string`（序列化 JSON，复用现有 store）。
2. 酒柜页加隐藏导出入口（长按标题）+ 导出页（textarea 展示 + 复制按钮）。
3. 写 `scripts/analyze-behavior.py`（读 JSON，指标 + 输出 md）。
4. 在 ROADMAP 的"Analytics 生命周期"阶段挂接，独立 Agent 复核后实现。

## 五、验收（实现后）
- [ ] 导出 JSON 可被 `analyze-behavior.py` 正确解析（字段齐全、时间 ISO）。
- [ ] 分析脚本输出全部 3.1 指标且无除零异常。
- [ ] 隐私：导出无 PII。
