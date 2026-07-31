# 调酒灵感小程序 · 代码审计报告总览（Executive Summary）

- **审计日期**：2026-07-14
- **审计对象**：`/Users/conrad/WorkBuddy/调酒灵感小程序/miniprogram/`（原生小程序 + TypeScript，v3.2.6 冻结稿）
- **审计方式**：5 个独立 subagent 并行、各自干净上下文窗口、对源码**只读**；分别覆盖「框架与构建 / 组件 / 页面与跨页接口 / 工具与数据层 / 路线图合规」。已调用你指定的三个 skill（wechat-miniprogram / tdesign-miniprogram / skyline）作为审计准则。
- **配套详报**：`audit/01~05-*.md`（本文件为跨报告汇总与优先级索引）

---

## 0. 一句话结论

**代码质量整体良好、架构清晰、路线图 100% 合规（Phase D 等四条红线 P0 零违例）；但存在 1 个系统性 P0 埋雷（`.ts`/`.js` 双源无构建自动化保障）和若干 P1 级「静默失效」缺陷（组件样式、filter-store 边界、make_complete 双计、mood 标签漂移）。这些大多不崩溃、但会静默产生错误行为或错误视觉——正是你担心的「埋雷 / 接口错乱」集中区。**

---

## 1. 严重度总览（跨 5 份报告）

| 等级 | 数量 | 关键项 |
|---|---|---|
| **P0（系统性）** | 1 | 双源 `.ts`/`.js` 无构建自动化、随时可能分叉（当前未爆发） |
| **P1（功能/视觉缺陷）** | 6 | welcome-overlay 样式失效、filter-store 边界不清×3、make_complete 双计、mood 标签漂移、BASE_SPIRITS 缺清酒、新手友好恒空 |
| **P2（脆弱/隐患）** | 8 | storage 魔法串、ui-bus 未清理、tabbar 隐藏无兜底、无需专业工具死分支、5分钟内漏匹配、双源冗余、tokens 重复、strict 关闭 |
| **P3（优化）** | 4 | Skyline 未就绪、sitemap 全开、packOptions、typings 全 any |
| **Roadmap** | 合规 | P0 零违例；唯一缺口是用户侧真机运行时验收尚未执行 |

---

## 2. 系统性埋雷（P0）：双源 `.ts` / `.js`

**这是全审计报告最高优先级问题，五份报告一致点名。**

- **事实**：几乎所有源文件都存在 `.ts` 与 `.js` 双份（25 对）。源真相为 `.ts`；`.js` 是编译产物（Agent A 经重编译 diff 判定为「提交进仓库、未受管」；Agent D 据文件头注释判定为「须手工同步的镜像」——**两种解读指向同一风险**）。
- **致命点**：环境无本地 `tsc`、根 `package.json` 无小程序构建脚本、`project.config.json` 的 `useCompilerPlugins:false` 且无编译钩子 → **没有任何自动化保证 `.ts` 改后 `.js` 同步重编译**。微信运行时只加载 `.js`。
- **当前状态**：5 个 agent 逐对核对，**当前 25 对 `.js` 与 `.ts` 逻辑一致（0 处分叉）**，行为等价。但**无任何机制阻止未来分叉**——一旦只改 `.ts` 漏编译 `.js`，线上静默跑陈旧逻辑，且无报错。
- **工具链漂移**：`tsconfig` target=ES2018，但在树 `.js` 是 ES5 风格（`var`/`Object.assign`），重编译会产生巨大 diff，并存在 `let/const→var` 循环闭包隐患。
- **修复（必修）**：二选一——
  1. 开启 `project.config.json` 的 TS 编译插件（`useCompilerPlugins:true` + 构建钩子），并把 `.js` 加入 `.gitignore` / `packOptions.ignore`；或
  2. 明确「源码=`.ts`，产物=`.js`不入库」，由 CI/开发者工具统一生成。

---

## 3. P1 级缺陷清单（按影响排序）

| # | 问题 | 位置 | 影响 | 来源 |
|---|---|---|---|---|
| P1-a | `welcome-overlay` 用全局类（`.serif/.t-body/.btn-primary`）却未声明 `addGlobalClass` → **首屏「开始」CTA 按钮渲染成原生默认外观（错版）** | `welcome-overlay.ts:1-13` / `.wxml:4-6` | 可见视觉错误 | 02 |
| P1-b | `make_complete` 行为统计双计：既有 `incrementMakeComplete` 又有 `recordEvent` 内隐式 +1 → `makeCompleteCount` 每杯 +2；页面显示 `before+1` 与存储错位，连带污染口味洞察 `established` 阈值与 discover 文案 | `detail.ts:174,176` + `behavior.ts:312-314` | 静默统计/文案错误 | 04 |
| P1-c | `filter-store.appliedFilter` 多写一读、混写，无字段所有权契约（核心「接口错乱/边界不清」） | `filter-store.ts` + `discover/filter/library` | 跨页筛选状态不清 | 03 |
| P1-d | Filter 页对 `collection` 维度盲区：`onApply` 强制 `collection:''`，会**静默清空** library/discover 设定的精选集 | `filter.ts:164` | 用户筛选静默丢失 | 03 |
| P1-e | library 中 `feels/conds/scene/acidPref` 来自 filter-store 却**无任何 UI 体现**，列表被静默收窄 | `library.ts:55-62` | 用户困惑 | 03 |
| P1-f | Mood 标签 taxonomy 漂移：Discover 暴露「微醺/治愈」6 按钮，canonical `moodTags` 仅 4 标签 → **2/6 心情按钮静默失效回退轮转**；且 fallback 快照仍含 `微醺/治愈`，导致 canonical/fallback 行为不一致 | `discover.ts:34-41` + `catalog-adapter.ts:54,187` + `drinks-fallback.ts:219,249` | 1/3 心情按钮「假装工作」 | 04 |
| P1-g | `BASE_SPIRITS` 缺「清酒」→ sake-sour 永远无法被基酒 chip 命中 | `drinks.ts:48` | 数据枚举漂移 | 04 |
| P1-h | 筛选「新手友好」依赖 `quickFacts` 文案子串，canonical 8 杯无一含 → **勾选即 0 结果** | `filter.ts:30` | 筛选恒空 | 04 |

---

## 4. 接口错乱 / 边界不清（重点回应你的担忧）

你最担心的「接口不清楚 / 接口错乱」集中在这两块，结论如下：

1. **filter-store 是最大病灶（P1-c/d/e）**：`appliedFilter` 由 discover / filter / library 三页各自写不同字段、仅 library 读，且 Filter 页从不读自己写的状态、还强制清空 `collection`。推荐修复：在 `filter-store.ts` 顶部用注释固化「非 base 维度仅 Filter 维护；base/collection 仅 Library 维护；discover 仅整体设 collection」，并在 library 顶部增加「已应用筛选：X·Y ✕」的可视化摘要。
2. **make_complete 写入双路径（P1-b）**：`makeCompleteCount` 的「单一事实源」被破坏（专用 API + recordEvent 隐式加分并存）。必须收敛到唯一写入点。
3. **storage key 总体健康**：favorites 全读写点一致使用 `FAV_KEY`（事实源成立）；唯一脆弱点是 `app.ts:13` 用魔法串 `'favorites'` 而非复用 `FAV_KEY`（当前值一致，属「错乱前态」，P2）。未发现「一处写 A、另一处读 B」的真实静默丢失。
4. **跨页通信拓扑干净**：navigation query 契约闭合；ui-bus 仅 1 用途无孤儿事件；组件 triggerEvent 与宿主 bind 全部一一对应（仅 `chip` 事件名 `tap` 与原生同名，P2 异味）。
5. **既往 3 处标记全部已修复**：ISS-02（filter→library 传参）、G.31（filter import）、Phase C gate（make_complete 幂等 / preparation_open·make_start 拆分）均已不复现。

---

## 5. 死代码清单（全项目汇总）

| 范围 | 死代码 / 冗余 | 位置 | 说明 |
|---|---|---|---|
| 组件（7 个） | **零内部死代码** | — | Agent B 逐组件核实，无未用 property/method/data/import/类 |
| 页面 | `library.data.total` | `library.ts:31` | wxml 用 `{{list.length}}` 而非 `{{total}}`，从未引用 |
| 工具 | `TOKENS` | `tokens.ts:3` | 导出但无任何 import（与 `app.wxss` 重复两套色值） |
| 工具 | `clearContext` | `context-store.ts:21` | 导出无调用方 |
| 工具 | `getStats` / `getDrinkStat` | `behavior.ts:250,254` | 仅内部使用，无外部调用 |
| 工具 | `drinkMatchesFilter` 的 export | `filter.ts:14` | 仅本文件使用，可去 export |
| 工具 | 多余 `"use strict";` | `context-store.ts:4` | TS 源不该有，提示该 `.ts` 可能由 `.js` 反推 |
| 工具 | `GlassType.'mug'` | `drinks.ts:31` | 预留未用成员 |
| 逻辑死分支 | 「无需专业工具」恒真 | `filter.ts:31` | `return true` 对每杯放行，无筛选效果（P2） |
| 构建产物 | 25 个 `.js` | 全树 | 非运行期死代码（实为运行时文件），但**不应作为源码入库** |

> 结论：**业务代码死代码极少**，主要「冗余」来自双源 `.js`；真正的可清理项是上表 utils 几个未用导出 + 1 个死分支 + `library.total`。

---

## 6. ⚠️ 子报告冲突 · 需你复核

**`addGlobalClass` 归属存在 Agent A 与 Agent B 的矛盾，需你拍板：**

- **Agent A（框架审计）** 判定 `prep-sheet`、`more-conditions`、`welcome-overlay`、`custom-tab-bar` 四个**均未声明** `addGlobalClass`，依赖全局类会静默失效。
- **Agent B（组件审计）** 逐文件核实后判定：仅 **`welcome-overlay` 缺失**（其 `.ts` 无 `options`）；`prep-sheet.ts:4` 与 `more-conditions.ts:14` **已正确声明 `options:{addGlobalClass:true}`**。

**我的裁决**：以 Agent B 的组件级逐文件核实为准（它读了 `.ts` 的 `options` 字段，比 Agent A 仅看 `.json` 更深）。**确认真实修复项 = `welcome-overlay` 一处**；`prep-sheet`/`more-conditions` 已合规。`custom-tab-bar` 的 `.safe-bottom` 全局类依赖（Agent A 提出）仍建议实机复核一次。建议修复 `welcome-overlay` 后，在开发者工具真机确认首屏 CTA 按钮观感。

---

## 7. Roadmap 合规结论（独立 Agent E）

- **P0 零违例**：Phase D 红线（仅设计、未批准实现）经全树 Grep 实证——无 `rank`/`.sort(`/`preferenceProfile`/`warmHero`/排序/偏好画像实现。`evidenceScore`（`drinks.ts:84`）经核实为 B6 口味洞察**定性阈值文案**，非排序/画像，不构成违规。
- **AI Visible Once / Zero Asset / Design Freeze** 三条红线全部守住（AI 仅首启 overlay 一次；miniprogram 零位图；v3.2.6 五屏冻结结构完好）。
- **无偏离**：每阶段严格「实现完成→STOP→待用户验收/授权→下一阶段」；无「声称完成但代码缺失」、无「已实现却不在计划」。
- **唯一实质缺口（最高交付风险）**：**用户侧真机 / DevTools 运行时验收尚未执行**（Phase B/C Joint + CRI）。所有 Node/Mock 证据（26/26、27/27）≠ Runtime Verified。这是沙箱无法驱动模拟器的能力边界，属 roadmap 既定「待用户」边界，**非项目偏离**。→ 下一步关键动作即在开发者工具跑通验收清单。

---

## 8. 优化优先级行动清单

### 🔴 P0（必修，发布前）
1. **双源治理**：开启 TS 编译插件 + 将 `.js` 产物 `.gitignore` / `packOptions.ignore`；统一 `tsconfig.target` 与产物 ES 版本。（01 / 04）

### 🟠 P1（功能/视觉缺陷，建议发布前修）
2. `welcome-overlay` 补 `options:{addGlobalClass:true}`（或本地补 `.start` Amber 背景），修复首屏 CTA 错版。（02）
3. 收敛 `makeCompleteCount` 单一写入路径，消除 `make_complete` 双计。（04）
4. 固化 `filter-store` 字段所有权契约 + library 增加「已应用筛选」可视化摘要 + Filter 页保留/呈现 `collection`。（03）
5. 决策并修复 mood 标签 taxonomy（UI 与 canonical 对齐；清洗 fallback 的 `微醺/治愈`）。（04）
6. `BASE_SPIRITS` 增加「清酒」（或改为由 `DRINKS` 动态派生）。（04）
7. 「新手友好」改为结构化字段（如 `difficulty<=1`），去除对 `quickFacts` 文案依赖。（04）

### 🟡 P2（脆弱/隐患）
8. `app.ts` 复用 `FAV_KEY` 常量替代魔法串 `'favorites'`。（03/04）
9. 删除 `filter.ts`「无需专业工具」恒真死分支，或实现真实判定。（04）
10. 「5分钟内」改用结构化 `estimatedMinutes` 比较（mojito 漏匹配）。（04）
11. `custom-tab-bar` 在 `detached` 取消 ui-bus 订阅；`more-conditions` 补 `setTabBarHidden(false)` 兜底。（03）
12. `chip` 事件 `tap` 重命名为 `select`；统一 `feels` 映射常量。（02/03）
13. `tokens.ts` 与 `app.wxss` 设计令牌单一真相；清理未用导出（TOKENS/clearContext/getStats）。（04）
14. 开启 `strict` + 补全 typings（当前全 `any`；`filter.ts` 改 `import type { Drink }`）。（01/04）

### 🟢 P3（前瞻优化）
15. Skyline 迁移评估：当前未启用且未就绪（页面级滚动缺 `scroll-view`），若启用需改造 5 页 + `page-shell`/`prep-sheet`。（01/02）
16. `sitemap.json` 按需收紧；`packOptions.ignore` 排除 `.ts`；`project.config.json` 生产置 `urlCheck:true`、关 `uploadWithSourceMap`。（01）
17. 抽共享 `<bottom-sheet>` 组件，统一 `more-conditions`/`prep-sheet`，并让 `more-conditions` 复用 `<chip>` 删除 `.mc-chip`。（02）

---

## 9. 报告索引

| 文件 | 范围 | 主角 |
|---|---|---|
| `audit/00-executive-summary.md` | 本汇总 | 跨报告优先级 |
| `audit/01-framework-build-audit.md` | 框架/构建/双源/包体积/Skyline 就绪 | 双源 P0、tsconfig |
| `audit/02-component-audit.md` | 7 组件契约/样式隔离/TDesign/Skyline/复用 | welcome-overlay 样式、Sheet 重复 |
| `audit/03-page-interface-audit.md` | 5 页面 + 跨页通信/store 边界 | filter-store 接口错乱 |
| `audit/04-utils-data-audit.md` | utils + data 层契约/事件信封/数据漂移 | make_complete 双计、mood 漂移 |
| `audit/05-roadmap-compliance-audit.md` | roadmap/计划/红线核查 | Phase D 合规、待真机验收 |

*全部报告均为只读审计产物，未修改 `miniprogram/` 下任何源码。*
