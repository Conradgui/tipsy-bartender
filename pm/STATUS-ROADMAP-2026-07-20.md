# 调酒灵感小程序 · 项目状态与 Roadmap（基线日 2026-07-20）

> 本文档是项目唯一事实基线（Single Source of Truth）。所有排期、风险、决策均以本文为准。
> 旧 `audit/`（07-14）已过时，详见风险 R2，不再作为决策依据。
> 维护：AI PM。复核：每次重大变更后独立 Agent 交叉校验。

---

## 0. 一句话结论

代码已完成 30 杯酒、5 屏 + 自定义 TabBar 的全部功能开发，**红线全守、无已知崩溃**。当前**唯一上线阻塞是真机 Runtime Verification 从未执行**（风险 R1）；另一项主要管理风险是**决策/文档基线停留在 07-14 的旧状态**——旧 `audit/` 报告仍描述 8 杯与已修复缺陷，无法反映 30 杯现状（风险 R2），以及 C.1B 五项为决决策待拍板。

---

## 1. 开发状态总览（RAG）

| 维度 | 状态 | 说明 |
|---|---|---|
| 功能开发（30 杯 / 5 屏） | 🟢 Green | 代码齐备，Node/Mock 测试 27/27 |
| 红线合规 | 🟢 Green | 不接 LLM / Zero Asset / Design Freeze / 品牌词「酒柜」全守 |
| 数据流水线 | 🟢 Green | catalog.v1 = 源事实源 → `catalog.js`（.js 模块规避 require 坑）→ 30 杯 |
| 真机验收 | 🔴 Red | **从未执行**，是上线唯一阻塞 |
| 文档基线 | 🟡 Amber | `audit/`（07-14）过时，需重基线化 |
| 双文件同步 | 🟡 Amber | `.ts`/`.js` 当前同步，但无自动化，存在静默分叉风险 |

> **PM 小课堂 ① · 状态基线与 RAG**
> RAG = Red/Amber/Green，是 PM 用三色快速表达"健康度"的语言。关键是**每个色都必须有证据**，不能拍脑袋。最隐蔽、最易被忽略的往往不是 Red（已知阻塞反而好处理，因为它报警），而是 🟡 Amber 的"旧文档"——它不会报警，却会让后续所有决策建立在错误事实上。注意：**Red 与 Amber 是不同维度**——Red = 上线阻塞，Amber = 决策基线需更新，二者都要管，但处理方式不同。**Single Source of Truth（唯一事实源，白话：只认一份最新的权威文档）**是项目管理的第一铁律：永远只信一份最新基线，其余都标过期。

---

## 2. Roadmap 时间线（按真实阶段）

| 阶段 | 目标 | 状态 | 产物 |
|---|---|---|---|
| Phase 3 出码 / 3.5 | 微信原生小程序 5 屏 | ✅ 完成（待真机） | `miniprogram/` 全树、`overview.md` |
| Phase A Runtime Lock | 行为 Schema v1 | ✅ CLOSED(07-10) | `behavior.ts` |
| Phase B Behavior | 行为/交互逻辑 | ✅ 实现完（待真机） | discover/detail/filter/library/favorites |
| Phase C Interaction | 跨页交互 | ✅ 实现完（待真机） | filter-store / context-store |
| C.1A 契约 + Pilot | 分类/目录契约 + 首批 8 杯 | ✅ APPROVED + 8 杯(07-13) | `docs/phase-c0/`、catalog.v1 |
| CRI 集成 | Canonical Runtime 集成 | ✅ 实现完（待 DevTools 验收） | `catalog-adapter.ts`、`canonical-runtime-integration-report.md` |
| Expansion Batch 01 | 8→17 杯 | ✅ 完成(07-16) | 9 杯候选、ingredient-catalog +dark-rum |
| Expansion Batch 02 | 17→30 杯 | ✅ 完成(07-19) | 13 杯、brandy 入 canonical、CRI 27/27 |
| **真机 Runtime Verification** | 30 杯全量真机/DevTools 验收 | ❌ **未启动** | —（阻塞项） |
| C.1B（标签收敛等） | 5 项开放决策 | ⛔ NOT APPROVED | 待拍板 |
| Phase D（Ranking/Warm Hero/Profile） | 个性化 | ⛔ NOT APPROVED | 红线：v4 才接 LLM |
| 扩至 40/50 杯 | 容量扩展 | ⏸ 待 Coverage Audit | 纪律：扩前必做覆盖审计 |

> **PM 小课堂 ② · 里程碑（Milestone）vs 阶段（Phase）**
> 阶段是"一段工作"，里程碑是"一个可验证的检查点"。本表里 ✅ 单元格写"完成"但若后面跟"（待真机）"，说明**代码里程碑达成、验收里程碑未达**——这是两件事，PM 必须把"写完"和"验过"分开记账，否则会上演"以为做完了其实没测过"的经典翻车。

---

## 3. 模块完成矩阵

| 模块 | 页面/文件 | 状态 | 备注 |
|---|---|---|---|
| 发现页 discover | `pages/discover` | ✅ | 首屏决策密度、精选集 |
| 详情页 detail | `pages/detail` | ✅ | Hero + ≤3 Quick Facts + Sticky CTA + 渐进披露 |
| 筛选页 filter | `pages/filter` | ✅ | 单选 partition 维度、实时结果数 |
| 资料库 library | `pages/library` | ✅ | 搜索 + 精选集 + 按基酒 + 全酒单 |
| 酒柜 favorites | `pages/favorites` | ✅ | 空态 + 收藏洞察卡 + 2×2 网格 |
| 自定义 TabBar | `custom-tab-bar` | ✅ | 4 tab，第 4 项「酒柜」 |
| 数据层 adapter | `catalog-adapter` | 代码✅ | LIQUID 守卫（=程序化酒液渐变的兜底逻辑，防未登记颜色崩溃）、brandy canonical（=brandy 已入规范基酒枚举） |
| 行为/上下文 | `behavior`/`context-store` | ✅ | AI Visible Once 本地标记 |
| 程序化 Hero | `mini-drink-visual` | ✅ | 零位图，复用品渐变 |

所有模块**代码层面 100% 完成（表中标记「代码✅」），统一卡在「未真机验收」这一外部里程碑（风险 R1）**。验收口径见 `pm/ACCEPTANCE-CHECKLIST.md`。

---

## 4. 关键里程碑与依赖关系

```
[扩杯至30 ✅] ──┐
[5屏出码 ✅] ───┼──> [真机Runtime验收 ❌]
[CRI集成 代码✅] ┘        │  （含 CRI 的"待 DevTools 验收"态，一并验收）
                         ▼
                      [可上线]
                         ↑
        唯一阻塞：执行是单点人工动作（Conrad 真机/DevTools），
        但验收结果可能暴露新缺陷、打开新阻塞

[C.1B 决策 ⛔] ──> 影响 [40/50 扩杯] 的口径 与 [Coverage Audit] 的范围
                       （扩杯启动的真正门禁是 Coverage Audit，见 D3）
```

**关键路径（Critical Path）**：当前唯一的关键路径末端是「真机验收」。它不依赖任何未完成的代码，执行上只依赖**一个外部动作**——你（Conrad）在微信开发者工具或真机上跑一遍验收清单。但要注意：动作是单点的，**验收结果可能暴露新缺陷、反向打开新阻塞**，所以这一步不是"跑完就完"，而是"跑完且零缺陷才算过"。这意味着：

- 技术侧已无关键路径上的待办；
- 项目卡在一个**单点人工依赖**上，这是典型的高风险结构（见风险 R1）。

> **PM 小课堂 ③ · 关键路径（Critical Path）**
> 关键路径 = 决定"最早何时能完工"的那条最长依赖链。压缩它才能提前上线。本项目的讽刺之处在于：关键路径上已经没有"技术活"了，只剩一个"人工动作"。PM 的价值此时体现在**把阻塞从『技术问题』重新定义为『资源/依赖问题』**，然后用跟进、清单、验收标准去消除它，而不是继续写代码。

---

## 5. 风险登记册（Risk Register）

| ID | 风险 | 等级 | 影响 | 缓解 / 责任人 | 责任人 / 建议期限 |
|---|---|---|---|---|---|
| **R1** | 真机验收从未执行，仅 Node/Mock 27/27 | 🔴 Critical | 上线唯一阻塞；未知运行时崩溃 | **立即执行**真机/DevTools 验收清单；责任人 Conrad | Conrad / 本周内（首次真机验收） |
| **R2** | `audit/`（07-14）过时，决策基线错误 | 🟡 High | 基于旧事实排期/决策 | 重基线化或归档 `audit/`，以本文为唯一基线；责任人 AI PM | AI PM / 本周内 |
| **R3** | `.ts`/`.js` 双文件无自动化同步 | 🟡 Medium | 未来改一处漏另一处→静默跑旧逻辑 | 加一个 `sync-check` 脚本或 codegen；当前已同步+兜底 | AI PM / 下个迭代 |
| **R4** | C.1B 范围未定义（mood 标签 6 vs 契约 4、清酒仅 1 杯） | 🟡 Medium | 扩杯前分类体系不一致 | 先拍板 C.1B 5 项决策再扩 | Conrad / 扩杯前 |
| **R5** | 数据质量（Batch02 来源 URL 未复核可达性） | 🟢 Low | 极端情况来源失效 | Coverage Audit 时一并核 | AI PM / 扩杯前 |

> **PM 小课堂 ④ · 风险登记册（Risk Register）**
> 风险不是"问题"，是"可能发生且发生后有害的事"。先厘清两个概念：**风险等级 = 概率 × 影响**（量化"这件事有多严重"）；**RAG 是给健康状态上三色**（红/黄/绿，表达"当前健不健康"）。二者不是一回事——等级算严重度，RAG 看状态。登记册三要素：**等级（概率×影响）、影响、缓解动作+责任人**。R1 是"已知未知"——我们不知道真机会不会崩，但知道没测过就一定会赌。PM 对 Critical 风险的态度是：**要么消除，要么升级给干系人知道**，绝不能静默挂着。

---

## 6. 待决策项（Decision Backlog）

| ID | 决策 | 我的推荐 | 依赖 | 责任人 / 建议期限 |
|---|---|---|---|---|
| **D1** | 是否现在执行真机验收 | 🔷 **建议立即做（待办）**，这是解锁上线的唯一动作 | 无 | Conrad / 本周内 |
| **D2** | C.1B 五项（治愈标签 / 龙舌兰缺口 / 清酒缺口 / 更多条件合并 / 目标 IA） | 逐一拍板，建议先做"目标 IA"定调 | Conrad 产品判断 | Conrad / 扩杯前 |
| **D3** | 扩至 40/50 前是否先做 Coverage Audit | ✅ **必须做**（项目纪律已定） | D2 部分结论 | AI PM 协助 / 随 D2 |
| **D4** | Phase D 是否重新评估 | ⛔ 维持拒绝，至 v4（战略决策 B） | 红线 | 已决（红线，无需期限） |

> **PM 小课堂 ⑤ · 决策日志（Decision Log / ADR）**
> 每个"待拍板"的事都应该进决策日志，记录：**背景、选项、推荐、最终决定、日期、责任人**。好处是——三个月后你不会忘了"当初为什么这么定"。D4 就是一个已归档的 ADR：拒绝 Phase D，理由是战略决策 B（v4 才接 LLM），这不是临时的，是带约束的。

---

## 7. 流程规范化建议（下一步落地）

1. **重基线化文档**：将 `audit/`（07-14）标记 `[ARCHIVED-STALE]`，本文作为活基线；后续每次变更追加「变更记录」小节。
2. **真机验收清单**：已建 `pm/ACCEPTANCE-CHECKLIST.md`（随本报告发布），逐项打勾（5 屏跳转、收藏持久化、30 杯 Hero 渐变、筛选 partition、酒柜空态）。Conrad 本周内跑完即解锁上线。
3. **双文件守护**：加 `scripts/sync-check.js`（sync-check=提交前自动跑的小脚本，比对 `.ts` 与 `.js` 导出符号是否一致；codegen=代码生成，用脚本自动产出重复代码以避免手抖），CI/提交前校验，消除 R3。
4. **决策日志**：把第 6 节落成 `pm/DECISION-LOG.md`（ADR = Decision/Architecture Record，决策记录，记"为什么这么定"），每决一项划掉一项。
5. **覆盖审计 rubric**：扩杯前定义 Coverage Audit 口径（基酒覆盖、场景覆盖、难度分布），消除 R4/R5。

---

## 8. 变更记录

- 2026-07-20：AI PM 建立基线。整合 Explore 盘点 + 直接核验（catalog.js=30 杯 / 5 屏 / 红线全守 / 真机未验）。标记 `audit/` 为过时。产出状态、风险、决策、流程四张表。
- 2026-07-20（复核后修订）：吸收 3 个独立 Agent 复核意见——修正依赖图（CRI 待验并入真机节点、C.1B 改"影响"而非"决定"、真机节点"执行单点/结果或开新阻塞"）；RAG 表与模块矩阵加"代码✅/验收待"双标记；小课堂①区分 Red/Amber 维度、小课堂④厘清"风险等级=概率×影响"与"RAG=健康色"；D1 改"建议待办"非已完成；风险/决策表补"责任人/建议期限"；补黑话白话（codegen/ADR/Canonical/LIQUID 守卫）；附 `pm/ACCEPTANCE-CHECKLIST.md`。
- **封板签字**：事实准确性复核=可封板；逻辑一致性复核=修正后封板（已修正）；PM 方法论复核=补 Checklist+期限后封板（已补）。三方条件均满足 → **本报告封板**，作为项目唯一事实基线。
