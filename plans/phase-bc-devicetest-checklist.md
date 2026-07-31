# Phase B / C 真机验收清单（Device Test Checklist）

> 范围：Phase B（埋点 / 制作语义 / Cold-Warm 自适应 / 行为账本持久化）+ Phase C（B4 原地推荐 / B5 换一杯 / B9 推荐上下文 / 跨页同步 / Hero B+ Quick Preference Sheet）。
> 状态：所有项目前均为 **⏳ 待真机**。自动化已覆盖的纯逻辑见末节「DevTools 冒烟已校验」。
> 运行方式：微信开发者工具 → 预览/真机调试 → 在真机（iOS + Android 各至少一台）逐项操作，对照「预期结果」勾选。
> 红线提醒：常规页不出现「AI/智能/算法」文案；推荐为可解释行为式（无排序公式、无偏好画像、无 LLM）。
> 锚点说明：代码锚点引用 `.ts` 源文件行号（与 DevTools 运行的 `.js` 行号可能偏移，以函数/逻辑为准）。

---

## 一、埋点事件（Instrumentation）

| 编号 | 验收项 | 真机操作 | 预期结果 | 代码锚点 | 状态 |
|---|---|---|---|---|---|
| AC-B1 | detail_view 去重 | 进入同一杯 detail 页两次（同次进入） | 该酒 `detailViewCount` 计 1（navigationEntryId 去重） | detail.ts:75 | ⏳ |
| AC-B2 | make_start / make_complete | detail 页「开始制作」→ 完成 | 两事件写入；`makeCompleteCount` +1；correlationId 一致 | detail.ts:160 / 176 | ⏳ |
| AC-B3 | preparation_open | 打开制作步骤卡 | `preparation_open` 事件写入 | detail.ts:143 | ⏳ |
| AC-B4 | recommendation_impression（首杯） | 进入 discover 页 | 首杯 impression 写入（presentationId 去重） | discover.ts:109 | ⏳ |
| AC-B5 | mood_select + 候选 impression | 选 Mood / QuickPref 确认 | `mood_select` + 新候选 `recommendation_impression` | discover.ts:169 / 242 | ⏳ |
| AC-B6 | recommendation_swap | discover 点「换一杯」(onSwap) | `recommendation_swap` + 新 `recommendation_impression` | discover.ts:287 | ⏳ |
| AC-B7 | favorite_add / remove | 任意页收藏/取消收藏 | 事件写入事件日志（注意：不进 stats，收藏以 favoritesStore 为唯一事实源） | discover.ts:300 / detail.ts:135 / favorites.ts:51 | ⏳ |
| AC-B8 | 行为账本持久化 | 操作后退小程序，重进 | `behaviorStore`(wx.Storage) 仍在；事件日志 ≤300 | behavior.js:108 / 219 | ⏳ |
| AC-B9 | 去重窗口 | 30s 内同 presentationId 重复曝光 | 不重复计 impression | behavior.js:41 | ⏳ |
| AC-B10 | filter_apply | 筛选页(more-conditions)应用筛选条件 | `filter_apply` 事件写入（sel 含 scene/acidPref/bitterPref/bodyPref/base） | more-conditions.ts:126 | ⏳ |

---

## 二、Cold / Warm 自适应（Hero 文案）

| 编号 | 验收项 | 真机操作 | 预期结果 | 代码锚点 | 状态 |
|---|---|---|---|---|---|
| AC-CW1 | 冷用户文案 | 全新用户（无收藏 / 无调成）进 discover | heroPh =「不知道喝什么？我问你两个问题。」`isColdUser()=true` | discover.ts:99 / behavior.ts:271 | ⏳ |
| AC-CW2 | 温用户文案 | 收藏≥2 或 调成≥1 杯后进 discover | heroPh =「按你近期的口味，挑一杯。」`isColdUser()=false` | discover.ts:99 / behavior.ts:271 | ⏳ |

---

## 三、跨页流程（Phase C）

| 编号 | 验收项 | 真机操作 | 预期结果 | 代码锚点 | 状态 |
|---|---|---|---|---|---|
| AC-C1 (B4) | Mood 原地推荐 | discover 选 Mood | 原地刷新推荐，不跳 Filter；该 Mood 高亮保留 | discover.ts:181 / 191 | ⏳ |
| AC-C2 (B5) | detail → discover 换一杯 | detail 触发「换一杯」(setPendingReroll) → 回 discover | discover.onShow 自动 reroll 出下一杯，且保留 context.mood | detail.ts:214 / discover.ts:121 / 254 | ⏳ |
| AC-C3 (B9) | 推荐上下文恢复 | discover 离开再返回（context 有 mood） | selectedMood 高亮恢复 | discover.ts:125 | ⏳ |
| AC-C4 | 精选集 → 资料库 | discover 点精选集 | 资料库按该 collection 过滤（appliedFilter.collection + switchTab） | discover.ts:276 | ⏳ |
| AC-C5 (Hero B+) | Quick Preference Sheet | 点 Hero → 选 Mood+Feel → 确认 | 组合 mood+feel 生成候选；「跳过」→ reroll | discover.ts:163 / 176 | ⏳ |
| AC-C6 | 收藏态跨页同步 | detail 收藏 → 返回 discover/favorites | 收藏星标实时更新（isFavorite 单一事实源） | discover.ts:128 / storage.ts:36 | ⏳ |

---

## 四、收藏洞察 B6（口味成熟度）

| 编号 | 验收项 | 真机操作 | 预期结果 | 代码锚点 | 状态 |
|---|---|---|---|---|---|
| AC-I1 | 0 收藏 | 无收藏看洞察卡 | 「口味还在路上」 | drinks.ts:94 | ⏳ |
| AC-I2 | 仅收藏无重复调成 | 收藏 1–N 杯但无重复调成 | 显示 emerging/成形，**不**触发 Established | drinks.ts:108 / 91 | ⏳ |
| AC-I3 | 重复调成触发 Established | 同一杯调成≥2 次 且 ≥2 杯带证据 | 「你的口味偏好」归纳 | drinks.ts:91 / 99 | ⏳ |

---

## 五、数据持久化 / 迁移

| 编号 | 验收项 | 真机操作 | 预期结果 | 代码锚点 | 状态 |
|---|---|---|---|---|---|
| AC-P1 | 非法 store 迁移 | 旧版/损坏 behaviorStore 启动 | 自动迁移为 v1 合法 store，不崩 | behavior.js:116 / 127 | ⏳ |
| AC-P2 | 收藏唯一事实源 | 跨页收藏/取消 | 仅 favoritesStore 变更，behavior.stats 不镜像 favorite | behavior.ts:263 / 318 | ⏳ |

---

## 六、DevTools 冒烟已校验（无需真机）

以下纯逻辑已由 `scripts/smoke-behavior.js`（npm run test:behavior）自动覆盖，真机前先跑一遍确认绿：

- impression / detail_view 去重（含 30s 时间窗去重）✅
- Cold/Warm 阈值（isColdUser）✅
- makeCompleteCount 累加 ✅
- context 往返 + pendingReroll 一次性消费 ✅
- 非法 store 迁移为 v1 ✅
- 事件日志 FIFO ≤300（截断校验）✅

---

## 验收签字

- DevTools 冒烟（test:behavior）：□ 全绿
- iOS 真机：□ 全过
- Android 真机：□ 全过
- 备注 / 发现的问题：________________________
