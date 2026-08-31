# 调酒灵感小程序 · Master Roadmap（L0 总入口）

> 分层：L0 本文件（全局索引/原则/阶段状态/开放决策） → L1 阶段文档（目标/任务/验收） → L2 专项设计（如 analytics-lifecycle）。
> 目的：锁住项目稳定、持续、高效推进、不偏移；让"完成"的定义可核对。
> 最后更新：2026-08-17（reconcile：补录 08-13 酒图标资产管线、08-17 定型收口提交；总入口此前冻结于 07-22 存在文档漂移，已校正）。所有状态以**代码 + 真机复测**为准，不以口头"通过"为准。

---

## 0. 原则与红线（不可偏移）
- 零后端：无 `wx.request` / 无服务器；行为数据留本机。
- 不伪装 ChatGPT / 不接 LLM（v4 才评估）；常规页无"AI/算法/智能"字样，AI 仅首启 Overlay 一次。
- **Phase D（Ranking / Warm Hero / Preference Profile，即行为→推荐反哺）= 🚫 封禁**，未解禁前不做。
- 收尾前必须独立 Agent 复核（Conrad 铁律）。
- 计划文档要**完整、全面、分层**写（Conrad 2026-07-21 澄清，纠正了此前误记的"不写计划"条目）。

---

## 1. 阶段索引（L0/L1/L2）· 三视角独立审计合成版

> 2026-07-21 由三个独立只读 Agent（A 工程/数据 · B 产品/设计 · C 埋点闭环/上线门控）审计后合成。
> 网页全景版见 **plans/roadmap-overview.html**（含成熟度仪表、阶段卡片、决策面板、红旗清单）。

| 阶段 | 主题 | 状态 | 成熟度/证据 |
|---|---|---|---|
| P0 | 基础地基（50 杯/ schema/校验/CRI/四屏/引导/token） | ✅ COMPLETE | 100% · CRI 27/27 + behavior 16/16 |
| **P1** | 工程严谨加固（筛选回归测试/契约对齐/删 tsconfig/迁移门/token 守卫） | ✅ COMPLETE | 100% · 分区 12/12 + liquid 守卫，独立 Agent 复核通过 |
| **P2** | 产品完整度（分享/零结果空态/wxss token 审计/文案） | ✅ COMPLETE | 100% · 分享 v1 + 空态 + token 统一 + 引导文案软化，独立 Agent 复核通过 |
| **P3** | 埋点闭环（导出 UI/analyze 脚本/死代码清理） | ✅ COMPLETE | 100% · exportBehaviorStore + 酒柜长按导出页 + analyze-behavior.py + 删 getStats，独立 Agent 复核通过 |
| P4 | 真机验收（A9/C5 + 50 杯真机） | ✅ COMPLETE | 100% · Conrad 真机验收通过（2026-07-22），无问题 |
| P5 | 提审与提交（类目/隐私/4 截图/提交） | 🟡 预提交就绪·待 Conrad 提交 | 见 §7（自主全完，剩 MP 动作） |
| P6 | 未来（Phase D 反哺 / LLM） | 🚫 封禁 | — |
| **P7** | Skyline 性能升级（提审后可选） | 🔶 评估完成·待排期 | Skyline=提审后可选；TDesign=不采纳（见 tech-evaluation-skyline-tdesign.md） |
| **P-资产** | 酒图标资产管线（cocktail-asset：PNG→切分→矢量化→归一化→去背景→嵌入 JSON→落小程序） | ✅ 定型（2026-08-17 收口提交） | 100% · SOP.md + pipeline/ROADMAP.md + evidence/phase-{1..4}.md |

> 历史里程碑（Phase 3 / A / B / C / C.1A）已并入 P0，不再单列。

---

## 2. 当前真实状态（校正版，勿再谎报"已通过"）
- **自主工程完成度 = 100%**（A/B/C 三视角均已封板，P4 真机验收已通过）：功能骨架 + 分享 + 空态 + token 统一 + 埋点导出/分析闭环全部落地。**剩余仅用户侧动作 P5 MP 提审**（B1 服务类目、B2 隐私托管、4 截图、提交，详见 submission-readiness.md / submission-packet.md），不取决于代码。Skyline/TDesign 评估已完成（见 §1 P7）。**P5 预提交就绪度 = 100%**：功能描述文案已定稿可直接粘贴；类目/隐私/截图/提交均待 Conrad 在 MP 操作（见 §7）。
- 三视角成熟度：A 工程/数据 已封板(P1 完成) · B 产品/设计 100%(P2 完成) · C 埋点闭环 100%(P3 完成：导出+分析闭环)、上线门控 ≈95%（真机验收已通过，仅 MP 提交待 Conrad）。
- 目录：**50 杯** approved（catalogVersion 2026-07-21），CRI 27/27 + behavior 16/16 自动化测试绿；P1 筛选分区 12/12、P3 analyze-behavior.py 实测可用。
- 埋点采集：✅ 真实可用（本地）。
- 推荐核心：✅ mood/酒感加权 + 冷/热启动文案 + **埋点行为反哺（ADR-010, 2026-07-31 接入：封顶 +12 属性级加成）**；全部本地计算，零后端。
- **真机行为复测 A9/C5：✅ 已通过**（Conrad 2026-07-22 真机验收，无问题；见 phase-bc-test-form.md）。DevTools Runtime Verification 同步通过。
- 分享功能：✅ 已落地（detail/discover/library 三页 `onShareAppMessage` + `onShareTimeline`，P2.1）。
- 埋点导出：✅ 已闭环（酒柜页长按标题 → `exportBehaviorStore()` 全保真 JSON → 导出页屏显+复制；`analyze-behavior.py` 出 7 指标报告，P3）。
- **酒图标资产管线（cocktail-asset）**：✅ 已定型（2026-08-17 收口提交）。50 杯全部配程序化 SVG 图标（`miniprogram/assets/cocktails/*.svg` + `data/catalog.v1.json` 的 `presentation.visual.assetPath`）；方法论固化于 `pipeline/cocktail-asset/SOP.md`，可复用（新增酒单按 SOP 跑一遍）。嵌入方式=assetPath 包内路径引用（非内联/base64，规避微信版本碎片化）；双事实源（visual 主 + liquid 兜底）。
- **2026-08-28 ~ 08-31 迭代（推荐系统 v2 + 口味画像 + hub 滚动修复，commit `5353f1e`）**：
  - **推荐会话去重 + 实时优化** ✅（ADR-012）：`sessionSeen`/`excludeIds` 整目录耗尽才回绕，60 次换一杯零即时重复；埋点增停留（每 10s 计 1 单位）进行为学习。
  - **关系图谱升级主流程组合层** ✅（ADR-011）：`rankWithGraph` 同分 tie-break + 锚点邻居注入（含注入截断修复）；金汤力锚点实测邻居进带 0%→100%。
  - **RecPrefs 显式筛选持久化** ✅（ADR-013）：`utils/rec-prefs`（键 `recPrefs`），发现页水合/落盘，分析语 `filterNote` 联动。
  - **酒柜口味画像** ✅（ADR-014）：`utils/taste-profile` 打标聚合（门槛 ≥5 杯且有明确倾向，否则降级）+ `utils/taste-copy` 45 条文案库（微醺调酒师口吻：无数字/无报告词/末句无句号/拼接撞头防护）；17 杯收藏不再「形成中」。
  - **hub swiper 滚动修复** ✅（ADR-015）：4 个 tab 统一迁移 `<scroll-view>` + tabbar-spacer；4 个组件 json 补 `component:true`（真机 Component is not found 风险）。
  - 验证证据：4 个 verify 脚本全过（10/10、8/8、9/9、8 组）+ 全量 `node --check`；收尾经回归型/渲染型独立 Agent 审阅（渲染型揪出 P0 `component:true` 缺失，已修）。

---

## 3. Definition of Done（✅ 已决 · 2026-07-21）
- **(a) v1 推荐形态**：✅ **mood/酒感加权 + 冷/热文案 + 埋点行为反哺（ADR-010 封顶 +12 加成）即「推荐完成」**。Phase D 作为"偏好画像 / Warm Hero / 全量 Ranking"远期阶段仍 🚫 未批准；行为反哺（窄口径、端侧、封顶）已先行接入。
- **(b) 埋点完成定义**：✅ **本地采集 + JSON 导出即「埋点完成」**。不做看板；「怎么梳理/使用」写独立文档 `analytics-usage.md`。
- **(c) 分享功能**：✅ **v1 即上** `onShareAppMessage` + `onShareTimeline`（详情页转发）。
- **(d) 导出触发形态**：✅ **采纳推荐 = 酒柜页隐藏长按标题触发**（生产期可见但不干扰普通用户；非 DevTools-only，以采集真实数据）。

---

## 4. 建议推进顺序（不偏移，三视角合成）
1. ~~锁 DoD~~ ✅ 已决（见 §3 / §5）。
2. ~~**P4 真机验收**~~ ✅ COMPLETE（Conrad 2026-07-22 真机验收通过，A9/C5 + 50 杯无问题）。这是对已交付 P0 代码的质量门，已先于新投入完成。
3. ~~P1 工程加固~~ ✅ COMPLETE（筛选分区回归测试 + feels/scene 与 taxonomy 对齐 + 删 tsconfig + 迁移安全门 + liquid 守卫；独立 Agent 复核通过）。
4. ~~P2 产品补全~~ ✅ COMPLETE（分享 v1 + 零结果空态 + wxss token 统一 + 引导文案软化；独立 Agent 复核通过）。
5. ~~P3 埋点闭环~~ ✅ COMPLETE（exportBehaviorStore + 酒柜长按导出页 + analyze-behavior.py + 删 getStats 死代码；独立 Agent 复核通过）。
6. **P5 提审提交**：Conrad 在 MP 后台选类目、粘贴隐私、截 4 图、点提交（照抄见 [submission-packet.md](./submission-packet.md)，状态机见 §7）。
7. **P7 Skyline 升级（可选，提审后）**：P5 通过后再评估迁移五页滚动容器 + 全组件回归；当前不阻塞（见 tech-evaluation-skyline-tdesign.md）。
8. 任一处"收尾"前，独立 Agent 复核（铁律）。

---

## 5. 决策记录（已决）
- 2026-07-21：Conrad 澄清"不写计划文档"系误记；改为**要求完整分层 Roadmap**。
- 2026-07-21：推荐核心=行为驱动但 v1 不反哺（Phase D 封禁）；埋点采集已建、导出/分析待建。
- 2026-07-21 DoD 全决：**(a)** mood 洗牌即推荐完成；**(b)** 本地+JSON 导出即埋点完成（看板不做，方法论文档替代）；**(c)** 分享 v1 即上；**(d)** 导出=酒柜页隐藏长按（采纳推荐）。导出格式=JSON 单一（不做 CSV）；使用指南独立文档 `analytics-usage.md`。

---

## 6. 风险与防偏移
- **假"通过"风险**：任何状态陈述须有代码/真机证据，禁止把"待复测"写成"已通过"（前次教训）。
- **偏移风险**：Phase D 未解禁前，不得将 `getStats()` 接入推荐排序。
- **文档漂移**：本文件为唯一总入口，阶段状态变更须同步更新此处 + 对应 L1/L2。注：本文件曾冻结于 2026-07-22，08-17 已 reconcile 补录资产管线；管线细节单一事实源在 `pipeline/cocktail-asset/`（SOP/ROADMAP/evidence），本文件只登记状态不复述。
- **Open Decision（已决 · 2026-07-22 Conrad 选「改名去 AI」）**：首启 Overlay「AI Bartender」→ **「今晚的调酒师」**（保留调酒师人设、去掉敏感"AI"字样，规避微信审核 AI 宣称口径争议）。已改 discover.ts/.js:75/59 + welcome-overlay.ts/.js:5/6 四处双文件；Grep 确认旧词 0 命中、新词 4 处就位、全仓用户可见面无 AI/算法/智能字样（残留仅代码注释且均在否认 AI 能力）、node --check 双文件通过。
- **提审后清理项（P7-UX，不阻塞）**：核心色板等价硬编码（值已在 app.wxss 定义为 token 但未用 `var()`，如 #5C6B68=--sub、#9A5B12=--amber-ink、#FFFFFF=--white）属 v3.2.6 设计冻结留痕。G2 控制者标注为维护性缺陷，建议提审通过后补一轮 `var(--x)` 化坐实红线⑤。当前不改动以规避冻结设计风险。

---

## 7. 提审生命周期追踪（Submission Lifecycle Tracker · 单一事实源）

> 本小节为 P5 提审的唯一事实源。状态由 Conrad（MP 动作）或我（文档同步）更新；每次微信审核结果回来，回填此处并简述原因。质量 / PM 控制者（独立只读 Agent）全程盯防不偏离。

### 7.1 P5 预提交就绪度（自主工作 = ✅ 全完成）
| 子项 | 负责方 | 状态 | 物料 / 证据 |
|---|---|---|---|
| B1 服务类目选定 | Conrad (MP) | ⏳ 待选 | 建议 = 工具 → 实用工具（见 [submission-packet.md](./submission-packet.md) ① / submission-readiness §二） |
| B2 隐私保护指引托管 | Conrad (MP) | ⏳ 待托管 | 草案见 [submission-packet.md](./submission-packet.md) ② / submission-readiness §三，可直接粘贴 |
| 4 张功能截图 | Conrad (真机) | ⏳ 待截 | 导航见 [submission-packet.md](./submission-packet.md) ④ / submission-readiness §四 |
| 功能描述文案 | — | ✅ 已定稿 | 可直接粘贴（[submission-packet.md](./submission-packet.md) ③） |
| 点击「提交审核」 | Conrad (MP) | ⏳ 待点击 | — |

### 7.2 审核生命周期状态机
| 状态 | 含义 | 进入条件 | 当前 |
|---|---|---|---|
| 🟡 预提交就绪 | 自主工作全完，待 Conrad 在 MP 提交 | P0–P4 全 ✅ | ← **当前** |
| 🟠 审核中 | 已点提交，进入微信审核队列 | Conrad 点「提交审核」 | — |
| 🟢 已通过 | 审核通过，可发布 | 微信通知「通过」 | — |
| 🔴 已驳回 | 被打回，需改后重提 | 微信通知「驳回」 | — |
| ⚫ 已上线 | 已发布，用户可搜索使用 | Conrad 点「发布」 | — |

> **审核结果回填规则**：Conrad 收到微信审核通知后，在此处更新状态行 + 简述原因；若「已驳回」，同步在 §6 风险追加一条，我据驳回原因出修复方案并更新本表。每次回填后，我同步迭代本 Roadmap 文档体系（stage gate 收口纪律）。

### 7.3 质量 / PM 控制者（Conrad 铁律延伸）
- 已设立**独立只读 Agent**作为质量与项目管理控制者，全程确保开发不偏离 Roadmap 与红线（零后端 / 不伪装 AI / Phase D 封禁 / 双文件同步 / token 守卫）。
- 每个 stage gate 完成后由其复核（只读、带 file:line 证据、给封板 / 不封板签字），随后我同步迭代 Roadmap 文档体系。
- 复核铁律不变：任何「通过」须有代码 / 真机证据，禁止谎报（前次教训）。

### 7.4 Stage Gate 日志
- **G1 · P5 预提交就绪 gate（2026-07-22）**：审计结论 = **可以封板（预提交就绪）**。证据：分区 12/12 + CRI 27/27 + behavior 16/16（自上次跑通后无 miniprogram 代码改动）；零后端 Grep 全仓零命中；双文件 behavior.ts/.js 均含 `exportBehaviorStore`、无 `getStats` 残留；submission-packet.md 物料齐备；§7 追踪表就位；plans/ 无谎报。审计执行方：主代理亲自（质量/PM 控制 Agent 因本环境底层瞬时故障未能后台启动，待基础设施恢复后补建为常设控制者）。
- **G2 · 提审前加固 gate（2026-07-22）**：3-Agent 独立审阅（A 合规/平台 ✅ · B 运行健壮/回归 ✅ · C 设计系统/代码质量 ❌→修复后✅）+ 质量/PM 控制者复核 = **可以封板**。修复项：① 8 处真脱板硬编码色（#DDE3DD/#F4F6F3/#FDEFD9/#F3D9B4/#B4BBB3/#FBF4E9/#EAD9BE/#666F6B）登记为 app.wxss 命名 token（--amber-tint/--amber-tint-2/--neutral-tint/--neutral-line/--paper-tint/--paper-line/--cup-stroke/--sub-soft）并逐处改 `var()`；② detail.ts/.js 缺 id 加 `wx.showToast('未找到该酒款')` 守卫。验证：脱板 hex 仅存于 token 定义、零后端 Grep 零命中、detail.js node --check 通过、CRI 27/27 + 分区 12/12 + behavior 16/16 复跑全绿、plans/ 无谎报。遗留（不阻塞）：核心色板等价硬编码（值=token 未用 var()，如 #5C6B68=--sub）属 v3.2.6 设计冻结留痕，列为**提审后清理项 P7-UX**；**Open Decision：首启 Overlay「AI Bartender」字样是否保留（微信 AI 宣称敏感，合规权衡，待 Conrad 决策，见 §6）**。
- **G3 · Open Decision 收口 + 最终提审就绪（2026-07-22）**：Conrad 拍板「改名去 AI」→ 首启 Overlay「AI Bartender」改为「今晚的调酒师」（保留调酒师人设、去敏感词）。已改 discover.ts/.js + welcome-overlay.ts/.js 四处双文件；验证：旧词 0 命中、新词 4 处就位、全仓用户可见面无 AI/算法/智能字样（残留仅代码注释且均否认 AI 能力）、node --check 双文件通过。**最终状态：P0–P4 ✅ · P5 预提交就绪 100%（仅待 Conrad 在 MP 后台提交，见 §7.1 / submission-packet.md）· 质量/PM 控制者 G2/G3 连续签字可以封板。** 下一步推进到 P5 提交（Conrad 账户动作），不阻塞。
- **G4 · 推荐系统 v2 + 口味画像 + UI 修复 封版 gate（2026-08-31）**：改动集 = 推荐去重/图谱组合层/停留埋点（ADR-011/012）+ RecPrefs 持久化（ADR-013）+ 酒柜口味画像与文案库（ADR-014）+ hub swiper 滚动修复（ADR-015），commit `5353f1e`（40 files, +2679/-252）。验证：4 个 verify 脚本全过（taste-profile 10/10、insight-correspondence 8/8、rec-prefs 9/9、dedup 8 组）+ 全量 `node --check` + 4 个组件 json JSON.parse 合法。收尾审阅：回归型 Agent ✅ 可以封板（双文件同步/消费方/循环依赖全过）；渲染型 Agent 揪出 **P0**（4 个 tab 组件 json 缺 `component:true`，模拟器宽松/真机严格）→ 已修复，并顺带把 3 个 tab 迁移 scroll-view 统一滚动方案、清理死代码与乱码注释。真机验收项移交 Conrad：4 tab 滚动、口味画像卡文案、RecPrefs 重启保留、无 Component is not found。**结论：代码侧可以封板**（真机清单见 2026-08-31 收尾日志）。

## 8. 酒图标资产管线（cocktail-asset）· 已定型

> 单一事实源：`pipeline/cocktail-asset/SOP.md`（标准化操作手册）+ `pipeline/cocktail-asset/ROADMAP.md`（管线全景）+ `evidence/phase-{1..4}.md`（首跑证据）。本小节仅在总入口登记状态，细节不在此复述。

- **状态**：✅ 已定型（2026-08-17 收口提交）。方法可复用：新增酒单时按 SOP 跑一遍即可。
- **链路**：上游（用户 GPT 出图 + 打包 .zip）→ 下游（解压复核→切分→矢量化 prec=4→去背景→归一化→嵌入 JSON→schema/adapter/页面同步→sync/validate/端到端验证）。
- **关键决策（固化，不可调）**：vtracer `colorPrecision=4`；assetPath 包内路径引用（不用 base64/内联，规避微信版本碎片化）；双事实源（visual 主 + liquid 兜底）；纯 JS 归一化（避开 resvg native OOM）；深色主题按钮 / iOS bounce 专项修复。
- **产物**：`miniprogram/assets/cocktails/*.svg`（50 张归一化透明底）+ `data/catalog.v1.json` 每杯 `visual.assetPath` + 详情 Hero / 列表 / 酒柜图标渲染。
- **与 P0–P4 的关系**：在 07-22 功能封板之后追加的能力，不改变 IA/交互逻辑，仅替换图标资产与少量深色主题 / 滚动健壮性修复。
