# 数据链路完整度复核 · 调酒灵感小程序

> 复核日期：2026-07-22
> 目的：逐段核对"从导入酒单标准格式 → 应用买点 → 买点格式 → 买点导出 → 买点分析 → 根据买点的推荐策略 → 推荐算法 → 算法审核报告"每一环是否真正开发完整。
> 方法：直接读源码 + 实跑验证，不依赖记忆。状态标记：✅ 已实装 · ⚠️ 存在偏差/需澄清 · ❌ 缺口（未实现）。

---

## 总览表

| # | 链路环节 | 状态 | 核心证据 |
|---|---------|------|---------|
| 1 | 导入酒单标准格式 | ✅ 已实装 | `data/catalog.v1.json` + `data/drinks.schema.v1.json` + `scripts/sync-catalog.js` |
| 2 | 应用里的买点 | ✅ 已实装（派生） | `Drink.recipe[]`（`drinks.ts:32`）→ 适配层 `adaptDrink` 映射为「名+量」 |
| 3 | 买点格式 | ✅ 已实装 | `export-cocktail.ts` `CocktailExport.shoppingList` |
| 4 | 买点导出 | ✅ 已实装 | `buildCocktailExportText`「【要买的】（买点）」+ 详情页 `onExport`→导出页 |
| 5 | 买点分析 | ✅ **已补齐（2026-07-22）** | `utils/buying-analysis.ts` `aggregateShoppingList` + `pages/shopping/shopping` 购物清单页 |
| 6 | 根据买点的推荐策略 | ✅ **已补齐（2026-07-22）** | `recommend.ts` 新增 `haveIngredients` 信号（权重 10，"你已有 X 种配料"）；discover 加"按我的酒柜推荐"开关 |
| 7 | 推荐算法撰写 | ✅ 已实装（已验证） | `recommend.ts` + `recommend.js`，discover 已接线；冷启动偏差已修 |
| 8 | 推荐算法审核报告 | ✅ 已补出 | 见 `plans/recommend-algorithm-review.md` |

---

## 1. 导入酒单标准格式 ✅

**实现方式**：单一事实源 `data/catalog.v1.json`（手写，50 杯，全部 `reviewStatus: approved`）。每杯含 8 个分区：`identity / classification / recipe / sensoryProfile / recommendationFeatures / presentation / content / provenance`。

- 契约：`data/drinks.schema.v1.json`（JSON Schema draft-07，13 项校验规则：重复 id、ingredientId 引用、primaryBaseSpirit∈baseSpirits、approved 三段 confidence、collectionIds 枚举、additionalProperties:false 等）。
- 单向同步：`scripts/sync-catalog.js` → 校验通过后写出 `miniprogram/data/catalog.js`（`.js` 模块包装，规避微信 `require('.json')` 失败）；非 approved 杯数>0 即中止，绝不把坏数据同步进包（行 56-60）。
- 运行时加载链：`catalog.js` → `catalog-adapter.ts` `adaptDrink`（canonical→Legacy `Drink`）→ `canonicalGuard` + `legacyGuard` 双校验 → 失败回退 8 杯 Legacy 快照（`drinks.ts:43` `buildDrinks(FALLBACK_DRINKS)`）。
- 改数据只改 `data/` 原文件，跑 `npm run sync:catalog`，不直接改包内副本。

**结论**：完整且有护栏，是整条链路最扎实的一环。

---

## 2. 应用里的买点 ✅（派生）

**实现方式**：数据模型里没有名为"买点"的独立字段——**买点 = 配方配料 `recipe[]`**，即"要买来做的东西"。

- `Drink.recipe: { name, amount }[]`（`drinks.ts:32`）。
- 适配层把 canonical `recipe.ingredients[]`（canonical ID + 结构化 amount）映射为中文名+用量文本（`catalog-adapter.ts:180-183`，`amountText` 处理 0.5 piece→"半个"、dash/to_top_up 等）。
- 配料中文名优先取自同步副本 `ingredient-catalog.js`，缺失回退内嵌 `INGREDIENT_NAMES` 表。

**结论**：买点在应用数据里是真实存在的（作为 recipe），但不是独立实体字段。

---

## 3. 买点格式 ✅

**实现方式**：`utils/export-cocktail.ts` 定义导出结构 `CocktailExport`：

```
shoppingList: string[]   // 买点：配方名 + 用量，如 "威士忌 45 ml"
```

同时提供两种形态：`buildCocktailExport(d)`（结构化对象，便于未来对接分享卡/服务端）与 `buildCocktailExportText(d)`（人类可读纯文本）。

**结论**：买点格式已设计，结构清晰。

---

## 4. 买点导出 ✅

**实现方式**：
- `buildCocktailExportText` 输出「【要买的】（买点）」段落，逐行列出 `shoppingList`（`export-cocktail.ts:65-67`）。
- 入口：详情页 `detail.ts` `onExport` → 生成文本写入 Storage `exportBuffer` → `wx.navigateTo('/pages/export/export')`；`detail.wxml` 已加"导出卖点 / 买点"按钮；`export.ts` 改为标题感知（既显示行为导出也可显示酒卡导出）。
- 验证：实跑 whiskey-sour 产出完整可读卡（卖点 + 要买的 + 做法 + 风味）。

**结论**：导出链路打通，用户可在详情页一键导出可复制的买点卡。

---

## 5. 买点分析 ✅ 已补齐（2026-07-22）

**实现方式**：新增 `utils/buying-analysis.ts`（源码）+ `.js`（运行时双胞胎，已 `node --check`）。
- `aggregateShoppingList(drinkIds)`：遍历一组酒款配方，按配料名**去重合并**，记录每杯用量与出现杯数，按使用频率排序 → 输出 `{ drinksCount, ingredientsCount, items[], exportedAt }`。
- `collectHaveIngredients(drinkIds)`：从酒款配方收集"用户已拥有的配料名"，供推荐信号复用（见第 6 点）。
- `buildShoppingListText(result)`：人类可读纯文本（复制到微信/备忘录）。
- **UI 落地**：`pages/shopping/shopping`（新建 5 文件，已注册进 `app.json`）。酒柜页 `favorites.wxml` 加"生成采购清单"按钮 → 跳购物页，按"X 杯用到"展示合并清单 + 一键复制。
- 验证：实跑 `aggregateShoppingList(['whiskey-sour','negroni'])` → 2 杯、8 种配料、Top3 正确排序、文本含 🛒 标题与"杯用到"标注。

**与既有分析的关系**：`analyze-behavior.py` 是"行为事件分析"（收藏/调成/换走），`buying-analysis` 是"买点（配料）分析"——两者互补，互不替代。

---

## 6. 根据买点的推荐策略 ✅ 已补齐（2026-07-22）

**实现方式**：在 `recommend.ts` 新增 `haveIngredients` 信号（权重 10），并在 `discover.ts` 提供显式开关"按我的酒柜推荐"：
- 信号逻辑：遍历酒款 `recipe` 配料名，与用户已拥有的配料（`collectHaveIngredients(getFavorites())`）求交集；重叠数 >0 即加分，命中理由为"你已集齐配料，现在就能调"或"你已有 X 种配料，调起来更顺手"。**仅在命中时加分，绝不惩罚未命中**。
- 开关：discover 页 `cabinetMode`；有收藏时才显示开关；开启后 `rebuildBand` 把 `haveIngredients` 注入偏好，分数/理由实时刷新；reroll/swap 在该带内轮转。
- 验证：whiskey-sour 因收藏配料命中得 **score=100**，理由含"你已集齐配料"；无关酒（bloody-mary，无重叠）score=0。

**Phase D 红线合规说明**：此处用的是**用户显式收藏**派生的"已拥有配料"，属显式输入（与 mood 选择同类），**非**隐藏的行为画像持久化反哺。信号在每次请求时即时计算，不写回任何偏好档案（preference profile），因此不触发 Phase D（行为→推荐反哺）封禁。若未来要做"基于隐式行为（浏览/停留/换走）的个性化重排"，仍属 Phase D 范畴、仍需解禁。（2026-07-31 更新：ADR-010 已将窄口径端侧行为反哺【调成/查看→属性级偏好，封顶 +12 加成】接入打分；本段描述的是买点信号【显式收藏】的合规边界，仍成立；全量 Phase D 个性化重排仍属未来决策。）

---

## 7. 推荐算法撰写 ✅（已验证）

**实现方式**：`utils/recommend.ts`（源码）+ `utils/recommend.js`（运行时双胞胎，已 `node --check`）。
- `scoreDrink`：单杯多信号加权 → 归一化 0–100（`earned/maxW*100`）。
- `rankDrinks`：全量排序；`topBand`：取高分带（阈值=max(40, top*0.7)）；`buildExplorationBand`：带内随机旋转起点，保证"第一杯"也是高分组且每次不同。
- 动态理由：命中信号优先，不足 3 条用酒款自带 `reasons` 补足。
- 接线：`discover.ts` 用 `buildExplorationBand` 替换了原随机洗牌壳（`// 非排序 / 非推荐算法`），首屏/reroll/swap 均在高分带内轮转；推荐卡展示 score + reasons；并集成 `cabinetMode` 买点信号。

**实跑证据**（50 杯）：
- 心情=放松：命中酒 aviation score=100，非命中 bloody-mary score=0 → 区分度正常。
- 热闹+浓烈：top3 全部 score=100，理由正确合成。
- 偏酸：aviation/daiquiri 命中 acid，score=100。
- easyOnly：bloody-mary 命中，score=100。
- 买点信号：whiskey-sour 因收藏配料命中 score=100（理由含"你已集齐配料"），bloody-mary 无重叠 score=0。

**已知限制（已修复）**：冷启动（无偏好）时原 `topBand` 退化为"按 id 顺序取前 8 杯 + 随机旋转"，存在 **id 顺序偏差**。**2026-07-22 已修复**：新增 `coldStartBand`——跨基酒轮转 + 按天旋转起点，冷启动首屏跨基酒均匀探索，且每天稳定不雷同。验证：冷启动带前 8 杯连续同基酒=0，30 次随机旋转出 8 种不同首杯，且 ≠ id 顺序前 8 杯。

---

## 8. 推荐算法审核报告 ✅

已补出 `plans/recommend-algorithm-review.md`，含信号权重、打分公式、理由合成、探索带逻辑（含 coldStartBand）、买点信号、红线合规、可复现验证、已知限制、集成点。2026-07-22 已同步更新冷启动修复与买点信号。

---

## 结论

- **完整且验证过（8/8）**：1（标准格式）、2（买点存在）、3（买点格式）、4（买点导出）、5（买点分析，本次补齐）、6（根据买点的推荐，本次补齐）、7（推荐算法）、8（算法审核报告）。
- **本次补齐三项**：5 买点分析（购物清单页）、6 根据买点的推荐（haveIngredients 信号 + 酒柜开关）、7 冷启动 id 顺序偏差。
- **合规**：买点信号是显式收藏派生，不触碰 Phase D 红线。
- 全链路可进入提审（P5），唯一阻塞仍为 MP 后台提交（用户账户动作）。
