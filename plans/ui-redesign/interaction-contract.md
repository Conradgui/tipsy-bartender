# 交互配对契约（Interaction Contract）· v1.0

> 生成日期：2026-08-13 ｜ 来源：逐文件扫描 7 页 WXML + 8 组件 + custom-tab-bar，与 JS 处理函数逐一核对
> 用途：**前端视图层全量重构的验收基准**。重构只允许改 WXML 结构/WXSS 样式；本契约中的每一条交互必须在重构后逐条打勾验收。
> 铁律：① JS/TS 逻辑层零改动（仅允许极个别 class/data 适配）；② 事件名、data-* 传参、组件 props/triggerEvent 名全部冻结；③ `.ts`/`.js` 双文件纪律不适用（因为不动 JS），但若被迫动 JS 必须双改 + `node --check`。

---

## 0. 全局导航与页面关系（冻结）

| 项 | 现状 | 重构约束 |
|---|---|---|
| tabBar 4 项 | 发现 / 筛选 / 资料库 / 酒柜（custom-tab-bar，`switchTab` data-path 跳转） | 文案、顺序、目标页不可变；视觉样式可重构 |
| 页面栈 | discover/filter/library/favorites 为 tab 页；detail/shopping/export 为非 tab 页（navigateTo） | 路由结构不可变 |
| 分享 | discover/detail/library 各有 `onShareAppMessage` + `onShareTimeline` | 页面级逻辑，无 UI 按钮（detail 有 `open-type="share"` 按钮），不可删 |
| 隐藏入口 | favorites 标题 `bindlongpress="onExportLongPress"` → 行为数据导出 | 长按手势必须保留 |

---

## 1. 发现页 pages/discover（17 条交互）

| # | UI 元素 | 事件 | 处理函数 | 业务行为 | 验收 |
|---|---|---|---|---|---|
| D1 | Hero 输入卡 | bindtap | `onOpenQuickPref` | 打开 Quick Preference Sheet | ☐ |
| D2 | 心情 emoji ×6 | bindtap data-mood | `onPickMood` | 选心情 → 重算推荐 | ☐ |
| D3 | 酒柜推荐开关（hasFav 才显示） | bindtap | `onCabinetToggle` | 切换 cabinetMode | ☐ |
| D4 | 推荐大卡整体 | bindtap data-id | `onOpenDrink` | 跳详情页 | ☐ |
| D5 | 「看看这杯」主按钮 | **catchtap** data-id | `onOpenDrink` | 跳详情（阻止冒泡，防与 D4 双触发） | ☐ |
| D6 | 「换一杯」文本按钮 | **catchtap** | `onSwap` | 换推荐（阻止冒泡） | ☐ |
| D7 | 收藏心形按钮 | **catchtap** | `onToggleFav` | 收藏切换（阻止冒泡） | ☐ |
| D8 | 策展卡 ×3 | bindtap data-collection | `onOpenCollection` | 跳资料库+精选集筛选 | ☐ |
| D9 | welcome-overlay | bind:close | `onCloseIntro` | 关闭首启引导 | ☐ |
| D10 | QP 弹层遮罩 | bindtap | `onQpClose` | 关闭弹层 | ☐ |
| D11 | QP 弹层内容区 | catchtap | `noop` | 防空透（必须保留） | ☐ |
| D12 | QP 心情 chips | bindtap data-mood | `onQpMood` | 选心情 | ☐ |
| D13 | QP 酒感 chips | bindtap data-feel | `onQpFeel` | 选酒感 | ☐ |
| D14 | QP「直接推荐 ›」 | bindtap | `onQpSkip` | 跳过直接推荐 | ☐ |
| D15 | QP「帮我挑一杯」 | bindtap | `onQpConfirm` | 确认（无选择时 45% 禁用态） | ☐ |
| D16 | 页面分享 | — | `onShareAppMessage` / `onShareTimeline` | 转发/朋友圈 | ☐ |
| D17 | 渲染数据 | — | — | `greeting/subtitle/heroPh/moods/selectedMood/hasFav/cabinetMode/thinking/rec.{id,name,summary,category,reasons,fav}/matchCopy/collections[].{title,drinks}/showIntro/showQuickPref/qpMood/qpFeel/feels` | ☐ |

⚠️ D4 与 D5/D6/D7 的 **bindtap + catchtap 冒泡配对**是本页最易踩的坑：重构改结构时必须保证三个子按钮仍是 catchtap。

## 2. 详情页 pages/detail（19 条交互 + 3 状态机）

| # | UI 元素 | 事件 | 处理函数 | 业务行为 | 验收 |
|---|---|---|---|---|---|
| T1 | 导航返回 | bind:back | `onBack` | 返回（含 source 回跳 tab 逻辑） | ☐ |
| T2 | 顶部收藏心形 | catchtap | `onToggleFav` | 收藏切换 | ☐ |
| T3 | 「开始调制」(idle) | bindtap | `onStart` | 打开 prep-sheet | ☐ |
| T4 | 「换一杯」(idle) | bindtap | `onSwap` | switchTab 回发现页 | ☐ |
| T5 | 分享按钮 | open-type="share" | —（原生） | 触发 onShareAppMessage | ☐ |
| T6 | 「上一步」(mixing, step>0) | bindtap | `onPrevStep` | 回上一步 | ☐ |
| T7 | 「下一步/完成」(mixing) | bindtap | `onNextStep` | 推进步骤，文案 `{{nextLabel}}` | ☐ |
| T8 | 「退出」(mixing) | bindtap | `onExitRequest` | 弹二次确认 | ☐ |
| T9 | 退出确认遮罩 | bindtap | `onExitCancel` | 取消退出 | ☐ |
| T10 | 退出确认内容区 | catchtap | `onSheetNoop` | 防空透 | ☐ |
| T11 | 「继续制作」 | bindtap | `onExitCancel` | 取消退出 | ☐ |
| T12 | 「退出」确认 | bindtap | `onExitConfirm` | 退出制作 | ☐ |
| T13 | prep-sheet | bind:start / bind:close | `onPrepStart` / `onPrepClose` | 开始制作 / 关闭 | ☐ |
| T14 | 完成卡「收藏到酒柜」 | bindtap | `onFavFromDone` | 条件 `doneShowFav` | ☐ |
| T15 | 完成卡「完成」 | bindtap | `onDoneComplete` | 条件 `doneShowComplete` | ☐ |
| T16 | 完成卡「回到酒柜」 | bindtap | `onDoneDiscover` | 条件 `doneShowDiscover` → switchTab | ☐ |
| T17 | 完成卡「再看看别的」 | bindtap | `onSwap` | 条件 `doneShowDiscover` | ☐ |
| T18 | 页面分享 | — | `onShareAppMessage` / `onShareTimeline` | 分享卡片含酒名 | ☐ |
| T19 | 渲染数据 | — | — | `visual/c1/c2/glass/kicker/name/enName/fav/category/madeLine/quickFacts/summary/reasons/flavor[].{name,pct,level}/scenarios/recipe[].{name,amount}/steps/mixState/currentStep/nextLabel/showExit/showPrep/done*` 等 | ☐ |

⚠️ **mixState 三态机（idle/mixing/completed）**是详情页骨架：底栏、完成卡、步骤高亮全部由它驱动，重构后三态必须逐态验收。

## 3. 筛选页 pages/filter（6 条交互）

| # | UI 元素 | 事件 | 处理函数 | 业务行为 | 验收 |
|---|---|---|---|---|---|
| F1 | chip 组（基酒/酒感/条件） | bind:select | `onChipTap` | 单维度互斥分区选择 | ☐ |
| F2 | 「清除全部筛选 ✕」 | bindtap | `onClearAll` | 清空（selCount>0 才显示） | ☐ |
| F3 | 「更多条件」行 | bindtap | `onMoreTap` | 打开 more-conditions | ☐ |
| F4 | 底部主 CTA | bindtap | `onApply` | 显示 `已选 X 项 · 查看 Y 杯` → switchTab 资料库 | ☐ |
| F5 | more-conditions | bind:apply | `onMoreApply` | 接收 {scene,acidPref,bitterPref,bodyPref} | ☐ |
| F6 | more-conditions | bind:close | `onMoreClose` | 关闭 | ☐ |

## 4. 资料库 pages/library（7 条交互）

| # | UI 元素 | 事件 | 处理函数 | 业务行为 | 验收 |
|---|---|---|---|---|---|
| L1 | 搜索框 | bindinput | `onSearch` | 实时过滤 | ☐ |
| L2 | 精选集卡 ×3 | bindtap data-collection | `onCollectionTap` | 精选集筛选（含 --on 高亮） | ☐ |
| L3 | 基酒 chips | bind:select | `onBaseTap` | 基酒筛选 | ☐ |
| L4 | 「清除筛选」×2 处 | bindtap | `onClearFilters` | 条件 `clearable` | ☐ |
| L5 | 酒条目行 | bindtap data-id | `onOpenDrink` | 跳详情 | ☐ |
| L6 | 「回到发现页」脚注 | bindtap | `onBackDiscover` | switchTab | ☐ |
| L7 | 「换个心情」脚注 | bindtap | `onMoodDiscover` | switchTab | ☐ |

## 5. 酒柜 pages/favorites（5 条交互）

| # | UI 元素 | 事件 | 处理函数 | 业务行为 | 验收 |
|---|---|---|---|---|---|
| C1 | 标题长按（隐藏入口） | bindlongpress | `onExportLongPress` | 行为数据导出页 | ☐ |
| C2 | 空态 CTA「去发现一杯 →」 | bindtap | `onDiscover` | 跳发现页 | ☐ |
| C3 | 「生成采购清单」 | bindtap | `onShopping` | 跳采购页 | ☐ |
| C4 | 收藏卡 | bindtap data-id | `onOpenDrink` | 跳详情 | ☐ |
| C5 | 卡上心形 | **catchtap** data-id | `onUnfav` | 取消收藏（阻止冒泡） | ☐ |

## 6. 采购页 pages/shopping（2 条）＋ 导出页 pages/export（2 条）

| # | UI 元素 | 事件 | 处理函数 | 业务行为 | 验收 |
|---|---|---|---|---|---|
| S1 | 返回行 | bindtap | `onBack` | navigateBack | ☐ |
| S2 | 「复制清单」 | bindtap | `onCopy` | setClipboardData | ☐ |
| E1 | 「复制全部」 | bindtap | `onCopy` | 复制 exportBuffer | ☐ |
| E2 | 「返回酒柜」 | bindtap | `onBack` | navigateBack | ☐ |

## 7. 组件接口契约（props/events 全冻结）

| 组件 | Properties（入） | triggerEvent（出） | 内部交互 | 验收 |
|---|---|---|---|---|
| page-shell | `tab`, `showBack`；slot 默认 + `nav-extra` | `back` | nav__back bindtap→onBack | ☐ |
| chip | `label`, `on`（推断，以 chip.js 为准） | `select`（**非 tap，防原生撞名**） | bindtap→onTap | ☐ |
| match-badge | `text` | — | 纯展示 | ☐ |
| mini-drink-visual | `glass`, `c1`, `c2`, `assetPath`, `size` | — | 纯展示 | ☐ |
| welcome-overlay | `visible`, `title`, `body`, `cta` | `close` | start 按钮 bindtap→onStart | ☐ |
| prep-sheet | `visible`, `name`, `recipe`, `steps`, `prepTime` | `start`, `close` | 遮罩 close / sheet noop / 开始 start / 稍后 close | ☐ |
| more-conditions | `visible`, `scene`, `acidPref`, `bitterPref`, `bodyPref`, `baseSel` | `apply`{scene,acidPref,bitterPref,bodyPref}, `close` | onSceneTap/onAcidTap/onBitterTap/onTapBody/onReset/onApply/onClose/noop；visible observer 联动隐藏 tabBar | ☐ |
| custom-tab-bar | — | — | `switchTab` data-path ×4；`tabbar--hidden` 受 ui-bus 控制 | ☐ |

---

## 验收总口径

- 合计 **58 条页面交互 + 8 组组件接口**，重构后逐条在真机/DevTools 打勾。
- 任何一条对不上 = 阻断，不得进入下一页重构。
- 收尾按 Conrad 铁律：独立 Agent 回归审阅（重点 grep catchtap 冒泡、组件事件名、wx:if 条件丢失）。
