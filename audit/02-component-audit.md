# 组件审计报告 ·「调酒灵感」小程序 v3.2.6

- **审计对象**：`miniprogram/components/` 下 7 个自定义组件
- **审计范围**：`welcome-overlay` · `mini-drink-visual` · `match-badge` · `chip` · `page-shell` · `prep-sheet` · `more-conditions`
- **辅助核对**：`miniprogram/app.wxss`（全局工具类）、`app.json`、`project.private.config.json`、各页面 `*.json`/`*.wxml`
- **约束**：仅读取 `miniprogram/`，未修改任何受审计源码；本报告仅写入 `audit/`。
- **审计准则依据**：微信小程序官方组件规范、TDesign/Skyline 技能（自定义组件 `styleIsolation`、Skyline `scroll-view`/`worklet` 约束）。

---

## 1. 概述

本次对 7 个自定义组件逐文件读源码核实，覆盖组件契约（properties / events / slots / externalClasses）、`styleIsolation`/`addGlobalClass`、TDesign 与 `style:v2`、Skyline 兼容性、死代码、复用重复、命名一致性、`.ts`/`.js` 双源分叉 8 个维度。

**全局关键事实（先行结论）：**

| 项目 | 结论 |
|------|------|
| 是否使用 TDesign | **否**（全仓 grep `tdesign` 无命中） |
| `app.json` 是否 `"style":"v2"` | **是**（`app.json:31`）——因未用 TDesign，无需移除，属默认增强，保留安全 |
| Skyline 是否启用 | **否**（`project.private.config.json:9` `skylineRenderEnable:false`）——Skyline 相关项目前为**未来风险**，非现网缺陷 |
| 全局 `styleIsolation` 现状 | 7 个组件 `json` 均未声明 `styleIsolation`，即默认 `isolated` |
| 组件是否用全局类却漏 `addGlobalClass` | **有 1 处：`welcome-overlay`（真实埋雷，见 P1-1）** |
| `.ts`/`.js` 是否逻辑分叉 | **无逻辑分叉**（差异仅为 TS 类型/mock 与 import→require 编译产物形态）；但双源冗余属维护风险 |

**审计结论速览表（组件 × 维度）：**

| 组件 | 全局类依赖 | addGlobalClass | 事件契约 | 死代码 | 主要风险 |
|------|-----------|----------------|----------|--------|----------|
| welcome-overlay | 是(serif/t-body/btn-primary) | **缺失 ❌** | close ✓ | 无 | **P1 静默样式失效** |
| chip | 否（自包含） | 不需要 | tap（命名异味） | 无 | P2 事件名碰撞 |
| match-badge | 否（自包含） | 不需要 | 无事件 | 无 | 无 |
| mini-drink-visual | 否（自包含） | 不需要 | 无事件 | 无 | 无 |
| page-shell | 否（自包含） | 不需要 | back | 无 | Skyline 未来风险 |
| prep-sheet | 是(kicker/t-h2/t-sub/t-body/btn-*) | 已声明 ✓ | start/close ✓ | 无 | Sheet 脚手架重复 |
| more-conditions | 是(t-section/t-sub/mc-chip/btn-*) | 已声明 ✓ | apply/close ✓ | 无 | Sheet 脚手架重复 |

---

## 2. 严重问题（P0 / P1）

### P1-1 · `welcome-overlay` 使用全局工具类却未声明 `addGlobalClass`（真实静默样式失效埋雷）

- **位置**：
  - `components/welcome-overlay/welcome-overlay.wxml:4` — `class="title serif"`（引用全局 `.serif`）
  - `components/welcome-overlay/welcome-overlay.wxml:5` — `class="body t-body"`（引用全局 `.t-body`）
  - `components/welcome-overlay/welcome-overlay.wxml:6` — `class="btn-primary start"`（引用全局 `.btn-primary`）
  - `components/welcome-overlay/welcome-overlay.ts:1-13` — `Component({...})` **无 `options` 字段**
  - `components/welcome-overlay/welcome-overlay.json:1-5` — 无 `styleIsolation`
- **机理**：组件 `json` 未声明 `styleIsolation`，按官方规范默认 `isolated`。在 `isolated` 下，定义在 `app.wxss` 的**全局类选择器**（`.serif`/`.t-body`/`.btn-primary`）**不会穿透**到组件内部节点。结果：
  - `.btn-primary`（实心 Amber + Ink 背景）**完全不生效**，而组件本地样式 `.start`（`welcome-overlay.wxss:39-42`）只设置了 `width/height`，没有背景色。组件根节点又是原生 `<button>`，在 `style:"v2"` 下会回退为**原生按钮默认外观（白底/灰字/默认边框）**——首屏引导 CTA「开始」按钮**视觉明显错误**。
  - `.t-body` 不生效：正文落到组件本地 `.body`（`welcome-overlay.wxss:32-37`）部分兜底，但字号/颜色与设计 token 有偏差（28rpx→30rpx、ink→sub）。
  - `.serif` 不生效：标题落到本地 `.title`（`welcome-overlay.wxss:23-30`）兜底，观感基本正确（本地已显式 `var(--font-serif)`）。
- **为什么是“埋雷”**：CSS 自定义属性（`var(--font-serif)` 等）因继承能跨隔离边界生效，制造“部分正常”的假象；但**全局类选择器静默失效**，不在真机/模拟器里逐个比对设计稿很难发现。符合项目红线所述“全局样式静默不穿透”。
- **修复（二选一，推荐 A 与 more-conditions/prep-sheet 保持一致）：**
  - **A（推荐）**：在 `welcome-overlay.ts` 的 `Component({ options: { addGlobalClass: true }, properties: {...} })` 补 `options`；并在 `welcome-overlay.json` 可显式加 `"styleIsolation": "apply-shared"` 双保险。
  - **B**：删除 wxml 上的 `serif/t-body/btn-primary`，改为本地 wxss 提供等价样式（`.start` 增加 `background: var(--amber-fill); color: var(--ink);` 等）。
- **严重度**：P1（功能性、可见、但非崩溃/安全）。建议作为发布前必修项。

> 其余 6 个组件：凡用到全局类者（prep-sheet、more-conditions）**均已正确声明 `addGlobalClass: true`**，未用全局类者（chip/match-badge/mini-drink-visual/page-shell）自包含、无需声明。详见第 4、6 节。

---

## 3. 中等问题（P2）

### P2-1 · `chip` 自定义事件名 `tap` 与原生 `tap` 命名碰撞（一致性与隐患）

- **位置**：`components/chip/chip.ts:10-13`（`this.triggerEvent('tap', { label })`）、`components/chip/chip.wxml:4`（`bindtap="onTap"`）、宿主 `pages/filter/filter.wxml:16`（`bind:tap="onChipTap"`）、`pages/library/library.wxml:41`（`bind:tap="onBaseTap"`）。
- **说明**：组件对外抛出名为 `tap` 的自定义事件，与原生冒泡事件 `tap` 同名。当前在宿主用 `bind:tap` 能正确捕获到 `detail.label`，**功能可用**；但命名语义模糊，维护时极易与“原生点击”混淆，且若组件内部未来增加会冒泡到宿主的原生 `tap`，会产生歧义。
- **建议**：将自定义事件重命名为 `select` 或 `change`（如 `triggerEvent('select', { label })`），同步修改 2 处宿主 `bind:tap`→`bind:select`。这是 7 组件间唯一的事件命名异味（其余用 `close/apply/start/back` 语义清晰）。

### P2-2 · `more-conditions` 与 `prep-sheet` 的 Bottom Sheet 脚手架高度重复（应抽公共）

- **位置**：`more-conditions.wxss:1-111` 与 `prep-sheet.wxss:1-63`。
- **重复项**：两者 `.mask`（`position:fixed; inset:0; rgba(30,39,36,.42); flex; align-items:flex-end`）、`.sheet`（`border-radius:44rpx 44rpx 0 0; box-shadow`）、`.sheet__actions`（吸底 + `gap` + `safe-area-inset-bottom`）、`.sheet__reset`（Ghost/Secondary）、`.sheet__apply`（Primary Amber flex:1）几乎逐行一致；wxml 也复用同一套 `mask bindtap=close` + `sheet catchtap=noop` 模式（`more-conditions.wxml:2-3`、`prep-sheet.wxml:2-3`）。
- **建议**：抽取一个共享的 `<bottom-sheet>` 基础组件（props：`visible`/`title，slot 内容 + `footer` slot，对外 `close` 事件），或至少把上述 wxss 抽到一份公共 wxss 片段由两组件 `@import`。可显著降低后续两个 Sheet 的漂移风险。

### P2-3 · `more-conditions` 内联复刻 `chip` 组件（`.mc-chip` 重复实现）

- **位置**：`more-conditions.wxml:11-30`（用 `mc-chip` class 渲染场景/酸甜选项）、`more-conditions.wxss:63-77`（`.mc-chip`/`.mc-chip--on` 样式）。
- **说明**：项目已有独立 `chip` 组件（props `label/selected/disabled`，事件 `tap`）。`more-conditions` 却用 `view` + 本地 `.mc-chip` 重新实现了一遍选中态切换逻辑（`more-conditions.ts:64-79` `onSceneTap`/`onAcidTap`）。这造成两类 chip 视觉/交互双份维护，且与设计系统“统一 chip”目标相悖（`app.wxss:60` 还专门对 `.mc-chip` 做了字体强约束，暗示其被当作全局类对待，实则仅在组件内定义）。
- **建议**：`more-conditions` 的筛选 chip 直接复用 `<chip>` 组件（多选用数组管理 `selected`，或改 `chip` 支持受控），删除 `.mc-chip` 本地样式与 `onSceneTap`/`onAcidTap` 中的重复切换逻辑（保留“选中→实时重算计数”的业务逻辑）。

### P2-4 · Skyline 启用后的滚动兼容风险（当前未触发，记为未来风险）

- **位置/事实**：`project.private.config.json:9` 显示 `skylineRenderEnable:false`，故**当下无影响**；但若后续开启 Skyline：
  - `page-shell.wxml:10-12` 的 `.body` 仅为 `<slot>` 包裹、无 `scroll-view`，Skyline 下页面默认不滚动，内容将不可滚。
  - `prep-sheet.wxml:9-14` 的配料清单 `ing-list` 直接铺在 `.sheet` 内、无 `scroll-view`，长配方会溢出。
  - 已具备 Skyline 友好构造：`more-conditions.wxml:9` 已使用 `<scroll-view scroll-y>`，`page-shell.ts:23-30` 的 `wx.getWindowInfo`/`getMenuButtonBoundingClientRect` 在 Skyline 可用，全组件**未使用 `worklet`、未发现 WebView-only 废弃 API**。
- **建议**：规划 Skyline 迁移时，为 `page-shell` 内容区与 `prep-sheet` 清单补 `scroll-view`；可借 P2-2 的共享 Sheet 组件一并解决。

---

## 4. styleIsolation / addGlobalClass 专项核对（项目红线）

逐个组件核对 wxml/wxss 对 `app.wxss` 全局类的引用，并比对 `options`：

| 组件 | 引用到的全局类（app.wxss 定义） | options / addGlobalClass | 判定 |
|------|-------------------------------|--------------------------|------|
| welcome-overlay | `.serif` `.t-body` `.btn-primary` | **无 options** | ❌ **漏声明（P1-1）** |
| chip | 无（自包含 `.chip`/`.chip__label` 等） | 不需要 | ✅ |
| match-badge | 无（自包含 `.badge`/`.badge__text`） | 不需要 | ✅ |
| mini-drink-visual | 无（自包含 `.mdv*`） | 不需要 | ✅ |
| page-shell | 无（全为 `.shell`/`.nav*`/`.body*` 本地类；仅用 `var(--*)` 自定义属性，靠继承生效，不依赖类穿透） | 不需要 | ✅ **重点复核通过** |
| prep-sheet | `.kicker` `.t-h2` `.t-sub` `.t-body` `.btn-primary` `.btn-secondary` | `ts:4` `options:{addGlobalClass:true}` | ✅ |
| more-conditions | `.t-section` `.t-sub` `.mc-chip` `.btn-secondary` `.btn-primary` | `ts:14` `options:{addGlobalClass:true}` | ✅ |

> **关于 `page-shell`（用户重点点名）**：wxml 仅使用本地类名与 CSS 自定义属性（`var(--cream)`/`var(--page-top)` 等）。自定义属性通过继承跨隔离边界生效，无需 `addGlobalClass`；全局类选择器未出现，故 **`page-shell` 不存在静默样式失效埋雷**，可放心复用。

---

## 5. TDesign 与 `style:"v2"`

- **TDesign**：全仓 grep `tdesign`（含 `.ts/.js/.json`）**无任何命中**，组件均为原生品牌实现（代码注释亦自证：“原生品牌组件，非 TDesign”，见 `more-conditions.ts:1`、`prep-sheet.ts:1`）。因此 **无需**从 `app.json` 移除 `"style":"v2"`。
- **`style":"v2`**：`app.json:31` 存在。`style:v2` 主要影响**原生内置组件**（如 `button`）的默认样式增强。当前仅 `welcome-overlay.wxml:6` 使用了原生 `<button>`，且其样式因 P1-1 未正确套用，与 `v2` 叠加后表现为原生默认外观——**修复 P1-1 后即正常**，`style:v2` 本身可保留。
- **结论**：TDesign 维度**无问题**；`style:v2` 保留合理，仅需在修复 P1-1 时一并确认原生按钮观感。

---

## 6. Skyline 兼容性专项核对

逐项检查（结论均基于“若启用 Skyline”的前瞻判断，因当前 `skylineRenderEnable:false` 全部非现网问题）：

| 组件 | scroll-view | worklet | WebView-only 废弃 API | 结论 |
|------|-------------|---------|----------------------|------|
| welcome-overlay | 否（短内容，固定弹层，无需） | 无 | 无 | ✅ 兼容 |
| chip | 否 | 无 | 无 | ✅ |
| match-badge | 否 | 无 | 无 | ✅ |
| mini-drink-visual | 否 | 无 | 无 | ✅ |
| page-shell | **否（`.body` 无 scroll-view）** | 无 | 无 | ⚠️ Skyline 下页面不可滚（P2-4） |
| prep-sheet | **清单区无 scroll-view** | 无 | 无 | ⚠️ 长配方溢出（P2-4） |
| more-conditions | ✅ `<scroll-view scroll-y>` | 无 | 无 | ✅ Skyline 友好 |

- 全组件**未使用 `worklet`**，未出现 Skyline 不支持的 WebView-only 模式（无 `wx.createIntersectionObserver` 旧用法、`animation` 旧属性等）。
- `position: fixed` 在 Skyline 受支持（`welcome-overlay.wxss:1`、`prep-sheet.wxss:1`、`more-conditions.wxss:1`、`page-shell.wxss:5` 的 `.nav`），无兼容问题。

---

## 7. 组件契约质量

| 组件 | properties | observer/default | triggerEvent 事件 | detail 形状 | slots/externalClasses |
|------|-----------|------------------|-------------------|-------------|------------------------|
| welcome-overlay | visible/title/body/cta（均带 type+value） | 无 observer（合理，纯展示+单动作） | `close` | 无 detail | 无 |
| chip | label/selected/disabled（type+value） | 用 `this.data.disabled` 守卫 | `tap` | `{label}` | 无 |
| match-badge | text（type+value） | — | 无 | — | 无 |
| mini-drink-visual | glass/c1/c2（type+value） | — | 无 | — | 无 |
| page-shell | title/showBack/tab（type+value） | `attached` 生命周期计算安全区变量 | `back`（仅 showBack 时触发） | 无 detail | 默认 slot + 具名 `nav-extra` |
| prep-sheet | visible/name/recipe/steps/prepTime（type+value） | 无 observer（visible 由 wx:if 控制） | `start` / `close` | 无 detail | 无 |
| more-conditions | visible/scene/acidPref/baseSel（type+value） | `observers.visible`、`observers.baseSel` 实时重算 | `apply` / `close` | `apply:{scene,acidPref}` | 无 |

**跨文件隐含耦合约核（已读宿主 wxml 核实一致）：**
- `welcome-overlay` → `discover.wxml:65-71` `bind:close="onCloseIntro"` ✓
- `more-conditions` → `filter.wxml:40-47` `bind:apply="onMoreApply"` / `bind:close="onMoreClose"` ✓
- `prep-sheet` → `detail.wxml:116-124` `bind:start="onPrepStart"` / `bind:close="onPrepClose"` ✓
- `page-shell` → `detail.wxml:1` `bind:back="onBack"`（仅详情页传 `show-back`）✓；其余页 `tab="{{true}}"` ✓
- `chip` → `filter.wxml:9-17` `bind:tap="onChipTap"`、`library.wxml:36-42` `bind:tap="onBaseTap"` ✓

**契约总体评价**：properties 规范（带 type/默认值），事件名/`detail` 形状清晰且宿主绑定一一对应；唯一缺陷是 `chip` 事件名 `tap` 与原生同名（P2-1）。组件未使用 `externalClasses`（全部样式内聚，符合“全程序化、零位图”定位）。

> **建议补充（非缺陷）**：对 `more-conditions` 的 `apply` 事件可在组件注释里书面固化 `detail` 结构（`{scene:string[], acidPref:string}`），避免后续宿主误用；目前靠代码可读，未见文档化契约文件。

---

## 8. 死代码清单

逐组件扫描未用 properties、未用 methods、未用 data 字段、未用 wxml 绑定、未用 import、遗留 `console.log`、注释掉的大块代码、未用 wxss 类——**7 个组件内均无死代码**。具体核实：

- **welcome-overlay**：`visible/title/body/cta` 全在 wxml 绑定；`onStart` 绑定 `:6`。无 console / 无注释块 / 无未用类。
- **chip**：`label/selected/disabled` 全绑定；`onTap` 绑定 `:4`。无死代码。
- **match-badge**：`text` 绑定 `:2`；无 methods。无死代码。
- **mini-drink-visual**：`glass/c1/c2` 绑定 `:1`（插值进 class 与 inline style）；无 methods。无死代码。
- **more-conditions**：`SCENES`/`ACID` 常量、4 个 properties、`data.sceneList/acidList/applyCount`、`observers.visible/baseSel`、全部 methods（`resetFromProps`/`recomputeApply`/`onSceneTap`/`onAcidTap`/`onReset`/`onApply`/`onClose`/`noop`）均被引用；`noop` 用于 `:3` `catchtap="noop"`（阻止 mask 点击冒泡关闭，属于必要占位，非死代码）；3 个 import 均被使用。无 console / 无注释块 / 无未用类。
- **page-shell**：`title/showBack/tab` 绑定；`styleVars` 绑定 `:2`；`computeSafe`/`onBack` 均调用。无死代码。
- **prep-sheet**：5 个 properties、`onStart`/`onClose`/`noop`（`noop` 用于 `:3` catchtap）均用。无死代码。

> **说明**：本报告“死代码”指组件**内部**未引用项。需区分的是“双 `.ts`/`.js` 冗余产物”（见第 9、10 节）——那是**提交冗余**而非运行期死代码，当前运行以编译后的 `.js` 为准且逻辑一致。

---

## 9. 复用与重复（详见 P2-2 / P2-3）

- **Bottom Sheet 脚手架重复**：`more-conditions` 与 `prep-sheet` 的 mask/sheet/吸底 footer/safe-area 几乎逐行相同 → 建议抽共享 `<bottom-sheet>` 基础组件或公共 wxss。
- **chip 复刻**：`more-conditions` 以 `.mc-chip` 内联复刻了 `chip` 组件能力 → 建议复用 `<chip>`。
- **其余组件**：`mini-drink-visual` 在 `detail`/`library`/`favorites`/`discover` 多页一致复用（props `glass/c1/c2` 一致），复用良好；`page-shell` 在 5 个页面统一顶栏，复用良好；`match-badge` 在 `discover`/`detail` 复用良好。

---

## 10. `.ts` / `.js` 双源分叉核实

- **方法**：对 7 个组件逐一 `diff <name>.ts <name>.js`。
- **结论**：**无逻辑分叉**。所有差异均为编译形态差异：
  - TS 类型注解被剥离（`v: boolean`、`: string[]`、`: any` 等）；
  - `import {x} from '...'` 在含依赖的组件编译为 `const x = require('...')`（`more-conditions.js:8-10`、`prep-sheet.js:8-10`）；
  - 缩进/换行格式差异；
  - 含 import 的组件 `.js` 带 `Object.defineProperty(exports,"__esModule",{value:true})` 包裹（`more-conditions.js:2`、`prep-sheet.js:2`），无 import 的组件（welcome-overlay/chip/match-badge/mini-drink-visual/page-shell）`.js` 仅为 `"use strict"; Component({...})`——此为 tsc 对“无导出文件”的标准输出，属**预期行为**，非分叉。
- **风险（埋雷，非现网缺陷）**：7 个组件同时提交 `.ts` 与编译 `.js`。二者当前一致，但属于**维护期双源**：一旦仅改 `.ts` 未重新编译、或误改 `.js`，运行期将以 `.js` 为准产生静默分叉。建议：将编译产物 `.js` 加入 `.gitignore`（或配置 `miniprogram` 构建输出到独立目录），源码仅保留 `.ts`。

---

## 11. 埋雷 / 风险总览

| 编号 | 风险 | 严重度 | 状态 | 位置 |
|------|------|--------|------|------|
| R1 | 组件用全局类却未 `addGlobalClass` → 静默样式失效（CTA 按钮错版） | **P1** | 现网触发 | welcome-overlay (.ts:1-13 / .wxml:4-6) |
| R2 | `chip` 自定义事件名 `tap` 与原生同名，语义混淆 | P2 | 可用但有隐患 | chip.ts:12 / filter.wxml:16 / library.wxml:41 |
| R3 | 两个 Bottom Sheet 脚手架重复，易漂移 | P2 | 维护风险 | more-conditions.wxss / prep-sheet.wxss |
| R4 | `more-conditions` 复刻 `chip`（`.mc-chip`） | P2 | 一致性风险 | more-conditions.wxml:11-30 / .wxss:63-77 |
| R5 | Skyline 启用后 `page-shell`/`prep-sheet` 内容不可滚 | P2 | 未来风险（当前 Skyline 关闭） | page-shell.wxml:10-12 / prep-sheet.wxml:9-14 |
| R6 | 双 `.ts`/`.js` 提交冗余，存在未来分叉隐患 | P2 | 维护风险（当前一致） | 7 组件各一对文件 |
| R7 | `style:"v2"` + 原生 `<button>` 观感冲突 | P3 | 随 P1-1 一并修复 | app.json:31 / welcome-overlay.wxml:6 |

---

## 12. 优化建议清单（优先级排序）

1. **【必修】** 修复 R1：`welcome-overlay` 补 `options:{addGlobalClass:true}`（或在本地 wxss 补 `.start` 的 Amber 背景）。发布前必验 CTA 按钮观感。
2. **【建议】** 抽共享 `<bottom-sheet>` 组件或公共 wxss，统一 `more-conditions`/`prep-sheet`（R3）。
3. **【建议】** `more-conditions` 复用 `<chip>` 组件，删除 `.mc-chip`（R4）。
4. **【建议】** `chip` 事件 `tap` 重命名为 `select`/`change`，同步 2 处宿主绑定（R2）。
5. **【建议】** 将组件 `.js` 编译产物 `.gitignore`，仅保留 `.ts`（R6）。
6. **【前瞻】** 规划 Skyline 时给 `page-shell` 内容区、`prep-sheet` 清单补 `scroll-view`（R5）。
7. **【文档】** 为 `more-conditions` `apply` 等事件书面固化 `detail` 契约（形状已在代码中，建议落到组件头注释或组件契约文档）。

---

*审计完成：所有结论均经逐文件读源码核实，未修改受审计源码；本报告为只读审计产物。*
