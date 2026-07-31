# 调酒灵感小程序 · 框架与构建架构审计报告

- **审计范围**：框架与构建架构（app.json / tsconfig / project.config.json / 双源真相 / 组件样式隔离 / Skyline 就绪度 / 包体积）
- **审计对象**：`/Users/conrad/WorkBuddy/调酒灵感小程序/miniprogram/`
- **审计日期**：2026-07-14
- **方法**：逐文件读取核实 + 用 `npx typescript@5.4.5` 对当前 `.ts` 重编译到临时目录，与在树 `.js` 逐对 diff（字节级 + 去注释/去空白归一化 + 手工核验 12 个差异文件）
- **约束**：对受审计源码只读，未修改 `miniprogram/` 下任何文件；报告仅写入 `audit/`

---

## 一、概述

本项目为原生微信小程序 + TypeScript（编译为 JS）。经核实，**几乎每个源文件都存在 `.ts` 与 `.js` 双份**——这是本审计的首要疑似埋雷点。结论如下：

1. **`.js` 是提交进仓库的编译产物（陈旧风险），而非手工维护副本。** 证据链：
   - `tsconfig.json` 设置 `"noEmit": false` 且无 `outDir`/`rootDir`（`miniprogram/tsconfig.json:13`，且全文无 `outDir`）→ tsc 会把 `.js` 输出到源码树内，与 `.ts` 并列。
   - 在树 `.js` 是标准 CommonJS + `esModuleInterop` 产物：`Object.defineProperty(exports, "__esModule", { value: true });` + `require(...)`（如 `miniprogram/custom-tab-bar/index.js:2-3`）。
   - **25 对 `.ts/.js` 完美 1:1 镜像**（无孤儿 `.ts`、无孤儿 `.js`），手写副本几乎不可能如此规整。
2. **但这些 `.js` 未被任何自动化流程保障，且实际由与当前 `tsconfig` 不一致的工具链生成** → 它是"未受管 / 潜在陈旧"的构建产物，是架构级埋雷。

主包体积 556K（< 2MB 达标），但 `.ts` 85.4KB + `.js` 79.7KB 同源双份，存在体积冗余与混淆风险。组件样式隔离存在**真实 P1 视觉缺陷**（见下）。

---

## 二、严重问题（P0 / P1）

### 【P0】双源真相：`.js` 为未受管构建产物，存在"源码改而产物不改"的系统性风险

**证据（file:line）**

- `miniprogram/tsconfig.json:13` `"noEmit": false`，且全文**无 `outDir`** → 编译产物输出进源码树（与 `.ts` 同目录）。这是双份文件的根因。
- 环境中**无 `tsc`**（全局与 `node_modules` 均无；`which tsc` 为空）→ 本地无法自动重编译。
- 仓库根 `package.json` 的 `scripts` 仅有 `validate / sync:catalog / test:cri`（目录根 `package.json`），**无任何小程序 TS 构建脚本**；`package.json` 自身是 Node-only catalog 工具，明确声明 "not imported by the WeChat mini-program runtime"。
- `miniprogram/project.config.json` 无 TS 编译钩子（`"useCompilerPlugins": false`，无 `compileHooks`/build 步骤）→ 完全依赖开发者在微信开发者工具中手动触发 TS 编译并手动提交 `.js`。
- **重编译比对（硬证据）**：用 `tsc@5.4.5` 以当前 `tsconfig` 重编译全部 `.ts`，得到 25 个 `.js`；与在树 `.js` 逐对 diff：
  - 21/25 字节级不一致；仅 4/25 完全一致（`tokens.js`、`custom-tab-bar/index.js`、`filter.js`、`more-conditions.js`）。
  - 进一步**去注释 / 去 `"use strict"` / 去空白归一化**后：13/25 一致、12/25 仍分叉。
  - 对 12 个分叉文件逐个人工核验（见 `audit` 方法），**差异 100% 为编译器产物风格**：`let`/`const` ↔ `var`、扩展运算符 ↔ `Object.assign({}, x)`、`exports.x = void 0` 提升顺序、`"use strict"` 位置、注释行、模板字符串 ↔ 字符串拼接、对象成员顺序。**未发现任何改变运行时行为的逻辑分叉。**
- **工具链不一致的确证**：在树 `.js` 为 **ES5 风格**（`var`、`Object.assign`、箭头函数降为 `function`），而当前 `tsconfig.json:3` `"target": "ES2018"` 会保留 `let`/`const` 与原生扩展运算符。说明在树 `.js` 由**更低 target（或微信开发者工具默认 ES5）编译器**生成，并非用当前 `tsconfig` 编译。
- **mtime 旁证**（非 git，仓库非 git）：`pages/filter/filter.ts` 修改于 `2026-07-11 12:15:59`，而其 `filter.js` 停留在 `2026-07-11 02:08:43`（早约 10 小时）；`pages/discover/discover.ts` 与 `discover.js` 仅差 4 秒，但内容已分叉（见模板↔拼接）。说明编辑 `.ts` 后未必重新编译 `.js`。

**影响**：微信运行时只加载 `.js`，`.ts` 不参与运行。一旦 `.ts` 被修改而 `.js` 未重编译，线上运行的是**陈旧代码**，且静默无报错。当前 25 个 `.js` 经核验行为等价，但**无任何机制保证未来继续等价**。

**建议**：见第五节。核心是把 `.js` 从"提交进仓库的源"改为"构建产物"（CI/开发者工具自动生成，不入库）。

---

### 【P1】组件 styleIsolation 默认 `isolated`，但 4 个组件 + custom-tab-bar 依赖 app.wxss 全局类且未声明 `addGlobalClass`

**依据（审计准则 #2）**：自定义组件默认 `styleIsolation: "isolated"`，app.wxss 全局工具类不会穿透进组件；若组件使用全局类，必须在 `Component` options 声明 `addGlobalClass: true`（或 `styleIsolation: "apply-shared"`），否则全局样式**静默失效**。

**核实方法**：对每个组件提取其 wxml 使用的类名，与其自身 `.wxss` 定义的类名取差集，再与 `app.wxss` 全局类集相交。结果：

| 组件 | 依赖的 app.wxss 全局类（未在本地 .wxss 定义） | 后果 |
|---|---|---|
| `custom-tab-bar/index.wxml` | `safe-bottom`（`app.wxss:127`） | 底部安全区 `padding` 静默失效（刘海屏机型适配缺失） |
| `components/more-conditions` | `t-section, t-sub, btn-secondary, btn-primary` | 标题层级 / 次级按钮 / 主按钮样式失效 |
| `components/prep-sheet` | `kicker, t-h2, t-sub, t-body, btn-primary, btn-secondary` | Sheet 标题（衬线大字号）、引导文案、开始/稍后按钮（琥珀底色、圆角、居中）全部失效 → 视觉破损最严重 |
| `components/welcome-overlay` | `serif, t-body, btn-primary` | 欢迎文案与按钮样式失效 |

**安全（样式自包含，不依赖全局类）**：`chip`、`match-badge`、`mini-drink-visual`、`page-shell` —— 这些组件的 wxml 所用类均在自身 `.wxss` 中定义（`components/chip/chip.wxss`、`components/page-shell/page-shell.wxss` 等），无此问题。

**根因**：所有 7 个自定义组件 + `custom-tab-bar` 的 `.json` 均只有 `"component": true` / `"usingComponents": {}`，**无任何 `styleIsolation` / `addGlobalClass` 声明**（如 `miniprogram/custom-tab-bar/index.json:1-5`、`miniprogram/components/prep-sheet/prep-sheet.json:1-5`）。

**影响**：在 `isolated` 默认模式下，上述 4 组件内部元素拿不到 app.wxss 的 `.btn-primary` / `.t-*` / `.kicker` / `.serif` / `.safe-bottom`，表现为按钮无底色/无圆角、标题无字号层级、安全区缺失——纯静态可判定为样式缺陷（建议以开发者工具实机二次确认，因不同基础库版本对 app.wxss 穿透的边界略有差异）。

---

### 【P1】tsconfig target（ES2018）与在树 `.js` 实际产物（ES5 风格）不一致 → 工具链漂移

**证据**：`miniprogram/tsconfig.json:3` `"target": "ES2018"`，但重编译外的在树产物普遍使用 `var`、`Object.assign`、箭头→`function`（如 `miniprogram/utils/context-store.js:6-8` `var context = {}; var pendingReroll = false;` 对应 `.ts` 的 `let`；`:10` `Object.assign({}, context)` 对应 `.ts` 的 `{ ...context }`）。重编译（ES2018）则保留 `let`/原生扩展运算符。

**影响**：
1. 当前在树 `.js`（ES5）运行正常，但一旦有人用当前 `tsconfig` 重新编译，会产出与在树截然不同的 `let`/`const`/箭头产物，产生巨大、令人困惑的 diff，并可能误以为源码被改动。
2. **`let`/`const` 在循环 + 闭包中的降阶陷阱**：若 `.ts` 在 `for (let/const ...)` 内使用异步/闭包捕获变量，ES5 产物降为 `var` 后会发生经典的"循环闭包共享变量"行为差异。当前代码未见此类用法，但工具链不一致使该风险长期存在。

**建议**：统一工具链——要么把 `tsconfig.target` 改为与产物一致的 ES5（若有意兼容老基础库），要么确认开发者工具用 ES2018 重编译并重新入库；二者必须一致。

---

## 三、中等问题（P2）

### 【P2】tsconfig 关闭类型安全，typings 全 `any`
- `miniprogram/tsconfig.json:5` `"strict": false`、`miniprogram/tsconfig.json:6` `"noImplicitAny": false`。
- `miniprogram/typings/index.d.ts:3-8` 将 `wx / Page / Component / App / getApp / getCurrentPages` 全部声明为 `any`。
- **影响**：对微信 API 与生命周期无任何类型检查，拼写错误、参数错误只能在运行时暴露；`strict:false` 还放过 `null`/`undefined` 误用。代码质量与可维护性受损（与项目"零外部依赖、程序化"的严谨取向不符）。

### 【P2】project.config.json 安全/发布配置欠妥
- `miniprogram/project.config.json:8` `"urlCheck": false`：关闭请求域名白名单与 HTTPS 校验（仅开发期可取）。**生产上传前应置 `true`**，否则易遗漏未配置合法域名的线上请求失败。
- `miniprogram/project.config.json:18` `"uploadWithSourceMap": true`：上传 source map，生产可关闭以减小体积并避免源码泄露。
- `miniprogram/project.config.json:36` `"libVersion": "3.0.0"`、`miniprogram/project.config.json:37` `"appid": "wx05cd471b1fb7a7f7"` 正常。

### 【P2】app.json `"style": "v2"` 存在但项目未用 TDesign
- `miniprogram/app.json:31` `"style": "v2"`。审计准则引用的 TDesign 指引（要求移除 `style:v2`）**不适用**——全树 `grep "tdesign"` 零命中（`miniprogram/` 无任何 tdesign 导入）。
- 但 `v2` 仍会与自定义组件样式产生交互：在 `isolated` + 无 `addGlobalClass` 时，原生组件（如 `button`）的 `v2` 默认样式可能与自定义 `.wxss` 预期冲突（尤其 `prep-sheet` 用 `<view>` 模拟按钮、未用原生 `button`，影响有限，但属潜在不确定性源）。

### 【P2】app.ts 字体加载为占位未接线
- `miniprogram/app.ts:24-27` `loadFonts()` 中 `url: ''`（Noto Serif/Sans SC 均为空），`if (!f.url) return;` 直接跳过 → 字体实际未加载。
- 设计上是有意占位（注释说明生产替换 CDN 地址），`app.wxss:18-24` 已用系统字体打头兜底，不影响布局。但属于"未就绪"项，发布前需补真实 CDN 地址，否则 Hero/Drink Name 的衬线观感在非 Songti 设备降级。

---

## 四、优化建议（P3 / 架构改进）

### 【P3】Skyline 就绪度：当前未启用，迁移未就绪
- `app.json` **无 `"renderer": "skyline"`、`"componentFramework": "glass-easel"`** → 当前为默认 WebView 渲染器。这是项目有意选择（设计冻结未启用 Skyline），非误配，但需留存注记。
- **Skyline 迁移阻塞点**：
  1. **滚动**：全树仅 `components/more-conditions/more-conditions.wxml` 使用 `scroll-view`（2 处）；其余页面（discover/detail/filter/library/favorites）均依赖**页面级滚动**。Skyline 下页面默认不滚动，必须用 `scroll-view` 包裹可滚动内容 → 5 个页面需改造。
  2. **动画**：全树 `grep "worklet"` 零命中 → 无 Skyline worklet 动画；若迁移需将交互动画改为 worklet/SharedValue。
  3. 启用需同步在 `app.json` 加 `"renderer":"skyline"` + `"componentFramework":"glass-easel"`，并确保所有页面用 `scroll-view`。当前**不就绪**。

### 【P3】双份 `.ts/.js` 的体积与混淆风险
- 主包 556K（达标），但 `.ts` 85.4KB 与 `.js` 79.7KB 同源双份。`project.config.json:3-6` `packOptions.ignore` 为空 `[]`，`.ts` 可能被一并上传（取决于开发者工具是否识别为未用文件）；`uploadWithSourceMap:true` 进一步增加体积。
- 建议：在 `packOptions.ignore` 中加入 `*.ts`（或改为不入库 `.js`、由 CI 生成），并用 `.gitignore`/工具配置明确"源码=`.ts`，产物=`.js`不入库"。

### 【P3】sitemap 全量 allow
- `miniprogram/sitemap.json:3-6` 全页 `allow`。生产可按需收紧（仅放行真实页面），非紧急。

### 【P3】globalData 轻量可接受
- `miniprogram/app.ts:6-8` `globalData` 仅 `favorites: []`，`onLaunch` 从 `wx.getStorageSync('favorites')` 恢复。`app.ts:13` `Array.isArray(fav)` 有防御。`globalData` 仅作收藏的中转，未与多 store（utils/*-store.ts）耦合过度，架构清爽，无问题。

---

## 五、死代码 / 构建产物清单

**全部 25 个在树 `.js` 均为提交进仓库的编译产物（双份于 `.ts`）：**

```
app.js                                    utils/context-store.js
custom-tab-bar/index.js                    utils/make-flow.js
components/chip/chip.js                    utils/drinks-fallback.js
components/match-badge/match-badge.js      utils/catalog-adapter.js
components/mini-drink-visual/...js         utils/behavior.js
components/more-conditions/...js           utils/drinks.js
components/page-shell/page-shell.js        utils/filter-store.js
components/prep-sheet/prep-sheet.js        utils/filter.js
components/welcome-overlay/...js          utils/storage.js
pages/detail/detail.js                     utils/tokens.js
pages/discover/discover.js                 utils/ui-bus.js
pages/favorites/favorites.js
pages/filter/filter.js
pages/library/library.js
```

- 其中 **4 个与当前 `.ts` 重编译字节级完全一致**（`tokens.js`、`custom-tab-bar/index.js`、`filter.js`、`more-conditions.js`）。
- 其余 **21 个字节级分叉**（差异均为编译器产物风格 / 注释 / 成员顺序；经归一化 + 人工核验，无逻辑分叉）。
- `miniprogram/typings/index.d.ts` 为最小占位声明（全 `any`），非死代码但是类型安全的"空壳"。

> 注：上述 `.js` 在微信运行时是**实际执行文件**，并非无用文件；称其为"死代码"仅指"不应作为源码入库、应由构建生成"。真正的未用文件需逐页面/组件 trace，本次未在框架范围内深究。

---

## 六、风险 / 埋雷总结

| # | 风险 | 等级 | 触发条件 | 当前是否已爆发 |
|---|---|---|---|---|
| 1 | `.js` 与 `.ts` 不同步，运行时跑陈旧产物 | P0 | 改 `.ts` 后未重编译 `.js` 即提交/发布 | 未爆发（当前行为等价），但**无机制阻止未来爆发** |
| 2 | 工具链不一致：tsconfig=ES2018，产物=ES5 风格 | P1 | 用当前 tsconfig 重编译 → 巨大 diff + 潜在 let/const→var 闭包陷阱 | 未爆发 |
| 3 | 4 组件 + tabbar 依赖全局类却 `isolated` | P1 | 实机渲染即暴露样式缺失 | **疑似已爆发（需实机确认）** |
| 4 | typings 全 `any` + strict 关闭 | P2 | 微信 API 误用只能在运行时发现 | 持续低风险 |
| 5 | `urlCheck:false` / sourcemap 上传 | P2 | 生产环境域名未配置 / 源码泄露 | 配置风险 |
| 6 | Skyline 未就绪（页面级滚动） | P3 | 若启用 Skyline | 未触发（当前 WebView） |
| 7 | 双份 `.ts/.js` 体积/混淆 | P3 | 打包上传 | 轻微 |

**一句话结论**：双源陷阱的真实形态是"**陈旧且未受管的编译产物**"——当前 25 个 `.js` 行为上与 `.ts` 等价（差异全为编译器风格），但项目**没有任何构建自动化**（无本地 tsc、无构建脚本、无编译钩子），`.js` 由开发者手动编译后入库，工具链还不一致；一旦 `.ts` 演进而 `.js` 漏编译，线上将静默运行陈旧逻辑。建议将 `.js` 移出源码管理、改为 CI/开发者工具生成，并立即为 4 个组件补 `addGlobalClass` 修复样式缺陷。
