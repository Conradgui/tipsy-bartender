# 埋点数据梳理与使用指南（独立文档）

> 定位：本项目**不建后端、不做可视化看板**。这份文档专门讲清楚——导出的 JSON 行为数据**怎么读、怎么归类、怎么排序、怎么变成产品决策**。
> 配套：数据规格与导出机制见 **[analytics-lifecycle.md](./analytics-lifecycle.md)**；可复现的指标计算由 `scripts/analyze-behavior.py` 实现（读 JSON）。
> 范围：本指南是**人读版方法论**。你（Conrad）周期性导出 JSON → 按本文梳理 → 得到可行动的洞察。

---

## 0. 一句话心智模型

导出的 JSON 不是"日志"，而是一张**「用户 × 酒 × 心情 × 动作」的事实表**。
梳理 = 把它切成不同维度的切片；排序 = 在切片里找极值；使用 = 把极值翻译成"该调目录 / 该改文案 / 该补哪种酒"。

---

## 1. 导出的 JSON 长什么样（速查）

顶层结构（详见 analytics-lifecycle.md §2.2）：

```jsonc
{
  "schemaVersion": 1,
  "exportedAt": "2026-07-21T20:00:00.000+08:00",   // ISO 8601 带时区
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

**10 个事件类型含义**：

| type | 触发时机 | 在梳理中的角色 |
|---|---|---|
| `recommendation_impression` | 推荐卡出现在屏上 | 曝光基数 |
| `recommendation_swap` | 用户点「换一杯」 | `drinkIdFrom`→`drinkIdTo`，可算 swap-away |
| `detail_view` | 进入详情页 | 兴趣信号 |
| `favorite_add` / `favorite_remove` | 收藏/取消 | 强偏好 |
| `preparation_open` | 打开做法面板 | 动手意愿 |
| `make_start` / `make_complete` | 开始做/做完 | 配方可操作性 |
| `mood_select` | 选心情 | 心情维度标签（顶层 `mood` 字段，非 `payload` 包裹） |
| `filter_apply` | 应用筛选 | 筛选维度使用 |

---

## 2. 怎么「梳理」（组织 / 归类）

拿到 JSON 后，按以下维度切。**每一步都是一次 `group by`**：

1. **按事件类型分组** → 一眼看各动作总量（`len([e for e in events if e.type==X])`）。
2. **按酒分组** → 直接读 `stats[drinkId]`，得到每杯的曝光/详情/制作/换走计数。
3. **按会话分组** → 以 `sessionId` 为键，看单次使用深度（一会话点了几杯、换了几次）。
4. **按日期分组** → 取 `timestamp[:10]`，看日活与使用频次（验证留存）。
5. **按心情分组** → 取 `mood_select` 事件的 `mood`，再叠加该会话内的 `impression`/`detail_view`，得到「某心情下被推最多的酒」。
6. **按筛选维度分组** → 取 `filter_apply` 事件的顶层字段（`mood`/`feel`/`source`），看用户常用哪类筛选维度（注：事件不含 `bases`/`scene` 维度，筛选的 bases 由 filter-store 本地维护，不进行为事件）。

> 实操：小数据直接 `analyze-behavior.py` 一键出表；想手动钻取就用 `jq` 或把 JSON 贴进任何 JSON 查看器 / Excel（Power Query 导入 JSON）。

---

## 3. 怎么「排序」（找极值 / 看板等价物）

不画图，靠排序找重点：

- **Top N 曝光**（`stats` 按 `impressionCount` 降序）→ 流量入口酒。
- **Top N 详情**（`detailViewCount` 降序）→ 真正勾起兴趣的酒。
- **Top N 收藏 / 制作完成** → 高价值酒（收藏=强偏好，但**收藏不写入 stats**，须从 `favorite_add`/`favorite_remove` 事件派生计数；制作=真落地）。
- **swap-away 率排序**（`swapAwayCount / (impressionCount+swapAwayCount)` 降序）→ **推了但用户不想要**的酒，是推荐弱项。
- **心情亲和矩阵** → 对每个 `mood`，列出其下 `impression`/`detail_view` 最高的酒；矩阵稀疏处 = 该心情供给不足。
- **冷→热转化** → 跨会话看 `isColdUser` 由 true→false 的比例（made≥1 或 fav≥2 即转热）。

---

## 4. 怎么「使用」（变成可行动决策）

把第 3 节的极值翻译成动作。**指标 → 含义 → 决策建议**：

| 现象 | 含义 | 建议动作 |
|---|---|---|
| 某酒 `impression` 高但 `detailView` 低 | 首屏卡、标题/Hero 不够勾人 | 改该酒 Quick Facts / 摘要文案 |
| 某酒 `swapAway` 率高 | 推荐契合差（推了不想要） | 复查其 `moodTags`；mood 候选集降权 |
| 某心情下 `impression` 稀疏 | 该心情供给不足 | 补该心情的酒（扩目录时优先） |
| `makeComplete / makeStart` 低 | 配方门槛高 / 步骤不清 | 简化 prep-sheet、核对步骤 |
| `favorite` 事件集中在少数酒 | 长尾酒曝光不足（收藏排名源自 `favorite_add`/`favorite_remove` 事件，非 stats） | 调推荐候选多样性 |
| `filter_apply` 某维度 0 使用 | 该筛选维度无用 | 评估下线或前置 |
| 冷→热转化低 | 产品没"越用越懂你" | 检查 mood 推荐 + 行为反哺（ADR-010 封顶 +12）是否生效（行为反哺属预期内，受活跃度地板约束） |

**闭环动作**：导出 → 梳理 → 得到上述结论 → 改 `data/catalog.v1.json`（moodTags / 摘要 / 步骤）或文案 → 跑 `validate-catalog` + `sync:catalog` → 重新发版。这就是没有后端也能做的"数据驱动迭代"。

---

## 5. Conrad 的周期性实操流程

1. 真机：在「酒柜」页**长按标题**触发导出 → JSON 复制到剪贴板并屏显。
2. 把 JSON 存到本地 `exports/behavior-YYYYMMDD.json`（按日期归档，弥补 FIFO 300 截断）。
3. 跑 `python3 scripts/analyze-behavior.py exports/behavior-YYYYMMDD.json` → 得到指标报告。
4. 按第 4 节表对照，列出 2–3 条可行动结论。
5. 如需改目录/文案，走目录编辑流程（validate → sync → 测试）。

> 频率建议：因去重仅覆盖 2 类 + 冷启动重置 + FIFO 300 截断，**长周期指标会失真**，建议每积累一段时间（如每周/每版本）导出一次，而非等攒满再导。

---

## 6. 与 `analyze-behavior.py` 的关系

- 脚本 = 把第 2/3 节的标准分组与排序**自动化**（读 JSON，输出指标表 + md 报告）。
- 本文档 = 当你想**钻取某个异常**、理解"为什么这个指标高/低"时的**人读方法论**。
- 两者互补：脚本出数，本文档解释数、并给出决策翻译。

---

## 7. 局限与注意事项（务必心里有数）

- **单用户视角**：零后端，JSON 只含你本人设备的数据，**不能代表全体用户**。结论用于"自检产品逻辑"，不能当"用户调研"。
- **去重有限**：仅 `impression`/`detail_view` 去重；`swap`/`favorite` 等不去重（计数重复可接受）。
- **冷启动重置 + FIFO 300**：每次重开小程序去重态清空；事件超 300 旧数据被挤掉 → 长周期累计会低估，靠高频导出缓解。
- **行为反哺已接入（ADR-010, 2026-07-31）**：端侧埋点（调成/查看，封顶 +12 属性级加成）已反哺打分；**全量 Phase D（偏好画像 / Ranking）仍 🚫 未批准**。本指南的"swap-away 降权"等动作目前仍只能**手动**落到目录编辑，不能自动进算法（行为分仅作 capped 加成，不自动调权）。

---

## 8. 决策记录（本指南依据）

- 导出格式 = **JSON**（Conrad 2026-07-21 指定，不做 CSV）。
- 埋点「完成」定义 = 本地采集 + JSON 导出（看板不做，方法论文档即替代）。
- 导出触发 = 酒柜页隐藏长按（见 analytics-lifecycle.md §2.1，Conrad 采纳推荐）。
