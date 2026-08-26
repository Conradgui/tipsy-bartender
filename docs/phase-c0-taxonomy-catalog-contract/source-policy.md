# Source & Confidence Policy — Phase C.0-R2 (Decision C, B-plan strength)

> 本文件定义「数据从哪来、可信度怎么定、冲突怎么处理、编辑性内容怎么记、目录扩展研究怎么授权」。
> 核心红线：**任何未经 Review 的 AI 检索结果，禁止直接写入运行时代码**；只允许进入 `research/*.md` 研究卡，经 Schema 校验 + Review 后汇入 `catalog.v1.json`。
> C.0-R 调整：来源强度降到 **B 方案合理强度**（不为次要字段强行凑两个低质量来源）；confidence 拆成三段；编辑性标注不再一律塞 barNotes。
> C.0-R2 调整：confidence **唯一事实源** = `provenance.recipeConfidence` + `sensoryProfile.annotationMeta.confidence` + `recommendationFeatures.annotationMeta.confidence`（删除 provenance 内重复的 sensory/recommendation）；新增 §7 目录扩展研究执行授权（WorkBuddy 可自主联网，但须 Coverage Gap 驱动、禁止自批自过）。

## 1. 内容三分类（结构化编辑性 / 客观事实 / 自由备注）

| 类别 | 定义 | 写入位置 | 元数据要求 |
|------|------|----------|-----------|
| **客观事实 (Objective Fact)** | 可核验：经典配方、制作方法、ABV、起源、杯型、侍酒温度、杯量 | `recipe.*` / `classification.*` / `presentation.*` | 见 §2 分级来源规则 |
| **结构化编辑性标注 (Structured Editorial)** | `sensoryProfile` / `recommendationFeatures.desiredStates` / `.scenes` / `content.reasons` | 各自结构化字段 | **必须带** `annotationMeta.methodVersion` + `annotationMeta.rationale` + `annotationMeta.confidence`（sensory/recommendation 维度）；`content.reasons` 用轻量 `Reason{ text, annotationRationale, confidence }`。**`recommendationFeatures.constraints` 已移除**，由 recipe + ingredient-catalog 动态派生 |
| **自由备注 (Free-text Note)** | 调酒师主观风格闲话 | `content.barNotes` | 无硬性来源要求，标明为观点 |

关键修正（C.0-R §11）：编辑性内容**不再一律进 barNotes**。感官/推荐特征/理由属于**结构化编辑性标注**，须落在各自字段并携带方法版本 + 依据 + 置信度；`barNotes` 仅留给自由文本。

## 2. 分级来源规则（B 方案合理强度）

| 数据层级 | 来源要求 |
|----------|----------|
| **核心身份 / 经典配方 / 制作方法** | 原则上 **≥2 个独立来源**，其中**至少 1 个高质量专业或官方来源**（IBA / 品牌技术文档 / 公认专业参考书） |
| **次要客观字段**（servingTemp / glassVolume / 次要历史细节等） | **1 个高质量一手来源即可接受**；无可靠来源时使用 `null` 并将相应 confidence 标 `needsReview` |

明确禁止：为 `servingTemp` / `glassVolume` / 次要历史细节**强行拼两个低质量来源**充数。宁可 `null` + `needsReview`，不伪造来源强度。

**来源类型优先级**：① 官方/半官方标准（IBA、品牌） → ② 公认专业参考书（Difford's Guide 等） → ③ 百科/聚合（维基，辅证） → ④ 社媒/博客（仅线索，不得作唯一事实源）。
**来源注册**：所有引用登记到 `source-registry.v1.json`（key → {title, url, type, reliability}），研究卡与 `provenance.sources` 以 key 引用。

## 3. 分段置信度（Confidence，三段而非全局单值）

Canonical 不再只存一个全局 confidence，`provenance` 保存三段：

| 字段 | 存放位置 | 覆盖对象 |
|------|----------|----------|
| `recipeConfidence` | `provenance.recipeConfidence`（唯一事实源） | 配方 / 制作方法 / 用量 |
| `sensoryConfidence` | `sensoryProfile.annotationMeta.confidence`（唯一事实源） | sensoryProfile 六维数值 |
| `recommendationConfidence` | `recommendationFeatures.annotationMeta.confidence`（唯一事实源） | desiredStates / scenes 标注 |

> **唯一事实源原则（C.0-R2 §3）**：禁止在 `provenance` 内重复保存 `sensoryConfidence` / `recommendationConfidence`。同一置信度只存一处。`annotationMeta` 至少含 `methodVersion` + `rationale` + `confidence`。

每段等级：

| 等级 | 标准 |
|------|------|
| `high`        | 核心：≥2 独立来源且含 ≥1 高质量、无实质冲突；次要：1 高质量一手 |
| `medium`      | 来源偏弱或存在可调和的小差异 |
| `low`         | 单一较弱来源，或冲突未完全解决 |
| `needsReview` | 无可靠来源 / 字段为 null 待补 / 标注未经审核 |

`needsReview` / `low` 字段允许进入候选 JSON，但 `provenance.reviewStatus` 不得 `approved`，须补来源或审核人显式放行。

## 4. 冲突处理（Source Conflict）

- 冲突 → Research Card §5 记录双方说法 + 取舍理由。
- 取舍优先级：高优先级来源 > 数量多 > 共识度。调酒常见「各家配方微调」，以**公认基础结构**为准，可变量（糖量等）在 `barNotes` 注明「可微调」，不改写核心事实。
- 无法调和 → 该字段标 `needsReview` + 留空待补，不臆造中间值。

## 5. 流转与准入（Flow & Admission）

```
search (AI 检索)
  → Research Card (research/*.md：客观事实 / 结构化编辑标注 / 自由备注 三分区，分级来源)
  → 来源冲突比较
  → Candidate JSON (catalog envelope Drink section)
  → Schema Validation (catalog.v1 / drinks.schema.v1)
  → Human/AI Review (reviewStatus: approved；三段 confidence 达标)
  → Canonical Dataset (catalog.v1.json)
  → Runtime Adapter → 运行时字段（禁止直接改 TS 内联 / 禁止贴 AI 原文入码）
```

- **禁止**：把 AI 搜索片段直接贴进 `drinks.ts` / `catalog.v1.json`。
- **允许**：AI 辅助生成 Research Card 草稿，但必须走完整链路。
- Phase C.1 的 recommendationFeatures 只声明、不实现 Behavioral 排序（Phase D）。

## 6. 现有目录（n=8）的适用性

现有 8 杯为人工策展，不强制补历史来源到 `high`；但**新增/扩展任何一杯**必须走本流程。现有 8 杯在迁移到 Canonical 时：核心 recipe/sensory 可标当前置信度（多为 `medium`），缺失次要字段置 `null` + `needsReview`，扩展批次逐步补齐来源。

---

## 7. 目录扩展研究执行授权（C.0-R2 §10）

**前提**：仅在 **Phase C.1A 基础设施（catalog.v1.json + schema + validator + ingredient/source registry + 8 杯 draft migration + Runtime Adapter）完成且经用户确认**后，方授予 WorkBuddy 自主联网研究权限。

**授权范围**：WorkBuddy 不需要等待用户逐杯指定酒名，可**自主**开展联网酒单研究；但**必须按 Coverage Gap 驱动选酒**，不得直接搜索「最有名的 50 杯」。

**执行流程（每批）：**
1. 读取最新 `taxonomy.v1` / `catalog.v1` / Coverage Audit。
2. 识别缺口：base spirit / desired state / alcohol intensity / flavor / scene / production constraint。
3. 输出候选酒池 + 每杯补足的缺口。
4. Pilot 首批只选 **5–8 杯**。
5. 对每杯自主联网搜索。
6. 生成独立 `research/<drink-id>.md`。
7. 比较核心配方来源。
8. 记录冲突与取舍。
9. 生成 Candidate Canonical JSON。
10. 运行 Schema / ID / Reference / Coverage 校验。
11. 输出 Batch Review Report。
12. **STOP，等待用户确认**。
13. 用户批准后才合并 `catalog.v1.json`。
14. 合并后重新运行覆盖审计与 Adapter 回归。
15. Pilot 通过后，每批 **8–12 杯**，逐步扩至 **30**（首里程碑）；达 30 必须 Coverage Audit 再定 40/50。

**禁止：**
- 搜索结果直接写入 Runtime 代码（`drinks.ts` / 页面）。
- 未审核结果直接进入 `catalog.v1.json`。
- WorkBuddy 自己生成、自己批准（必须用户确认）。
- 为满足 Schema 编造数据。
- 使用低质量来源凑双源。
- 忽略来源冲突。
- 一次性导入全部 30–50 杯。
- 把 `collection==convstore_5` proxy 当作材料可得性事实。

**新候选初始状态（强制）：** `reviewStatus=draft`（= 未批准，不得进 catalog.v1.json；Schema 无 `canonical` 属性，禁止写 `canonical=false/true`）· 未知字段 = `null` / `needsReview`。

**环境降级（无联网能力时）：** 不得声称完成搜索；仅生成候选酒池 + 检索任务包（列明待搜索字段与来源要求），等待外部检索结果。

---

## 8. 文案长度纪律（Editorial Copy Length · 发现页 Above-the-Fold）

**适用范围**：`content.summary`（发现页推荐卡的 Above-the-Fold 推荐语）。其余自由文案（story / altText / barNotes）暂不限长。

**硬约束（与 Schema `maxLength: 36` 对齐）**：

| 维度 | 规则 | 理由 |
|------|------|------|
| **上限** | `summary` ≤ **36 字** | 发现页卡片 `.rec-summary` 用 `.t-body`（28rpx / 行高 1.6），约 18 字/行；超过 2 行会被 `-webkit-line-clamp: 2` 截断，丢失信息。 |
| **下限** | 不强制 ≥2 行；**<19 字（仅 1 行）允许** | 短而经典的推荐语（如「斯汀格：白兰地兑白薄荷酒，一口清凉收尾」）保留原味；UI 用 `min-height: 3.2em` 预留 2 行高度，卡片高度仍恒定。 |
| **目标区间** | 理想 **19–36 字（自然 2 行）** | 既不被截断，也不靠占位撑高，视觉最紧凑一致。 |

**为什么有这条纪律**：发现页「换一杯」会切换不同酒的推荐卡。若 `summary` 长度从 1 行跳到 3 行，卡片高度随之变化 ~88rpx，下方「随便逛逛」区块跟着上下抖动，体感突兀。统一 2 行高度后，卡片高度**完全恒定**，换一杯零跳动。

**编辑要求**：
- 新增 / 修改任何一杯的 `summary`，必须落在 ≤36 字范围；**不得为凑长度凭空拉长，也不得为压缩而缩写失真**（如把「威士忌酸酒」缩成「威酸」）。
- 长文案改写优先**删冗余修饰**而非砍核心信息；例：原 43 字 → 压缩到 33 字保留主意象。
- 短文案**不强行扩写**到 2 行——空行由 UI 自动处理，文案保持精炼。
- 提交 `catalog.v1.json` 前，确认该杯 `summary.length ≤ 36`；CI / `canonicalGuard` 应拦截超限（见 §8 落地项）。

**落地关联**：
- UI 实现：`pages/discover/discover.wxss` `.rec-summary` → `-webkit-line-clamp: 2` + `min-height: 3.2em`。
- Schema 约束：`drinks.schema.proposed.json` `Content.summary.maxLength = 36`。
- **待补（建议）**：在 `catalog-adapter.ts` 的 `canonicalGuard` 增加 `summary.length > 36` 的显式拦截，让超限在 Review 前就报错，而非依赖人工目检。
