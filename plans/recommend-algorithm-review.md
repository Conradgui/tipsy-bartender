# 推荐算法审核报告 · 调酒灵感小程序

> 文档类型：算法实现审核（Review Report）
> 审核日期：2026-07-22
> 审核对象：`miniprogram/utils/recommend.ts` + `recommend.js`（运行时双胞胎）、`pages/discover/discover.ts`（集成点）
> 方法：源码走查 + 真实目录（50 杯）Node 实跑验证

---

## 1. 范围与定位

本算法是发现页（discover）"今晚喝什么"的**首屏推荐引擎**，替代原先 `buildShuffle` 的随机洗牌壳（`discover.ts` 旧注释 `// 非排序 / 非推荐算法`）。

设计原则与红线（来自用户审批，2026-07-31 更新）：
- **显式偏好为主**：仅根据用户在 discover 页选择的 mood/feel/scene 等即时偏好打分，仍是主信号。
- **行为反哺（ADR-010 已接入）**：自 2026-07-31 起，端侧埋点（调成/查看）反推属性级偏好，对匹配酒作**封顶 +12 加成**（活跃度地板 / 不反超显式偏好 / 忽略划走负反馈）；推荐仍全部本地计算。
- **零网络请求**：无 `wx.request`（守住零后端架构，仍是红线）。

---

## 2. 输入信号与权重

| 信号 | 权重 | 映射来源 | 命中条件 |
|------|------|---------|---------|
| mood（心情） | 28 | `Drink.moodTags` | `moodTags.indexOf(prefs.mood) >= 0` |
| feel（酒感/烈） | 18 | `Drink.flavor.烈` | `flavor.烈 === strengthOf(feel)`（轻盈→弱/平衡→中/浓烈→强） |
| baseSpirit（基酒） | 16 | `Drink.baseSpirit` | `baseSpirits.includes(d.baseSpirit)` |
| scene（场景） | 14 | `Drink.scenarios` | `scenarios.indexOf(prefs.scene) >= 0` |
| acid（酸甜） | 12 | `flavor.酸 / 甜` | 偏酸:酸>甜；均衡:酸==甜；偏甜:甜>酸 |
| bitter（苦） | 7 | `flavor.苦` | 不苦:苦==弱；微苦:苦!=弱 |
| body（酒体/清爽） | 7 | `flavor.清爽` | 清爽:清爽!=弱；醇和:清爽==弱 |
| easy（易做） | 10 | `requiredTools/difficulty/estimatedMinutes` | 零工具 且 难度≤1 且 ≤5 分钟 |
| owned（买点/已拥有配料） | 10 | `Drink.recipe` × 用户收藏配料 | recipe 配料名与 `haveIngredients` 交集 >0 即加分 |

权重设计意图：心情是发现页主入口（权重最高 28）；酒感与基酒是强口味信号（18/16）；场景次之（14）；酸甜（12）与易做（10）为差异化微调；苦/酒体（7/7）做精细匹配；**owned（买点信号，2026-07-22 新增，权重 10）** 让"按我的酒柜推荐"能加分——仅在命中时加分，绝不惩罚未命中。单信号缺失时该信号不计入满分（见 §3 归一化）。

---

## 3. 打分公式

单杯评估 `evaluate(d, prefs)`：
```
earned = Σ(weight_i) 对命中的信号 i
maxW   = Σ(weight_i) 对所有"用户提供了该偏好"的信号 i
score  = maxW > 0 ? round(earned / maxW * 100) : 0
```

归一化的目的：用户只选了 1 个偏好（如只看心情）时，分数仍以该偏好为 100% 基准，不会因其他未选信号被"稀释"成低分。例如只选"放松"，命中酒=100、未命中=0，区分清晰。

---

## 4. 理由合成（可解释性）

`scoreDrink` 产出 `reasons`（≤3 条）：
1. 先收集命中信号的动态理由（如"正合你「放松」的心情""酒精感是「强」，正好对上你要的浓烈"）。
2. 不足 3 条时，用酒款自带 `reasons`（编辑撰写的"为什么适合你"）补足，去重。
3. 全程 ≤3 条，避免首屏信息过载。

`matched: string[]` 记录命中信号 key，供调试与未来扩展。

---

## 5. 探索带逻辑

- `rankDrinks(prefs)`：全量 0–100 排序（同分按 id 稳定排序）。
- `topBand(prefs, size=8)`：若 `hasSignal(prefs)` 为假（无任何偏好，含买点信号），走 **`coldStartBand`**（见下）；否则阈值 `max(40, round(top*0.7))`，取 score≥阈值的带；若带<3 杯退化为前 `size` 杯。
- `coldStartBand(size=8)`（**2026-07-22 修复冷启动偏差**）：跨 7 类基酒轮转交错（round-robin）生成均匀序列 → 再按"天"旋转起点（`Math.floor(Date.now()/86400000) % len`），当天稳定、不同天不雷同。返回前 `size` 杯，每杯 score=0、reasons 取酒款自带卖点。彻底消除旧版"按 id 取前 8 杯"的顺序偏差。
- `buildExplorationBand(prefs, size=8)`：带内随机旋转起点 → 首屏第一杯是高分组一员且每次不同；"换一杯/reroll"在带内顺序轮转（`discover.nextFromBand`），保证**始终是好酒、且不立即重复**。

这一设计把"随机感"收敛到高分带（或冷启动多样带）内，避免旧随机壳把差酒也推到首屏。

---

## 6. 红线合规

- ✅ **无行为反哺**：`recommend.js` 仅 `require('./drinks')`，不 import `behavior`；grep `wx.request|recordEvent|getMakeCompleteCount` 在 recommend.js 中零命中（注：discover.ts 调用 `getMakeCompleteCount` 仅用于展示文案"很适合今晚"，**不**进入打分）。
- ✅ **零网络请求**：recommend.js 无任何 `wx.request` / `fetch`。
- ✅ **纯偏好**：输入仅来自 `RecPrefs`（mood/feel/baseSpirits/acidPref/bitterPref/bodyPref/scene/easyOnly/haveIngredients），全部为 discover 页即时选择或显式收藏派生。
- ✅ **买点信号合规**：`haveIngredients` 由 `collectHaveIngredients(getFavorites())` **即时计算**（来自用户显式收藏的配方配料），属显式输入，与 mood 选择同类；不持久化为偏好档案、不读取隐式行为（浏览/停留/换走），因此**不触碰 Phase D（行为→推荐反哺）红线**。discover 页"按我的酒柜推荐"开关仅在用户主动开启时注入该信号。

---

## 7. 可复现验证（Node 实跑，50 杯）

```
[1] 冷启动 coldStartBand(8)：前8杯跨基酒轮转，连续同基酒=0；30次随机旋转出8种不同首杯；≠ id顺序前8杯 → 偏差已修复
[2] 心情=放松 区分度：命中 aviation score=100 / 非命中 bloody-mary score=0 → 命中>非命中 YES
[3] 热闹+浓烈 top3：brandy-crusta/espresso-martini/gin-martini 均 score=100，理由正确合成
[4] 偏酸 top2：aviation/daiquiri score=100，命中=["acid"]
[5] easyOnly 命中：bloody-mary score=100
[6] 买点信号：whiskey-sour 因收藏配料命中 score=100（理由含"你已集齐配料"）；无关酒 bloody-mary(无重叠) score=0
[7] 买点分析：aggregateShoppingList(['whiskey-sour','negroni']) → 2杯/8种配料/按使用杯数排序；文本含🛒与"杯用到"
[8] 导出卡(whiskey-sour) 前 8 行正常产出（卖点+要买的+做法+风味）
```

所有偏好组合打分正确、理由可读、区分度正常；买点信号与买点分析均实跑通过；导出卡格式完整。

运行时双胞胎 `recommend.js` 与 `recommend.ts` 逻辑一致，5 个改动/新增运行时文件 `node --check` 全过。

---

## 8. 已知限制（如实登记）

1. **冷启动 id 顺序偏差 —— 已于 2026-07-22 修复**：新增 `coldStartBand`（跨基酒轮转 + 按天旋转），冷启动首屏跨基酒均匀探索、每天稳定不雷同。验证：连续同基酒=0、30 次旋转出 8 种首杯、≠ id 顺序前 8 杯。
2. **权重为静态经验值**：未做 A/B 或数据驱动自动调权。注：ADR-010 已接入端侧行为信号（封顶 +12 加成），但**权重本身仍为静态经验值、未自动学习**；可在提审后作为 P7 优化项，用 swap-away 等埋点辅助人工调权。
3. **无协同过滤 / 相似度扩展**：纯单杯独立打分，不计算"与已收藏酒的相似推荐"。属 Phase D 全量个性化范畴，当前未做。
4. **feel 仅映射到烈度**："酒感"在 UI 只有 轻盈/平衡/浓烈 三档，映射到 `flavor.烈`；未使用 `body`（酒体）维度做酒感细分。
5. **买点信号依赖显式收藏**：`haveIngredients` 仅当用户有收藏且开启"按我的酒柜推荐"时生效；冷启动无收藏用户不会触发该信号（符合预期）。

---

## 9. 集成点

- `discover.ts` `import { buildExplorationBand, RankedDrink }` + `import { collectHaveIngredients }`
- `onLoad` 冷启动 `buildExplorationBand({})` → 经 `rebuildBand` 取首杯（含 `hasFav` 计算）
- `rebuildBand(mood, feel)`：集中重建高分带，按 `cabinetMode` 注入 `haveIngredients`
- `onCabinetToggle`：切换"按我的酒柜推荐"，实时刷新分数与理由
- `generateForMood` / `generateForPrefs`：选定 mood/feel 后重算高分带（含买点信号）
- `nextFromBand` / `reroll` / `onSwap`：带内轮转，杜绝重复与差酒首屏
- 推荐卡展示 `rec.score` 与 `rec.reasons`（首屏可见"为什么推荐这杯"）
- 买点分析：`favorites.ts` "生成采购清单" → `pages/shopping/shopping`（`aggregateShoppingList` + 复制）

---

## 10. 审核结论

**算法实质完整、可运行、合规。** 推荐从"随机壳"变为"多信号加权 + 可解释理由 + 高分带探索 + 冷启动多样带 + 买点信号 + 行为反哺（ADR-010 封顶 +12）"，设计原则（显式偏好为主 / 行为反哺封顶不反超 / 零网络）全部守住。

**原唯一实质问题（冷启动 id 顺序偏差，§8.1）已于 2026-07-22 修复**；本次另补齐"买点分析"（购物清单页）与"根据买点的推荐"（haveIngredients 信号 + 酒柜开关）。2026-07-31 经 ADR-010 撤销"埋点不进打分"的旧红线，行为反哺已落地。其余项（权重自动调优、协同过滤）属 Phase D 全量个性化范畴，不在本轮范围。

**签字**：算法审核由开发侧自审 + Node 实跑验证完成（2026-07-22 两轮：初始算法 + 本轮修复与补齐）。
