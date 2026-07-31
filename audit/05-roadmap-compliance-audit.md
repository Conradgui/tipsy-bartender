# 调酒灵感小程序 · 路线图合规审计报告

> **审计对象**：`/Users/conrad/WorkBuddy/调酒灵感小程序/`
> **审计角色**：独立项目路线图合规审计师（只读核查，仅本文件落盘于 `audit/`）
> **审计日期**：2026-07-14
> **审计口径**：以 `.workbuddy/plans/`、`docs/phase-c0-taxonomy-catalog-contract/`、`audit/../.workbuddy/memory/MEMORY.md` 为计划基准；以 `miniprogram/` 实际代码为事实基准。代码层面的「声称完成 / 未实现 / 越界」均以 Grep + 文件实测为准。

---

## 0. 审计结论摘要（TL;DR）

| 核查项 | 结论 | 严重级 |
|---|---|---|
| 路线图整体推进 | 在轨，无漂移。所有「未完成」项均为「待用户真机验收 / 待授权」的既定边界，非偏离 | — |
| Phase D 红线（仅设计、未批准实现） | **合规**。全树无 ranking / 排序 / 偏好画像 / Warm Hero 实现 | P0 通过 |
| AI Visible Once | **合规**。AI 文案仅出现于首启 Welcome Overlay（受 `hasSeenIntro()` 控制一次） | P0 通过 |
| Zero Asset | **合规**。miniprogram/ 无任何位图 / 真实图片，Hero 全程序化渐变 | P0 通过 |
| Design Freeze（v3.2.6 五屏） | **合规**。5 屏结构完整冻结；CRI 属「出码工程微调」例外且已验证 UI 等价 | P1 通过 |
| 最高交付风险 | **用户侧真机 / DevTools 运行时验收尚未执行**（Phase B/C Joint + CRI），全部 Node/Mock 证据不等于 Runtime Verified | 风险提示 |

**P0 红线零违例。** 项目未偏离 roadmap；无「声称完成但代码缺失」或「已实现却不在计划」的情形（CRI 属既定 C.1A→Pilot→CRI 路径）。

---

## 1. 路线图梳理（阶段图谱）

### 1.1 阶段时间线（据 MEMORY.md §项目总路线图 + 各 plan 文档）

| 阶段 | 内容范围 | 计划状态 | 实际代码状态 |
|---|---|---|---|
| 设计 v3.2（Phase 1/2） | DS v3.2 + 发现/详情两屏 + 资料库/收藏/筛选三屏 | ✅ Design Freeze @ v3.2.6 | miniprogram/ 5 屏齐备 |
| Phase 3 出码 | 原生小程序 / TS / 组件化 / 程序化 Hero | ✅ 已交付（50 文件） | `miniprogram/` 全树 |
| Phase 3.5 Runtime Acceptance | Node 26/26 + ISS-01/02 缺陷清单 | ✅ 证据齐 / 待真机 | 见 runtime-qa-issuelist |
| Phase A Runtime Lock | 收藏单一事实源 / 事件信封 / ID 去重 / make_complete 幂等 | ✅ CLOSED（2026-07-10 23:45） | `behavior.ts/.js` 单键 Schema v1 |
| Phase B Behavior Foundation | storage hotfix + Cold/Warm 阈值 | ✅ 实现完 / 待真机 | `behavior.ts`（`isColdUser`、Migration） |
| Phase C Interaction（B1–B10 + Hero B+） | Quick Pref Sheet / Filter 修复 / Gate Audit | ✅ 实现完 / 待真机 | `discover/detail/filter/library/favorites.ts` + `context-store/filter-store` |
| Phase B/C Joint Runtime Verification | checklist + Gate Audit（STOP 于 Phase D 前） | ✅ Gate 完成 / 待真机 | `phase-bc-joint-runtime-verification-checklist.md` |
| C.1A Taxonomy & Catalog Contract（设计） | 模块化 Canonical 契约 / 4 值 desiredState / 8 杯 draft 迁移 | ✅ 契约 APPROVED（R2） | `docs/phase-c0/*` + `data/`（Node/Mock） |
| Catalog Research Pilot（C.1A 首批） | 8 杯 evidence-based → approved | ✅ COMPLETE（2026-07-13） | `data/catalog.v1.json`（8 approved） |
| CRI Canonical Runtime Integration | catalog→runtime 唯一事实源 + adapter/guard/fallback | ✅ 实现完 / Node 27/27 + C.1A 27/27 / **待 DevTools 验收** | `catalog-adapter.ts` + `miniprogram/data/catalog.v1.json` |
| ——— 当前位置 ——— | | | |
| DevTools Runtime Verification | 用户真机验证 5 屏无回归 | ⏳ 待用户 | — |
| Coverage-Gap Expansion Batch 01 | 扩到 ~30 杯 | ⏳ 待授权 | — |
| Coverage Audit | 合集/基酒/风味覆盖审计 | ⏳ 待授权 | — |
| C.1B | 目录/资料库增强（Match Tier / 扁平化筛选） | ⏳ 待授权 | 未实现（符合 NOT APPROVED） |
| Phase D Recommendation | Ranking / Warm Hero / Preference Profile | 🚫 NOT APPROVED | 未实现（符合红线） |

### 1.2 关键阶段门（Gate）语义

- **Phase A 封板（2026-07-10）**：STOP，等待明确批准进 Phase B。
- **Phase B / C 实现完成**：各自标 `IMPLEMENTATION COMPLETE / PENDING RUNTIME VERIFICATION`，**不自动进下一阶段**（见 `phase-b-storage-runtime-hotfix.md` §0、§13、§16）。
- **Phase B/C Pre-Runtime Gate Audit（2026-07-11）**：完成代码门禁，**STOP，提交联合验收清单**，待用户真机回填后升 RR。
- **C.1A / C.0-R2 契约轮**：全部 O-1~O-5 + P-1~P-5 APPROVED，但 **STOP 等用户批准实现计划**；C.1A 明确「Runtime Unchanged by Design」（零 Runtime 侵入）。
- **Phase D**：全周期 **NOT APPROVED / DESIGN ONLY**；任何 Ranking / Warm Hero / Preference Profile 实现需用户另行明确批准。
- **CRI**：实现完成，**STOP 不自动进 Expansion**；后续固定顺序 = CRI → Expansion → Coverage Audit → C.1B → Phase D。

**判断**：项目在每一道 Gate 均执行了 STOP，且下一道阶段的启动都依赖「用户真机验收 / 用户授权」，符合 roadmap 的边界纪律。**无证据显示任何 Gate 被擅自跨越。**

---

## 2. 各阶段实现核对（计划 / 代码 / 结论）

> 方法：计划来自 `.workbuddy/plans/` 与各文档；代码事实来自 miniprogram/ 全树 Grep + 抽样 Read。

### 2.1 Phase A — Runtime Lock

| 计划要求（phase-a-runtime-lock.md） | 代码事实 | 结论 |
|---|---|---|
| R8 移除 `matchPct` / 匹配 % | 全树 Grep `matchPct\|匹配 \d+%` = **No matches**（`miniprogram/`）；`pickMatchCopy` 仅定性文案 | ✅ 合规 |
| R6 `lazyCodeLoading` | `app.json:32` `"lazyCodeLoading": "requiredComponents"` | ✅ 合规 |
| R4 无弃用 `getSystemInfo` | Grep `getSystemInfo\|getSystemInfoSync` = **No matches**；系统信息集中于 `page-shell` 用 `wx.getWindowInfo()` | ✅ 合规 |
| R9/R2 组件样式隔离 | `prep-sheet.ts` / `more-conditions.ts` 均声明 `addGlobalClass: true`（MEMORY §WeChat 组件样式隔离红线） | ✅ 合规 |
| R1/R10 Action Row / Completion 语义 | `discover.wxml` / `detail.wxml` Primary/Secondary 层级 + 完成态非交互 Status | ✅ 合规（待真机回填） |

### 2.2 Phase B — Behavior Foundation

| 计划要求（phase-b-behavior-foundation.md / phase-b-storage-runtime-hotfix.md） | 代码事实 | 结论 |
|---|---|---|
| BF1 行为存储层（LocalStorage，单键 Schema v1） | `behavior.ts:46` `BEHAVIOR_SCHEMA_VERSION=1`；`loadBehaviorStore` 校验 + Migration（`behavior.ts:118` 起） | ✅ 合规 |
| BF2 埋点（8 类事件，ID 去重） | `behavior.ts:108` `recommendation_impression` 走 `presentationId` 去重；`behavior.ts:104` `detail_view` 走 `navigationEntryId` 去重；事件信封 `eventId/sessionId/timestamp`（`behavior.ts:296` 起） | ✅ 合规 |
| BF3 制作完成计数 + 会话内幂等 | `detail.ts:160` `make_start` 带 `mixSessionId`；`detail.ts:176` `make_complete` 带 `correlationId`；`makeCompleted` 守卫 max 1 | ✅ 合规 |
| BF4 / BF5 可见信号（已调 N 次 / Match 文案，禁 %） | `drinks.ts:84` 仅 `evidenceScore`（见 §3.3 定性）；`behavior.ts` `pickMatchCopy` 三态文案，无数字 | ✅ 合规 |
| BF 红线（不写 preference-profile / 不写 Phase D 算法 / Hero Warm Flag Off） | Grep `preferenceProfile\|buildProfile\|rank\|warmHero` = **No matches**；`isColdUser` 阈值仅定义未激活 Warm 路径 | ✅ 合规 |
| Hotfix：脏数据不崩溃 | `behavior.ts:131` `isPlainObject` 守卫；`recordEvent` 经 `getStore()` 归一化（`behavior.ts:280` 起） | ✅ 合规 |

### 2.3 Phase C — Interaction（B1–B10 + Hero B+ Cold Mode）

| 计划要求（phase-c-interaction-implementation.md） | 代码事实 | 结论 |
|---|---|---|
| B1 详情来源返回 | `detail.ts:75` 读 `navigationEntryId`；`page-shell.ts` `triggerEvent('back')` | ✅ 合规 |
| B2 Library 状态恢复 | `library.ts:99` `onShow` 保留 `query` | ✅ 合规 |
| B3 Base Spirit 单选 | `filter.ts` / `library.ts` 单选逻辑（基酒互斥） | ✅ 合规 |
| B4 Mood 一键原地推荐（非排序） | `discover.ts:192` 注释「Stage-1 候选生成（非排序/非推荐算法）」；`generateForMood` 原地刷新 | ✅ 合规 |
| B5 / B9 pendingReroll + mood 高亮 | `discover.ts:122` 消费 `consumePendingReroll`；`discover.ts:127` 恢复 `ctx.mood` | ✅ 合规 |
| B6 Favorites Insight（Evidence Maturity） | `drinks.ts:68` `buildInsight()`；`established = repeatCount>=1 && evidenceDrinkCount>=2`（`drinks.ts:88`，符合 Gate Audit §10） | ✅ 合规 |
| B7 Mixing 上一步 + 退出确认 | `detail.ts` `onPrevStep` / `onExitRequest` / `onExitConfirm` | ✅ 合规 |
| B8 Filter Session 保留 + 清除全部 | `filter-store.ts` `draft` 单例；`filter.ts` `onClearAll` | ✅ 合规 |
| B10 Library 页脚「换一批心情 →」 | `library.ts` `onMoodDiscover` → switchTab discover | ✅ 合规 |
| Hero B+ Cold Mode Quick Preference Sheet | `discover.ts:141` `onOpenQuickPref`；`discover.wxml:73` 底部弹层；`discover.ts:164` 写入 `recommendationContext`（不污染 filterState） | ✅ 合规 |
| C1 `context-store` / C2 `filter-store` | `context-store.ts`（recommendationContext 单例）/ `filter-store.ts`（draft 单例），两独立内存单例 | ✅ 合规 |
| 红线（不写 Ranking / Preference Profile / Warm Hero） | Grep `.sort(\|rank\|preferenceProfile\|warmHero\|personaliz` = **No matches** | ✅ 合规 |

### 2.4 Phase B/C Joint Runtime Verification（Gate）

| 计划要求（phase-bc-joint-runtime-verification-checklist.md） | 代码事实 | 结论 |
|---|---|---|
| 文档修正历史矛盾（Hero QPS 属 Phase C，非 Phase D 禁止列） | 清单 §0.1–§0.3 已删除旧矛盾表述 | ✅ 合规 |
| `isColdUser()===false ≠ Warm Hero` | `discover.ts:177` 仅「Returning User Copy」复用 reroll，无 Preference Profile 计算 | ✅ 合规 |
| STOP 于 Phase D 前，代码冻结 | 无 Phase D 代码（见 §3）；`recommendationContext` 仅 `{mood,feel}` | ✅ 合规 |
| 待用户真机验收（B-4/5/6 + C-1~C-10 + G-1~G-5） | 清单未回填 ✅，状态仍为 PENDING | ⏳ 待用户（符合设计） |

### 2.5 C.1A Taxonomy & Catalog Contract + Catalog Research Pilot

| 计划要求 | 代码 / 数据事实 | 结论 |
|---|---|---|
| C.1A 契约轮（设计，零 Runtime 侵入） | `docs/phase-c0/*` 6 份设计文件；`c1a-foundation-report.md` 确认 `miniprogram/` 零改动（C1A-ROLLBACK-2） | ✅ 合规 |
| Pilot：8 杯 evidence-based approved | `data/catalog.v1.json` 存在，`grep -c 'reviewStatus.*approved' = 8`；`miniprogram/data/catalog.v1.json` 副本同样 8 approved | ✅ 合规 |
| 来源层级（IBA / Punch / Liquor.com） | MEMORY §来源权威性层级（用户 2026-07-13 确认） | ✅ 合规 |
| 用户裁决冲突已同步 runtime | CRI §7.1：mojito 45ml / old-fashioned 威士忌 / sake-sour 治愈→独处，已落入 `drinks.ts` + `drinks.js` | ✅ 合规 |

### 2.6 CRI — Canonical Runtime Integration

| 计划要求（canonical-runtime-integration-report.md） | 代码事实 | 结论 |
|---|---|---|
| catalog 设为 runtime 唯一事实源 | `drinks.ts` 改加载链 `buildDrinks` + `FALLBACK_DRINKS`；`catalog-adapter.ts` `adaptDrink` | ✅ 合规 |
| 单向同步副本 `miniprogram/data/catalog.v1.json` | 副本存在，8 approved，与 `data/` 同序同 ID | ✅ 合规 |
| Guard（canonicalGuard → adapter → legacyGuard）+ Fallback | `catalog-adapter.ts:261` canonicalGuard；`:266` legacyGuard；`drinks-fallback.ts` 8 杯快照 | ✅ 合规 |
| Storage / behavior 零迁移 | `catalog-adapter` / `drinks-fallback` 不 require `storage`/`behavior`（`CRI-STORAGE-1/2`）；`storage.ts/.js`、`behavior.ts/.js` 文件未改 | ✅ 合规 |
| 测试 27/27 + C.1A 27/27（Node/Mock） | 报告 §4 结论 | ✅ 合规（待 DevTools 验收） |

### 2.7 Phase C.1 IA Audit（设计 / 实现未批准）

| 计划要求（phase-c1-taxonomy-filter-ia-audit.md） | 代码事实 | 结论 |
|---|---|---|
| AUDIT ONLY / IMPLEMENTATION NOT APPROVED / Code Freeze | 文档明确「不修改 TS/JS/WXML/WXSS/Drink 数据/事件/Storage」；Grep 显示 `MOODS` 仍含「微醺」「治愈」（旧 6 标签），即 C.1B 的标签收敛**尚未实施** | ✅ 合规（按设计未实施） |
| STOP 等用户拍板 H 中 5 项决策 | 文档 §H 列出 治愈 / 龙舌兰 / 清酒缺口 / 更多条件 / 目标 IA 五项开放决策，未代用户决定 | ✅ 合规 |

### 2.8 Phase D — Recommendation（DESIGN ONLY）

| 计划要求 | 代码事实 | 结论 |
|---|---|---|
| 禁止 Ranking / Warm Hero / Preference Profile 计算 / Match % / LLM | 全树 Grep 见 §3，**零违规实现** | ✅ **P0 合规** |
| 仍 NOT APPROVED | 无任何 Phase D 入口代码 | ✅ 合规 |

---

## 3. Phase D 红线核查（含 Grep 证据）

> 红线条文（任务书 + MEMORY.md）：**Phase D 仅设计、未批准实现。严禁任何 ranking / 按偏好或分数排序 / warm hero / preference profile 计算泄漏进代码。**

### 3.1 检索词与结果（miniprogram/ 全树，`.ts/.js/.wxml/.wxss/.json`）

| 检索词 | 命中情况 | 判定 |
|---|---|---|
| `rank` / `ranking` | **No matches** | ✅ 无排序算法 |
| `.sort(`（数组排序） | **No matches** | ✅ 无候选列表排序 |
| `preferenceProfile` / `buildProfile` / `personaliz` | **No matches** | ✅ 无偏好画像计算 |
| `warmHero` | **No matches** | ✅ 无 Warm Hero |
| `score` | 仅 `drinks.ts:84` `evidenceScore`（见 §3.3） | ⚠️ 非违规（定性，非排序/画像） |
| `recommend` | `recommendation_impression` / `recommendation_swap`（事件名）、`recommendationContext`（内存单例）、`recommendationFeatures`（catalog 数据字段名） | ✅ 均为 Phase B/C 已批准遥测 / 上下文，非 Phase D 算法 |
| `profile` | 仅 `catalog-adapter.ts:150-162` 的 `sensoryProfile` / `recommendationFeatures` **数据结构字段名**（来自 C.1A 契约，非运行时偏好画像计算） | ✅ 非 preference profile |
| `warm` | `behavior.ts:268-269` Cold/Warm 阈值注释；`discover.ts:177` "Warm 用户跳过两问"（Returning User 文案，复用 reroll） | ✅ 阈值定义 + Returning Copy，Warm Hero 未实现 |
| `preference` | **No matches** | ✅ 无偏好计算 |

### 3.2 关键代码点逐项核验

1. **`discover.ts:177`「直接推荐（Warm 用户跳过两问；复用当前 context.mood，无则循环 recPool）」**
   - 证据：`discover.ts:82` `heroPh` 由 `isColdUser()` 二选一；`onQpSkip`（`discover.ts:177` 上下文）仅跳过两问、复用已有 mood 生成候选。
   - 判定：此为「Returning User Copy」（Evidence-Available State），**无 Preference Profile 计算、无 Ranking**，完全符合 `phase-bc-joint-runtime-verification-checklist.md` §0.4 的命名澄清（`isColdUser()===false ≠ Warm Hero 已实现`）。**不越界。**

2. **`behavior.ts:268-269` Cold/Warm 阈值**
   - 证据：`// Cold/Warm 阈值（hero-adaptive-state-v1）：集中管理，禁止硬编码散落。`；`cold = 从未调成任何一杯 且 收藏 < 2`。
   - 判定：阈值仅用于选 Hero 文案，**Warm 自适应推荐路径未激活**（MEMORY §Phase D 明确）。**不越界。**

3. **`recommendation_impression` / `recommendation_swap` 事件**（`behavior.ts:13-14`、`discover.ts:111/274/290`）
   - 判定：属 Phase B/BF2 埋点遥测（仅记录用户实际看到的推荐，禁 Exposure Bias），非推荐算法。**允许。**

4. **`recommendationContext`（context-store.ts）**
   - 判定：仅存 `{mood, feel}`，与 `filterState` 严格隔离（`phase-bc-joint-runtime-verification-checklist.md` §2）。**允许，属 Phase C。**

### 3.3 关于 `evidenceScore`（drinks.ts:84）的定性

```ts
// drinks.ts:84
const evidenceScore = favCount + madeCount + repeatCount * 2;
// drinks.ts:105
if (evidenceScore <= 2) { return { label: '刚开始有一点线索', ... }; }
```

- **它是什么**：Phase C B6「Favorites Insight Evidence Maturity」的复合证据阈值，用于在 *两档 emerging 子文案*（「刚开始有一点线索」vs「口味轮廓正在成形」）之间做**文案选择**，**不参与任何酒款排序、不累积偏好画像、不输出分数给用户**（文案明确「不提杯数，避免 Decorative Precision」，见 `drinks.ts:95`）。
- **它与 Phase D 红线的区别**：Phase D 禁止的是「按偏好或分数对推荐候选排序 / 个性化打分 / Warm Hero / Preference Profile」。`evidenceScore` 既不排序候选，也不为推荐服务，仅驱动收藏洞察卡的三档定性文案——这正是 `phase-c-interaction-implementation.md` §3.3 明确允许的「B6 仅按 Evidence Maturity 文案」。
- **与 Gate Audit §10 一致性**：`established` 门槛 `repeatCount>=1 && evidenceDrinkCount>=2`（`drinks.ts:88`）与 `phase-c-interaction-implementation.md` §7 §10 完全一致；6 收藏 0 调成 → emerging（已 node 验证修正）。
- **结论**：**不构成 Phase D 违规。**
- **建议（非红线问题）**：变量名 `evidenceScore` 含 "Score" 字样，易在现代代码审查中被误读为评分机制。建议后续重命名为 `evidencePoints` / `evidenceWeight` 以消除歧义（纯命名卫生，不影响合规）。

### 3.4 Phase D 红线最终判定

**P0 — 通过。** 全树无 ranking / 排序 / 偏好画像 / Warm Hero / Match % 实现。所有带 `recommend`/`warm`/`profile` 字样的命中，均为 Phase B/C 已批准且文档明确许可的遥测事件、内存上下文单例或 C.1A 契约数据结构字段名，与 Phase D 禁项无交集。

---

## 4. 其余三条红线核查（AI Visible Once / Zero Asset / Design Freeze）

### 4.1 AI Visible Once

> 红线条文（MEMORY.md 红线 A）：常规页面文案不出现「AI/智能/算法」字样，由 Bartender 人格承载；**AI 在单一关键节点（引导页）明确出现一次**（AI Visible Once）。

| 核查点 | 证据 | 结论 |
|---|---|---|
| AI 文案唯一出现处 = 首启 Welcome Overlay | `welcome-overlay.ts:4` `title: { value: 'AI Bartender' }`；`welcome-overlay.wxml:1`「首次启动引导（AI Visible Once）」；`discover.ts:74-75` `introTitle:'AI Bartender'` / `introBody:'选一个今晚的状态，我会帮你挑一杯，并告诉你为什么。'`，经 `discover.wxml:65-71` 的 `<welcome-overlay>` 渲染 | ✅ |
| 仅出现一次（受存储门控） | `discover.ts:119` `if (!hasSeenIntro()) this.setData({ showIntro: true })`；`hasSeenIntro()` 读 `wx.getStorageSync('hasSeenIntro')` | ✅ |
| 常规页面不标 AI/智能/算法 | Grep `AI\|智能\|算法\|artificial intelligence` 于 `.wxml` = 仅注释（`welcome-overlay.wxml`、`discover.wxml` 注释）；`.ts/.js` 中仅 `discover.ts:74` introTitle（喂给 overlay）与 `detail.wxss:120` 的 CSS 注释 `/* AI 摘要卡 */` | ✅ |
| 不伪装自由 NL / 不伪装 LLM | Welcome Overlay 文案「选一个今晚的状态，我会帮你挑一杯」= 结构化兜底，不宣称自由聊天（符合战略决策 B） | ✅ |

**注意（非违规，卫生项）**：`detail.wxss:120` 的 `/* AI 摘要卡 */` 是开发者 CSS 注释，对应 class 为 `.summary-card`，实际渲染 `{{summary}}`（人格化文案，无 "AI" 字）。该注释不向用户可见，但建议在清理语义时改为 `/* 摘要卡 */` 以免后续维护误读。**不构成用户侧红线违例。**

**判定：P0 — 通过。**

### 4.2 Zero Asset

> 红线条文（MEMORY.md）：全程序化 Hero（SVG/CSS 渐变），不引入位图/真实图片。

| 核查点 | 证据 | 结论 |
|---|---|---|
| miniprogram/ 内无位图文件 | `find miniprogram -type f \(*.png/*.jpg/*.jpeg/*.gif/*.webp/*.bmp/*.svg\)` = **空** | ✅ |
| 无 `<image>` 标签引用本地资源 | Grep `<image` 于 `*.wxml` = **No matches** | ✅ |
| 无 background 位图引用 | Grep `background-image\|background:url` 于 `*.wxss` = **No matches** | ✅ |
| Hero / Mini Drink Visual 程序化 | `discover.ts:96` 用 `LIQUID[d.liquid]` 的 `c1/c2` 渐变；`mini-drink-visual` 组件（Highball/Rocks/Coupe 三型）程序化杯型 | ✅ |

**判定：P0 — 通过。**

### 4.3 Design Freeze（v3.2.6 五屏）

> 红线条文（MEMORY.md）：五屏（发现/详情/筛选/资料库/收藏）于 v3.2.6 冻结；除出码阶段必要的工程微调外，不再进行开放式视觉 Review。

| 核查点 | 证据 | 结论 |
|---|---|---|
| 五屏结构完整 | `app.json:2-8` 五 page 注册（discover/detail/filter/library/favorites）+ `custom-tab-bar`（4 tab） | ✅ |
| 冻结后无开放式视觉改动 | 计划内「待执行」的视觉改动均属 NOT APPROVED / 待授权（C.1B 标签收敛、更多条件合并均未实施）；Grep 确认 `MOODS` 仍含「微醺/治愈」（旧 6 标签）→ C.1B 未动，符合 Code Freeze | ✅ |
| CRI 属「出码工程微调」例外 | CRI 仅改数据加载链（catalog→adapter→DRINKS），UI 组件/页面/交互**零改动**（`canonical-runtime-integration-report.md` §1 未触碰清单）；parity 验证 UI 等价（CRI-PARITY 3/3 PASS） | ✅ 在例外范围内 |
| 组件样式隔离红线维持 | `prep-sheet` / `more-conditions` 已 `addGlobalClass: true`（Phase A 收口） | ✅ |

**判定：P1 — 通过（在例外边界内）。** 设计冻结未被开放式视觉改动突破；CRI 的目录接入属于 roadmap 既定且已验证 UI 等价的工程微调。

---

## 5. 偏离与风险

### 5.1 路线图偏离核查

- **项目是否漂移？** **否。** 每一阶段均按 roadmap 顺序推进，且每道 Gate 都执行了 STOP（Phase A 封板、Phase B/C Gate Audit STOP、C.1A STOP、CRI STOP）。下阶段启动依赖用户验收/授权。
- **计划内未完成项**：全部为「待用户真机验收 / 待用户授权」的既定边界项——
  - Phase B/C Joint Runtime Acceptance（B-4/5/6 + C-1~C-10 + G-1~G-5）——**待用户真机回填**（设计如此，非偏离）。
  - CRI DevTools Runtime Verification——**待用户真机**（设计如此）。
  - Coverage-Gap Expansion / Coverage Audit / C.1B / Phase D——**待授权 / NOT APPROVED**（设计如此）。
- **计划之间矛盾？** 未发现实质矛盾。历史曾有一处表述矛盾（旧文档将「Hero Quick Preference Sheet」误列入 Phase D 禁止列），已在 `phase-bc-joint-runtime-verification-checklist.md` §0.3 **显式删除并澄清**——该能力属 Phase C 已批准已实现范围。文档已自洽。
- **「声称完成但代码缺失」？** 未发现。Hero B+ Quick Pref Sheet、CRI、B1–B10、Gate Audit 等声称项均在 `miniprogram/` 有对应实现（见 §2）。
- **「已实现却不在任何计划」？** 未发现。CRI 属既定 C.1A→Pilot→CRI 路径（`MEMORY.md` §后续固定顺序 1. CRI ✅）；所有 miniprogram 组件/页面均能在 Phase 3 出码 / Phase A / B / C 计划中找到归属。

### 5.2 数据 / 目录路线图一致性

- **Phase C.1A 产出 `catalog.v1.json`（8 approved）**：✅ `data/catalog.v1.json` 与 `miniprogram/data/catalog.v1.json` 均 8 approved，ID 同序（whiskey-sour, gin-tonic, mojito, cosmopolitan, old-fashioned, tom-collins, whiskey-highball, sake-sour）。
- **运行时按契约正确使用**：✅ `catalog-adapter.adaptDrink` 确定性映射（primaryBaseSpirit→中文、glass→Visual、liquid fallback、collectionIds[0]→collection、flavor 五维 1-2→弱/3→中/4-5→强、moodTags 旧 6 标签映射），与 C.1A 契约一致；guard 双闸挡坏数据；fallback 8 杯快照 ID 对齐。
- **与 docs/phase-c0 契约有无漂移**：
  - CRI §7.1 记录 4 处**设计内内容差异**（mojito 45ml / old-fashioned 威士忌 / whiskey-highball 弃微醺 / sake-sour 治愈→独处），均经 C1A-ADAPTER-5 / CRI-PARITY 验证且 ID 不变——属 C.1A 既定证据校正，**非契约漂移**。
  - `moodTags` 仍用旧 6 标签（含微醺/治愈），**未**采用 C.1A 契约的 4 值 desiredState（热闹/安静）映射——这是**有意对齐 Discover 页 6 按钮**（`canonical-runtime-integration-report.md` §3.2 明确「不用 C.1A 4 标签映射，避免破坏 4/6 按钮匹配」）。属 C.1B 范畴的已知待办，**非契约漂移，但属未决项**。
  - `body` 维度在 runtime 仍为 null（draft 阶段 C.1A 决策），不参与 Soft Match——符合契约。

### 5.3 最高交付风险

| 风险 | 等级 | 说明 / 缓解 |
|---|---|---|
| **R1 用户侧真机验收未执行** | 🔴 高 | Phase B/C Joint Acceptance + CRI DevTools 验收均 Pending 用户回填。所有 Node/Mock 证据（26/26、27/27、27/27）**不等于 Runtime Verified**。Mini-program 真实运行依赖微信基础库/模拟器，沙箱内无法驱动。→ 下一步关键决策点即在 DevTools 跑通 5 屏无回归。 |
| **R2 catalog 副本同步纪律** | 🟡 中 | `miniprogram/data/catalog.v1.json` 是单向生成副本；若改 `data/` 后未跑 `npm run sync:catalog`，runtime 用旧副本（仍是 8 杯，但滞后）。`canonical-runtime-integration-report.md` §7.2 建议接 pre-build 钩子。 |
| **R3 5981ms 命名** | 🟢 低 | 该值仅为 Post-Hotfix Clean Launch Observation（非 T0/T1 基线），禁止当作性能基线重构（hotfix §15）。 |
| **R4 C.1B 开放决策未决** | 🟢 低 | Phase C.1 IA Audit §H 五项（治愈/龙舌兰/清酒缺口/更多条件合并/目标 IA）仍待用户拍板；符合 STOP，非偏离。 |
| **R5 `evidenceScore` 命名歧义** | 🟢 低 | 见 §3.3，功能合规但建议重命名以消除审查误读。 |

---

## 6. 全局判断与建议

### 6.1 全局判断

**项目在轨，路线图合规，四条关键红线（Phase D 仅设计 / AI Visible Once / Zero Asset / Design Freeze）全部守住，P0 零违例。**

证据链闭合：
- 阶段推进严格遵循「实现完成 → STOP → 待用户验收/授权 → 下一阶段」的 Gate 纪律；
- Phase D 红线经全树 Grep 实证无 ranking/排序/偏好画像/Warm Hero 实现；
- AI 文案仅于首启 Welcome Overlay 出现一次（受 `hasSeenIntro` 门控）；
- miniprogram/ 零位图，Hero 全程序化渐变；
- v3.2.6 五屏冻结结构完好，CRI 属已验证 UI 等价的工程微调例外；
- 数据路线图（C.1A 8 approved → CRI runtime 接入）ID/内容一致，无契约漂移。

**唯一实质性缺口**是用户侧真机 / DevTools 运行时验收尚未执行（Phase B/C Joint + CRI）。这是沙箱环境能力边界所致（无法 headless 驱动模拟器），属 roadmap 既定「待用户」边界，**非项目偏离**。

### 6.2 建议（按优先级）

1. **【关键】在微信开发者工具执行 Phase B/C Joint Runtime Acceptance + CRI DevTools 验收清单**（依据 `phase-bc-joint-runtime-verification-checklist.md` §3–§6 与 `canonical-runtime-integration-report.md` §8），逐项回填 ✅ 后再升 RR / 推进 Expansion。这是当前唯一阻塞「在轨→已验证」的环节。
2. **CRI 副本同步加 pre-build 钩子**（或文档固化 `改 data/ → npm run sync:catalog → 重建` 流程），杜绝副本滞后风险（R2）。
3. **清理语义歧义（低风险）**：
   - `drinks.ts:84` `evidenceScore` → 建议重命名为 `evidencePoints`（R5）；
   - `detail.wxss:120` 注释 `/* AI 摘要卡 */` → 建议改 `/* 摘要卡 */`（4.1 卫生项）。
4. **推进顺序严守 MEMORY §后续固定顺序**：CRI ✅ → Coverage-Gap Expansion Batch 01（~30 杯）→ Coverage Audit → C.1B → Phase D（仍 NOT APPROVED）。**任何 Phase D 实现必须经用户另行明确批准**，不在本审计范围内预先推进。
5. **C.1B 五项开放决策**（Phase C.1 IA Audit §H）待用户拍板后，再实施标签收敛 / 更多条件合并 / 基酒缺口修复——属既定 STOP 边界内的下一步，非紧急。

---

## 附录 A：本次审计使用的 Grep 命令与关键命中

| 目的 | 命令（miniprogram/） | 结果 |
|---|---|---|
| Phase D 违禁词 | `rank\|score\|preference\|profile\|sort\|warm\|recommend`（含 `.sort(`、`rank`、`preferenceProfile`、`warmHero`、`personaliz`） | 见 §3.1/§3.2 |
| AI/智能/算法 用户可见文案 | `AI\|智能\|算法` 于 `.wxml` | 仅注释；可见 AI 仅 welcome-overlay |
| Zero Asset | `find` 位图扩展名 / `<image` / `background:url` | 全空 |
| 旧红线残留 | `matchPct\|匹配 \d+%\|getSystemInfo\|getSystemInfoSync` | 全空 |

## 附录 B：核心文件:行号证据索引

- Phase D 阈值/事件：`behavior.ts:13-14, 108, 268-269`；`discover.ts:111, 177, 274, 290`
- B6 Insight：`drinks.ts:68-115`（尤其 `:84` `evidenceScore`、`:88` `established`）
- AI 唯一节点：`welcome-overlay.ts:4`；`discover.ts:74-75, 119`；`discover.wxml:65-71`
- Zero Asset：`discover.ts:96`（LIQUID 渐变）；组件 `mini-drink-visual`
- Design Freeze：`app.json:2-8, 32`；`prep-sheet.ts`/`more-conditions.ts`（`addGlobalClass`）
- CRI：`catalog-adapter.ts:261, 266`；`drinks-fallback.ts`；`miniprogram/data/catalog.v1.json`（8 approved）
- 数据与契约：`data/catalog.v1.json`（8 approved）；`canonical-runtime-integration-report.md` §7.1

---

*本报告由独立审计师基于只读核查生成，未修改任何项目源码，仅落盘于 `audit/05-roadmap-compliance-audit.md`。*
