# 推荐卡片去重与实时优化（埋点联动）设计说明

> 目标：修复「换一杯」循环重复展示固定卡片的问题，恢复并强化端侧行为埋点 → 推荐实时反哺链路，并把关系图谱提升为「主流程组合层」。
> 状态：✅ 已实现并通过 `scripts/verify-recommend-dedup.js` 实跑验证（8 组全过，含图谱主流程生效）。
> 日期：2026-08-28

---

## 一、问题根因

原 `components/tab-discover` 用 `recBand`（固定 8 张）＋ `nextFromBand()` 在带内**取模轮转**：

```
ptr = (recBandPtr + 1) % band.length   // band 恒为 8 张 → 每 8 杯必回到开头
```

→ 用户连续「换一杯」只能在这 8 张里循环，永不进入目录其他酒，表现为「循环重复展示固定卡片」。

---

## 二、改造后的数据模型

### 1. 卡片数据源（单一事实源）
- **目录**：`utils/drinks.ts` 的 `DRINKS`（50 款），经 `utils/recommend.ts` 的 `scoreDrink` 打分（0–100，归一化）。
- **推荐带生成**：`buildExplorationBand(prefs, size, useBehavior, globalModel, excludeIds, anchorId)` —— 综合「显式偏好打分 + 行为反哺(埋点学习) + 防信息茧房探索 + 冷启动多样带 + 买点信号 + **关系图谱组合层(anchorId)**」。
- **分数来源**：心情(28)/酒感(18)/基酒(16)/场景(14)/酸甜(12)/易做(10)/苦(7)/酒体(7)，行为封顶加成 ≤12。

### 2. 去重策略（会话级，非固定 8 张）
组件维护 `sessionSeen: string[]`（本次 tab 会话已展示过的 drinkId 集合），作为 `excludeIds` 传入引擎：

| 层级 | 位置 | 机制 |
|---|---|---|
| 候选池 | `rankDrinks` / `coldStartBand` | `EX = new Set(excludeIds)`，`pool = DRINKS.filter(d => !EX.has(d.id))` —— 已展示酒直接排除出候选池 |
| 探索带 | `buildExplorationBand` | 传入 `excludeIds`，且「注入未探索基酒 / 酒柜跨界候选」时也排除 `EX` |
| 带内 | `buildExplorationBand` 末尾 | `seen` 集合二次去重，防注入重复 |
| 会话队列 | `fillQueue` / `presentNext` | 每次 `presentNext` 把当前杯 `concat` 进 `sessionSeen`；`fillQueue` 用 `sessionSeen` 调 `buildExplorationBand` |
| 回绕 | `fillQueue` | 当 `sessionSeen` 覆盖全目录导致 band 为空 → **重置 `sessionSeen=[]` 重新洗牌**，开启新一轮（非原 8 张死循环） |

**结果**：单轮最多展示 50 杯全唯一，无即时重复；整目录耗尽才回绕。

### 3. 实时优化触发条件（每次补队列都重算）
`fillQueue()` 每次调用 `buildExplorationBand(prefs, REFILL=8, useBehavior=true, undefined, sessionSeen)`：
- `useBehavior=true` → 内部实时调用 `learnFromBehavior()` 读取**最新**埋点；
- 触发「重算」的时机：
  - 首屏 `initData` → `rebuildBand`
  - 心情/酒感确认 `onQpConfirm`、跳过 `onQpSkip`、选心情 `onPickMood`、酒柜切换 `onCabinetToggle` → `rebuildBand`（重置会话）
  - 「换一杯」`onSwap` → `flushDwell()` 结算上杯停留 → `presentNext()` 弹出新杯（带内已排除已展示）
  - `reroll`（外部页返回触发）→ `flushDwell()` + `presentNext()`
  - 离页 / 切走 → `pageLifetimes.show` / `observers.active` 路径中的 `flushDwell()` 上报停留

---

## 三、行为埋点 → 推荐联动链路

### 埋点事件（`utils/behavior.ts`）
| 事件 | 触发点 | 计入 DrinkStat 字段 |
|---|---|---|
| `recommendation_impression` | 每弹出新卡 `presentNext` | `impressionCount`、`lastViewedAt` |
| `recommendation_swap` | 「换一杯」`onSwap` | `swapAwayCount` |
| `recommendation_dwell` | 换一杯/离页 `flushDwell` | `dwellMsTotal`、`dwellCount` |
| `detail_view` | 详情页 `onShow` | `detailViewCount`、`lastViewedAt` |
| `detail_dwell` | 详情页 `onHide` | `dwellMsTotal`、`dwellCount` |
| `make_complete` | 调成完成 | `makeCompleteCount`、`lastMadeAt` |

### 停留（dwell）采集
- 推荐卡：`presentNext` 记 `dwellStartTs`；`flushDwell` 计算 `Date.now()-dwellStartTs` → `recordDwell(id, dur, 'recommendation')`。
- 详情页：`onShow` 记 `detailShownAt`；`onHide` 计算时长 → `recordDwell(id, dur, 'detail')`。
- 单次封顶 10 分钟（`Math.min(ms, 10*60*1000)`），防后台挂机虚高。

### 学习（埋点 → 属性级偏好）
`learnFromBehavior()` 遍历全部互动酒，按互动量 × 时间衰减加权：
```
count = makeCompleteCount*2 + detailViewCount + dwellUnits(停留每~10s计1单位, 封顶10)
w = count * recencyFactor(lastMadeAt, lastViewedAt)   // 半衰期21天, 地板0.3
```
聚合成 `baseSpiritAffinity / moodAffinity / sceneAffinity`（归一化到 0..1，阈值 0.15 过滤 1 次误触）。

**护栏**：
- 活跃度地板 `AGG_FLOOR=5`：累计加权互动 < 5 不激活（防误点放大）。
- 封顶不反超：`scoreDrink` 中行为分仅作 `min(12, learnedHits*4)` 加成，不与显式偏好竞争。
- 防信息茧房：`buildExplorationBand` 在偏好明显且带内全为已探索基酒时，注入 1 杯未探索基酒。

### 评分落地（`scoreDrink`）
```
若 learned.active 且 drink 命中某亲和度维度 → learnedHits++
behaviorBonus = min(BEHAVIOR_WEIGHT=12, learnedHits*4)
finalScore = min(100, score + behaviorBonus)
```
→ 实测：金酒标的（mood=开心 原分 0）注入行为后 → 12；显式偏好=朗姆酒时推荐带金酒数 1→8（行为改变实际输出）。

### 关系图谱组合层（主流程，非酒柜专属）

**架构定位（回答「公式为主 → 图谱组合」）**：第一层 `scoreDrink` 算出「倾向分」（显式偏好公式 + 埋点反推属性偏好）为主干；第二层关系图谱（`utils/flavor-graph.ts`）**只做组合**，绝不做新的打分来源、绝不推翻分数优先级：

| 手段 | 机制 | 优先级 |
|---|---|---|
| ① tie-break 重排 | `rankWithGraph`：同分(近分)的酒按「图谱邻接度」降序，邻接度相对 **anchors**（当前卡 / 收藏 / 已互动）计算 | 分数不同 → 分数说了算；分数相同 → 图谱定次序 |
| ② 锚点相关卡注入 | `anchorId`（当前正在展示的卡片）存在时，注入其**跨界(mirror)/同族(family)**邻居 1–2 张进下一轮，让「下一杯」与正在看的酒相关 | 插在带首 2 杯之后，挤掉低优先尾卡（不喧宾夺主） |
| ③ 气泡守卫 | 带内单一基酒占比 > 50% 时，再注入 anchors 的 mirror/family 邻居打破茧房 | 仅替换尾卡、保留带首 2 杯 |

**anchors 来源**：`cabinetFavs`(收藏) ∪ behavior 高频互动(调成×2 + 浏览 + 停留) ∪ `anchorId`(当前卡)。
**冷启动无锚点**：无收藏、无互动、无当前卡时 `anchors` 为空 → 图谱自然 no-op，符合「公式为主」。

**关键修复**：原实现把图谱仅接在「酒柜模式」支线（`cabinetFavs.length>=3` 才生效），主发现流完全没用图谱；且注入逻辑 `keep.concat(rest).concat(inject).slice(0,8)` 会在满 8 张时把注入卡切掉，导致注入形同虚设。现改为 `keep.concat(inject).concat(rest).slice(0,size)`（邻居卡插在核心之后、挤掉尾部），并去掉酒柜专属门控 → **主流程每次换一杯都实时结合关系图谱**。

**实测（验证脚本第 8 组）**：以金汤力为锚点，其同族邻居「汤姆柯林斯」/跨界邻居「威士忌高球」进入推荐带比例：无锚点 0.00 → 有锚点 1.00；最高分 2 杯保留率 1.00（图谱不推翻分数倾向）；无有效锚点时图谱为 no-op。

---

## 四、双文件纪律（已同步）
| 模块 | `.ts`（类型/参考） | `.js`（DevTools 运行） |
|---|---|---|
| 推荐引擎 | `utils/recommend.ts` | `utils/recommend.js` |
| 行为埋点 | `utils/behavior.ts` | `utils/behavior.js` |
| 发现页 | `components/tab-discover/index.ts` | `components/tab-discover/index.js` |
| 详情页 | `pages/detail/detail.ts` | `pages/detail/detail.js` |

所有改动均 `.ts`/`.js` 同步；4 个运行文件 `node --check` 通过；逻辑由 `scripts/verify-recommend-dedup.js` 实跑验证。

---

## 五、验证结果（scripts/verify-recommend-dedup.js）
1. ✅ 目录 50 款酒充足
2. ✅ 连续「换一杯」60 次：无即时重复；重复仅在整个目录耗尽后的新一轮回绕出现；单轮 50 杯全唯一
3. ✅ 行为埋点驱动学习激活（affinity 注入、sampleSize≥5）
4. ✅ 偏好变化后标的进入探索带
5. ✅ 行为埋点注入打分且封顶≤12；分数接近时改变实际推荐输出（朗姆酒偏好下金酒 1→8）
6. ✅ 停留单次封顶 10 分钟
7. ✅ 关系图谱组合层（主流程）：传入 `anchorId`(当前卡) 后，其同族/跨界邻居 100% 进入下一轮推荐带（无锚点 0%）；最高分 2 杯始终保留（图谱服从分数优先）；无有效锚点时图谱 no-op
8. ✅ 双文件 `.ts`/`.js` 同步，4 个运行文件 `node --check` 通过

---

## 六、待真机确认（建议）
- 微信开发者工具真机预览：连续「换一杯」观察是否整目录遍历后才回绕；
- 详情页停留数秒后返回，确认 `detail_dwell` 入库并影响后续推荐。

---

## 七、酒柜「分析语」卡与首页推荐卡同源（其二）

> 用户「其二」：首页推荐卡 ↔ 酒柜口味分析语卡应**相互联动、相互对应**；并问是否要接 Deepseek。
> 决策：**公式同源统一**，**不接 Deepseek**——与既定 v2 架构（AI 走腾讯云/微信云开发 `cloud.extend.AI`）冲突，且零后端不允许外部 LLM 调用。两卡对应的正解不是接 LLM，而是统一到同一套口味模型。

### 1. 改造前的问题（两套模型）
| 卡片 | 实现 | 口味数据来源 |
|---|---|---|
| 首页推荐卡 | `buildExplorationBand` → `learnFromBehavior()` | 埋点反推（调成×2+浏览+停留，时间衰减，多属性亲和度向量） |
| 酒柜分析语卡 | `utils/drinks.ts` `buildInsight()` | **仅** `getFavorites()` + `getMakeCompleteCount()`，独立 evidence 模型，不调 `learnFromBehavior` |

→ 看了 10 杯没收藏时，首页已适配口味，酒柜分析语仍显示「口味还在路上」。两套模型对「口味」定义不一致，无法保证对应。

### 2. 改造后（结构性保证对应）
- `buildInsight(input?)` 新增参数 `{ learned?: LearnedPrefs; topDrink?: {id,name} }`：
  - `learned` 激活时（与首页推荐同源的 `learnFromBehavior()` 产出），用语味向量生成分析语：`baseSpiritAffinity` 取 Top2 基酒（如「尤其常喝金酒」）、`flavorLeadFromLearned()` 由 `acidPref`/`bodyPref` 生成风味走向词（与 `evaluate()` 的酸/酒体维度同源）；`topDrink` 取自 `rankDrinks({}, learned)` 榜首，分析语给出「不如就试试「X」——它正合你现在的口味倾向」。
  - `learned` 未激活时：退回收藏证据口径（原逻辑，不夸大结论）。
- **注入点**：`components/tab-favorites`（刷新/取消收藏时）调用 `learnFromBehavior()` 与 `rankDrinks({}, learned)`，把产出传入 `buildInsight({ learned, topDrink })`。

### 3. 防循环依赖（重要）
- `utils/drinks.ts` 用 `import type { LearnedPrefs } from './recommend'`（**仅类型，编译期擦除，不引 runtime**）；
- `learned` 由 `tab-favorites` 组件侧注入（组件本就能 `require('../../utils/recommend')`），**绝不在 `drinks` 里 `require('./recommend')`**——否则与既有 `drinks↔flavor-graph` 循环叠加，踩 CJS 循环依赖坑。

### 4. 验证（scripts/verify-insight-correspondence.js，8 组全过）
- 构造金酒偏好行为（3 杯金酒各调成2+浏览3+停留）→ `learnFromBehavior.active===true`、`baseSpiritAffinity` 金酒最高；
- `rankDrinks` 榜首基酒 === 金酒，且属于 `learned.baseSpiritAffinity`；
- `buildInsight` 文本含「金酒」且与榜首 drink 同名建议一致；
- 无 `learned` 时退回收藏证据口径、不报错。去重验证无回归。

### 5. 已知边界（诚实声明）
- 分析语只反映**学习到的**口味（埋点）为主，不喧宾夺主；用户**显式选择**的 `RecPrefs`（心情/酒感）现已持久化，且分析语会附加一句「你最近常按『X』找酒」做轻量联动（见第八节），口径边界已收敛。

---

## 八、RecPrefs 持久化 + 分析语联动（其二·续）

> 用户：「先持久化 RecPrefs」。目的：让发现页的显式筛选跨会话保留，并让酒柜分析语卡随时反映该筛选，完成「两卡联动」闭环。

### 1. 新增持久化层 `utils/rec-prefs.ts`(+`.js`)
- 存储键 `recPrefs`（`wx.setStorageSync`）。**仅持久化用户显式筛选**：`mood / feel / baseSpirits / acidPref / bitterPref / bodyPref / scene / easyOnly`。
- 派生字段 `haveIngredients` / `cabinetFavs` 由收藏态运行时计算，**不入库**（避免与 `favoritesStore` 双源）。
- API：`loadRecPrefs()` / `getRecPrefs()` / `saveRecPrefs(partial)`（值为 `undefined`/`null` 的键被剔除，用于取消选择）/ `clearRecPrefs()`。
- `rec-prefs.ts` 用 `import type { RecPrefs } from './recommend'`（编译期擦除、不引 runtime），**无** `rec-prefs↔recommend` 运行时循环。

### 2. 发现页接入（tab-discover）
- `initData()` 水合：读出 `loadRecPrefs()` → `setContext({mood,feel})` + 反映 Hero `selectedMood`，使上次选择重启后仍在。
- `onPickMood` / `onQpConfirm` 改选后 `saveRecPrefs({mood, feel})`。
- `prefsNow()` 改为以 `loadRecPrefs()` 为事实源（含未来显式字段），酒柜模式再补 `haveIngredients`/`cabinetFavs`；`buildExplorationBand` 实时消费 → 推荐随持久化筛选走。

### 3. 分析语联动（tab-favorites + drinks.buildInsight）
- `tab-favorites` 刷新/取消收藏时把 `getRecPrefs()` 传入 `buildInsight({ learned, topDrink, recPrefs })`。
- `buildInsight` 新增可选 `recPrefs` 入参 + `filterNote()`：当 `mood`/`feel` 存在时，在 `favCount>0` 的三处返回体尾追加「你最近常按「心情·酒感」找酒，我也会照这个方向多推。」；空状态不追加；**缺省时文案不变**（兼容上一轮验证）。

### 4. 验证（scripts/verify-rec-prefs-persist.js，9 组全过；node --check 通过）
- rec-prefs save/load 落盘与回读；`undefined` 剔除 mood 而保留 feel；clear 清空。
- `buildInsight` 有 `recPrefs` 时附加联动句；缺省时文案与基线一致（回归上一轮 8 组验证，仍全过）；`mood·feel` 组合句正确。
- 回归：`verify-insight-correspondence.js`(8/8)、`verify-recommend-dedup.js`(8 组) 均无破坏。

---

## 九、酒柜口味画像：关系图谱分类打标 + 区间文案库

> 用户：「收藏了 17 种酒却仍显示『形成中』」。期望：把收藏映射到关系图谱分类，统计占比，按区间从**文案库**推出口味画像。
> 详细任务简报见 `plans/taste-profile-bucketing-task.md`（含「实现后修订」章节）。

### 1. 根因
旧 `buildInsight()` 的 §10 门槛依赖「重复调成」，17 杯收藏但从未调成 → 落到 `evidenceScore` 分支，只给「口味轮廓正在成形」这种**无分类、无比例**的泛化文案。关系图谱虽存在，却只被 `suggestFromFavorites` 零散调用，**没成为洞察卡的分类骨架**。

### 2. 实现（新增 2 个模块 + 2 处接入）
- **`utils/taste-profile.ts`(+`.js`)**：`tagDrink` / `tagFavorites` / `aggregate` / `pickProfileCard` + `familyBucketOf` / `flavorBucketOf` + 门槛常量 `MIN_TOTAL=5` / `MIN_TOP_FAMILY_PCT=0.20`。
  - 打标：`family = d.baseSpirit`（不在 `BASE_SPIRITS` 直接抛错，不静默归类）；`flavorSig` 取 5 维最大维度，并列按 **酸>甜>苦>烈>清爽**；全弱兜底「清爽结构」。
  - **不调用 `flavorDistance` / `mirrorNeighbors` / `familyNeighbors`**（那些是酒与酒的距离与邻居，本任务只要单杯主导维度）。
  - 占比存**精确浮点**（不舍入，`sum === 1` 可断言）；舍入只在展示层 `fillPct`。
- **`utils/taste-copy.ts`(+`.js`)**：`TASTE_COPY`（`byFamily` 7×3 + `byFlavorSig` 5×3 + `byCombo` 9 条，共 45 条）+ `lookupCopy()`。
  - **`{pct}` 只渲染数字**，`%` 由模板自带（早期版本两者叠加 → 渲染出 `53%%` 双百分号，已修并加守卫）。
  - combo 命中用凝练主体句（不拼 `byFamily`+`byFlavorSig`）；**两种路径都追加收尾建议句**（优先 `suggestFromFavorites`），保证每张卡 actionable。
- **`utils/drinks.ts`(+`.js`)**：`buildInsight` 在 `filterNote` 之后、埋点分支之前插入「图谱画像」优先分支（`favCount >= MIN_TOTAL`），返回 `card.body + note`；既有分支与 RecPrefs 联动**全部保留**。
- **`utils/flavor-graph.ts`(+`.js`)**：`FLAVOR_NUM` 改为导出（本任务复用，不重复定义）。

### 3. 循环依赖处理
`taste-profile` 被 `drinks` 引入，同时需要 `drinks` 的 `getDrinkById`/`BASE_SPIRITS`。做法：**`taste-profile` 顶层不 require `./drinks`**，只在函数内懒 require；`taste-copy`/`flavor-graph` 同样懒 require。因此 `drinks↔taste-profile` 不构成加载期环（见坑位手册「CJS 循环依赖重赋值坑」）。

### 4. 降级与边界（已实跑确认）
| 场景 | 结果 |
|---|---|
| 0 杯 | 「口味还在路上」（空状态） |
| 4 杯 | 回落「口味轮廓正在成形」+ 已收下明细（低于门槛） |
| 6 杯六不同家族 | 回落「口味轮廓正在成形」（`topFamilyPct=1/6<0.20`，无明确倾向） |
| 17 杯 | 「金酒系 · 酸结构」+ 占比 53% + 具体推荐 + 筛选联动句 |
| 17 杯 + 埋点激活 | 同上（画像分支优先，不崩） |

### 5. 验证（scripts/verify-taste-profile.js，10/10 组 PASS）
覆盖：tagDrink×3、aggregate×2（含 `sum===1`）、pickProfileCard×3（17 杯出卡 / 4 杯 null / 6 杯无倾向 null）、lookupCopy combo 优先 + 文案库 45 条完整性、buildInsight 集成 + RecPrefs 联动 + 0/4 杯降级。
回归：`verify-insight-correspondence.js`(8/8)、`verify-rec-prefs-persist.js`(9/9)、`verify-recommend-dedup.js`(8 组) 全过；所有改动 `.js` 通过 `node --check`。

### 6. 已知取舍（诚实声明）
- 收藏 ≥5 杯时，**图谱画像分支优先于埋点（`learned`）分支**。收益：文案更具体可解释（带分类与比例）；代价：重度用户的分析语不再直接引用 `learnFromBehavior`。两者仍通过收藏/图谱与 `suggestFromFavorites` 保持同源。若要改为 `learned` 优先，把该分支下移到埋点分支之后即可（一行位置调整）。
- 文案为**骨架版**（45 条覆盖全枚举），措辞调优属后续 PR，本次不做。
