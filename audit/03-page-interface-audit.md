# 调酒灵感小程序 · 页面接口与跨页通信审计报告

- 审计对象：`miniprogram/pages/{discover,detail,filter,library,favorites}` 五个页面 + 跨页通信层 `utils/{ui-bus,context-store,filter-store,filter}.{ts,js}`
- 设计冻结版本：v3.2.6（Phase A/B/C 已实现）
- 审计方法：逐文件读源码核实，不盲信既往标记；交叉核对 navigation query、store 字段、storage key、组件事件名
- 审计约束：对 `miniprogram/` 源码只读，本报告仅写入 `audit/` 路径
- 审计日期：2026-07-14

---

## 一、概述

### 1.1 跨页通信拓扑（核实后）

| 通道 | 实现位置 | 生产者 | 消费者 | 结论 |
|------|----------|--------|--------|------|
| navigation query | `wx.navigateTo` / `switchTab` | discover / library / favorites | detail（`onLoad` 读 `id`+`source`） | 契约闭合，无错配 |
| context-store | `utils/context-store.ts` | discover 写 `mood/feel`；detail 写 `pendingReroll` | discover 读（消费） | 单生产者单消费者，干净 |
| filter-store | `utils/filter-store.ts` | discover / filter / library（均写） | library（唯一读） | 多写一读，**边界不清**（见 §6） |
| ui-bus | `utils/ui-bus.ts` | `more-conditions` 组件发 `setTabBarHidden` | `custom-tab-bar` 订阅 `onTabBarHidden` | 单一用途，无孤儿事件 |

### 1.2 整体健康度

- 既往三处标记（ISS-02、G.31、Phase C gate）**均已修复/通过**，当前代码不复现历史缺陷（详见 §5 核实表）。
- 未发现 P0 级（致命/阻断）问题。
- 主要风险集中在 **filter-store 的多写一读边界不清**、**Filter 页对 `collection` 维度盲区**、**跨页筛选维度在 library 中静默生效** 三处，定级 P1。
- `ui-bus` 与组件事件链路干净，无拼写 no-op、无 emit 无订阅、无订阅无 emit。
- `.js` 与 `.ts` 并存但 `.js` 为同步编译产物（非陈旧），属双产物风险（P2）。

---

## 二、严重问题（P0 / P1）

### 未发现 P0。以下是核实后的 P1 项。

### P1-1 ｜ Filter 页对 `collection` 维度完全盲区（接口错乱/边界不清）

- 位置：`pages/filter/filter.ts:154-166`（`onApply`）、`pages/filter/filter.ts`（整个页面无 `getAppliedFilter` 读取）、`pages/library/library.ts:115-119`（`onCollectionTap`）
- 现象：
  - `filter` 页是 filter-store 的 **纯写入方**，从不读取 `appliedFilter`。
  - `filter.onApply` 在提交时**强制** `setAppliedFilter({ ...sel, collection: '' })`（`filter.ts:164`），注释称「collection 清空避免叠加 Discover 路径」。
  - `library.onCollectionTap` 仅设置 `collection`（`library.ts:117`），当前 `bases` 保留。
- 风险：用户在 library 通过精选集卡片设定了 `collection`（如「便利店5分钟」），再切到 Filter 页调整 chip 并点「查看 N 杯」→ `collection` 被静默清空 → library 的精选集筛选丢失，用户无感知。反之，discover 的 `onOpenCollection` 设 `collection` 的同时清空所有 chip（`discover.ts:280`），两条入口语义不对称。
- 建议：Filter 页在 `onShow` 读取 `getAppliedFilter().collection` 并在 UI 上呈现「当前精选集：X（点此清除）」，或在 `onApply` 时保留已存在的 `collection` 而非强制清空；至少应在注释/文档中明确该约定，避免后续维护者误判为 bug。

### P1-2 ｜ library 中 filter-store 的 `feels/conds/scene/acidPref` 维度静默生效（边界不清）

- 位置：`pages/library/library.ts:48-73`（`onShow`）、`pages/library/library.ts:75-96`（`recompute`）
- 现象：
  - `library.onShow` 从 `getAppliedFilter()` 取出 `feels/conds/scene/acidPref` 参与 `filterDrinks(sel, collection)` 过滤（`library.ts:55-62`）。
  - library 页面**没有任何 UI 反映**这些维度（只有 `baseChips` 与 `collection` 可见、可改）。
  - 结果是：用户在 Filter 页勾选「便利店材料」「新手友好」等，跳到 library 后列表被静默收窄，且只能通过「清除筛选 ✕」（`onClearFilters`，`library.ts:121`）全量清除，无法单维撤销。
- 风险：用户困惑「为什么酒单变少了」；filter 维度的所有权（Filter 写、library 读、无回写 UI）不透明。
- 建议：在 library 顶部增加「已应用筛选：便利店材料 · 新手友好 ✕」的可见摘要（读取 `getAppliedFilter()` 的非 bases/collection 维度），点击单维清除，或将此行为在产品文档中明示。

### P1-3 ｜ filter-store 多写一读，缺乏单一事实源所有权约定

- 位置：`utils/filter-store.ts:1-37`、`pages/{discover,filter}/**`、`pages/library/library.ts`
- 现象：
  - `appliedFilter` 的写入方有三：`discover.onOpenCollection`（`discover.ts:280`）、`filter.onApply`（`filter.ts:164`）、`library.onBaseTap`/``onCollectionTap``（`library.ts:110,117`），读取方仅 `library`。
  - `library.recompute` 把 `this.data.baseChips`（library 本地）作为 `bases` 来源，而 `feels/conds/scene/acidPref` 取自 `appliedFilter`（仅 Filter 写）——**同一 `appliedFilter` 对象被两处「混写」**（Filter 写非-base 维度，library 写 base/collection 维度）。
- 风险：三处写入方对 `appliedFilter` 各写各的字段，缺少「谁拥有哪一段」的契约，未来任一页改动字段都易引发跨页回归。这是项目声明的高风险区「接口错乱/边界不清」的核心症结。
- 建议：在 `filter-store.ts` 顶部用注释固化契约（例如：「非 base 维度仅由 Filter 页维护；base/collection 由 Library 维护；discover 仅整体设置 collection」），或拆分为两个独立 store 段以避免混写。

---

## 三、中等问题（P2）

### P2-1 ｜ custom-tab-bar 订阅 ui-bus 后未在 `detached` 取消订阅（潜在泄漏）

- 位置：`custom-tab-bar/index.ts:14-19`
- 现象：`attached` 中 `onTabBarHidden(cb)` 返回的取消订阅函数被直接丢弃，组件无 `detached` 生命周期清理。
- 风险：custom-tab-bar 为框架常驻组件，正常不会销毁，实际泄漏影响低；但 devtools 热重载 / 组件重建时会累积重复 listener，导致 `setData({hidden})` 被多次调用（幂等，无功能错误，仅浪费）。
- 建议：保存 `onTabBarHidden` 返回值，在 `lifetimes.detached` 中调用；或改为 `pageLifetimes` 中按页面显隐管理。

### P2-2 ｜ `more-conditions` 可见态异常销毁时 TabBar 可能滞留隐藏

- 位置：`components/more-conditions/more-conditions.ts:28-40`（`visible` observer 控制 `setTabBarHidden`）
- 现象：tab bar 的隐藏/恢复完全依赖 `visible` 属性的 observer（true→隐藏，false→恢复）。若组件在 `visible=true` 时因异常/卸载而**未触发 `visible=false`**，则 tab bar 永久隐藏。
- 风险：正常用户路径无法在 sheet 打开时切 tab（tab bar 已隐藏），故实际触发概率低；但缺乏 `detached`/`pageLifetimes.detached` 兜底仍属隐患。
- 建议：在 `pageLifetimes.detached` 或组件 `detached` 中补一道 `setTabBarHidden(false)` 兜底。

### P2-3 ｜ library `onLoad` 与 `onShow` 重复 setData 全量列表（效率）

- 位置：`pages/library/library.ts:36-46`（`onLoad` 设 `list: DRINKS.map(drinkVM)`）、`pages/library/library.ts:48-73`（`onShow` 立刻用 appliedFilter 重算并覆盖 `list`）
- 现象：首次进入 library，`onLoad` 先把全部酒单写入 `list`，`onShow` 立即按 `appliedFilter` 过滤再写一次 `list`——两次 setData，且首次的完整列表是冗余 payload。
- 建议：`onLoad` 仅构建静态数据（`collections`/`baseChips`），把列表计算交给 `onShow`/首个 `recompute`，避免一次性大 payload。

### P2-4 ｜ discovery `onShow` 多次分散 setData（效率）

- 位置：`pages/discover/discover.ts:114-131`
- 现象：`onShow` 内 `consumePendingReroll→reroll()` 触发一次 setData，随后又分别 `setData({selectedMood})`、`setData({['rec.fav']})`，共 2–3 次 setData。
- 建议：合并为单次 setData；非首屏高频路径，影响有限，列为优化项。

### P2-5 ｜ storage key 未加命名空间前缀

- 位置：`utils/storage.ts:3-4`（`hasSeenIntro`、`favorites`）
- 现象：storage key 为裸字符串，无 app/版本前缀。页内使用一致（discover 用 `hasSeenIntro`/`markSeenIntro`；detail/library/favorites/discover 用 `toggleFavorite`/`isFavorite`/`getFavorites`），无跨页错配；但裸 key 在多小程序共享 storage 或未来版本迭代时有碰撞风险。
- 建议：改为 `cocktail:v1:hasSeenIntro` / `cocktail:v1:favorites` 之类的命名空间 key。

### P2-6 ｜ 双 `.ts`/`.js` 并存，存在陈旧遮蔽风险

- 位置：全部页面与 utils（`pages/**/*.{ts,js}`、`utils/**/*.{ts,js}`）
- 现象：`project.config.json` 中 `useCompilerPlugins:false`，但每个 `.ts` 都配有同名的 `.js`。经符号比对（如 `onOpenQuickPref`、`generateForPrefs`、`getAppliedFilter` 等），当前 `.js` 与 `.ts` 逻辑一致，属**同步编译产物，非陈旧**。
- 风险：一旦 `git` 提交 `.js` 而后续只改 `.ts` 且 CI/本地未重新编译，运行时加载的 `.js` 会遮蔽 `.ts` 的新逻辑，是典型「改了没生效」陷阱。
- 建议：构建环节强制 `tsc` 重新生成 `.js`，或将 `.js` 产物加入 `.gitignore` 仅保留 `.ts` 源；并在 `project.config.json` 显式开启 TS 编译插件以保证一致性。

---

## 四、优化建议（非阻塞）

1. **统一 navigation query 契约文档化**：当前约定 `detail` 收 `id`+`source`，`source ∈ {discover,library,favorites}` 与 `detail.onBack` 的 `switchTab('/pages/${source}/${source}')` 严格对应（`detail.ts:64-70, 121-130`），建议把该契约写入架构文档，避免新增来源页时拼错。
2. **`detail.onShow` 的 `detail_view` 事件**：当前用 `onLoad` 生成的 `navEntryId` 做去重（`detail.ts:68,75`），但 `onShow` 每次进入都带同一 `navEntryId` 上报。若未来 `detail` 可被嵌套/重复 show，需确保后端按 `navEntryId` 去重，或改为 `onLoad` 仅报一次。当前 navigateTo 模型下每开一次 detail 是独立实例，`onShow` 仅触发一次，功能无碍。
3. **`feels` 映射集中维护**：`discover.ts:51-56`（`feelToStrength`）与 `utils/filter.ts:17-25`（`drinkMatchesFilter` 的 feels 分支）都硬编码「轻盈=弱/平衡=中/浓烈=强」，建议抽取为共享常量，防止两处漂移。
4. **`recPool` 全量 id 入 data**：`discover.data.recPool = DRINKS.map(d=>d.id)`（`discover.ts:71`）常驻页面 data，仅用于下标循环，可考虑以 `DRINKS` 模块引用替代，减少 data 体积（影响很小）。

---

## 五、既往标记问题 · 当前状态核实

> 原则：不盲信标记，全部读文件核实。

| 标记 | 历史描述 | 核实结果 | 证据 |
|------|----------|----------|------|
| **ISS-02** | filter 页 → library 页未传递已选筛选条件 | **已修复** | `filter.onApply` 写 `setAppliedFilter({...sel, collection:''})`（`filter.ts:164`）；`library.onShow` 读 `getAppliedFilter()` 并消费 `bases/feels/conds/scene/acidPref/collection` 全部字段（`library.ts:48-73`）。契约闭合。 |
| **G.31** | filter.ts 中 `clearAppliedFilter` 的 import 缺失（ReferenceError） | **不复现 / 已修复** | `filter.ts:3` 已正确 `import { ... clearAppliedFilter } from '../../utils/filter-store'`；`clearAppliedFilter` 在 `filter-store.ts:19` 本地定义，`filter-store.ts:3` 仅导入 `{FilterSel, EMPTY_SEL}`，无需从他处导入。当前无 ReferenceError。 |
| **Phase C gate** | `make_complete` 会话内幂等；`preparation_open`/`make_start` 拆分 | **通过** | ① 幂等：`detail.onNextStep` 在 `finished` 分支首行 `if (this.data.makeCompleted) return;`（`detail.ts:170-171`），会话内最多记一次 `make_complete`；② 拆分：`onStart` 记 `preparation_open`（`detail.ts:143`），`onPrepStart` 记 `make_start` 并带 `correlationId=mixSessionId`（`detail.ts:147-161`）；③ `make_complete` 同样带 `correlationId=this.data.mixSessionId`（`detail.ts:176`），会话关联一致。 |

---

## 六、埋雷 / 风险清单（重点：接口错乱 / 边界不清）

1. **【边界不清·P1-1】Filter 页对 `collection` 维度盲区**：`filter.onApply` 强制 `collection:''`（`filter.ts:164`），会清空 library/discover 设定的精选集；Filter 页从不读 `appliedFilter`，无法呈现/保留 `collection`。
2. **【边界不清·P1-2】library 中 filter 维度静默生效**：`feels/conds/scene/acidPref` 来自 filter-store 且在 library 无 UI 体现（`library.ts:55-62, 75-96`）。
3. **【边界不清·P1-3】filter-store 多写一读、混写**：`appliedFilter` 由 discover/filter/library 三处分别写不同字段，library 读取；base 维度由 library 写、非-base 维度由 Filter 写，缺少所有权契约（`filter-store.ts` 全篇、`library.ts:110,117`）。
4. **【隐性耦合·P2-1】ui-bus 订阅无清理**：`custom-tab-bar/index.ts:17` 订阅未取消，热重载会累积 listener。
5. **【隐性耦合·P2-2】tab bar 隐藏仅依赖 observer**：`more-conditions.ts:28-40` 缺 `detached` 兜底，异常销毁可能滞留隐藏。
6. **【双产物·P2-6】`.ts`/`.js` 并存遮蔽风险**：CI/本地未重编译时 `.js` 会遮蔽 `.ts` 新逻辑。
7. **【数据契约·已核对通过】collection 值一致**：`drink.collection` 取值与 `DISCOVERY_COLLECTIONS`（drinks.ts:46）完全一致，`discover→library` 的 collection 筛选在数据层可靠；`'便利店材料'` chip 映射到 `'便利店5分钟'` collection（`filter.ts:32`）一致。

---

## 七、死代码 / 冗余清单

| 项 | 位置 | 说明 |
|----|------|------|
| `library.data.total` | `pages/library/library.ts:31` | 初始化为 `DRINKS.length`，但 `library.wxml` 第 45 行用的是 `{{list.length}}` 而非 `{{total}}`，该字段从未被 wxml 引用。建议删除或改用。 |
| 组件事件链路 | 全局核对 | `prep-sheet`(start/close)、`more-conditions`(apply/close)、`chip`(tap)、`welcome-overlay`(close)、`page-shell`(back) 的 emit 与页面 bind 全部一一对应，**无孤儿事件、无拼写 no-op**。 |
| 页面未用 import | 5 个页面 .ts | 逐一核对：`discover/detail/filter/library/favorites` 的 import 全部被使用，无未用 import。 |
| 未用 data 字段 | 5 个页面 .ts | 除 `library.total` 外，其余 data 字段均在对应 wxml 中绑定使用（`discover.recPool` 用于逻辑循环亦属使用）。 |
| 未用 methods | 5 个页面 .ts | `discover.noop`(wxml:`catchtap="noop"`)、`detail.onSheetNoop`(wxml:`catchtap="onSheetNoop"`) 等「空方法」均有 wxml 绑定（阻止冒泡），非死代码。 |
| `console.*` | `utils/behavior.ts:214,220,223` | 仅 `behavior.ts` 有 3 处 `console.warn` 防御日志，位于本审计范围（4 个 utils）之外，属合理的异常兜底，非死代码；页面层无 `console.log`。 |

---

## 八、结论

- **既往 3 处标记（ISS-02 / G.31 / Phase C gate）均已修复或通过**，当前代码不复现历史缺陷。
- **无 P0**；P1 全部为「接口错乱/边界不清」类问题，根因是 `filter-store.appliedFilter` 的**多写一读、混写、且 Filter 页对 `collection` 维度盲区**。建议优先固化 filter-store 字段所有权契约（P1-3），并补 library 对已应用筛选的可视化摘要（P1-2）。
- `ui-bus` 与组件事件链路干净，无隐性 no-op 埋雷，仅 `custom-tab-bar` 订阅清理缺失（P2-1）属轻微。
- 死代码极少，仅 `library.data.total` 一处冗余字段。

---

*审计依据：全部结论均经读 `miniprogram/` 源码核实，未修改任何源文件。交叉核对涵盖 navigation query、context-store、filter-store、ui-bus、storage key 与组件 triggerEvent 名称。*
