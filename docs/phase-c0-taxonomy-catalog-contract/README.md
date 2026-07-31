# Phase C.0-R2 — Taxonomy, Catalog Data Contract & Recommendation Feature Foundation (Final Consistency Patch)

> **状态：DESIGN ONLY / 契约终校轮（C.0-R2）**。仅修改本目录 6 份设计文件，零 Runtime/数据/Store/事件/页面改动。
> **STOP RULE**：交付后停手，等待用户确认 O-1～O-5（本轮已全部 APPROVED，附 P-1~P-5 锁定）与 §Q 阶段门。
> 阶段门：A CLOSED · B IMPLEMENTATION COMPLETE · C IMPLEMENTATION COMPLETE · **C.0-R2 契约终校 APPROVED** · C.1A NOT YET IMPLEMENTED · C.1B NOT YET APPROVED · **D NOT APPROVED**。

---

## 0. 修订差异摘要（Revision Diff — C.0 → C.0-R）

| # | 修正项 | C.0（旧） | C.0-R（新） |
|---|--------|-----------|-------------|
| 1 | Hard/Soft 边界 | scene 属 Hard | **scene 降为 Soft**；Hard = baseSpirit / estimatedMinutes / requiredTools / ingredientAvailability / explicitDifficulty |
| 2 | Cardinality | base multi_or；acid single | **全筛选维度 single_select**；productionConstraints = **multi_select_AND**；base 禁止 multi_or |
| 3 | desiredState 值 | 6 值 | **4 值 relax/happy/lively/quiet**；治愈→relax、微醺丢弃、社交→lively、独处→quiet |
| 4 | alcoholIntensity 文案 | 轻盈/平衡/浓烈 | **轻柔/适中/浓烈**（禁用『平衡』） |
| 5 | base spirit | tequila hidden_gap | **sake active + tequila inactive_hidden**；Coverage Gate 按维度分层 |
| 6 | 数据契约定位 | 扁平 Legacy 兼容 schema | **模块化 Canonical Contract**（envelope + 分区）+ Adapter |
| 7 | Tier-1 字段 | recipe 文本 | **recipe 结构化升 Tier-1**；quickFacts 仅 Presentation |
| 8 | sensoryProfile | 弱/中/强 词 | **1–5 数值** + 新增 body |
| 9 | recipe ingredient | 自由文本 | **结构化 {ingredientId, amount, optional}** |
| 10 | quick_5min / no_tools | 改 <=3 / remove | **quick_5min <=5→inactive_redundant**；**no_tools suspended_unsupported** |
| 11 | Editorial Policy | 编辑内容一律入 barNotes | **结构化编辑标注**带 method+rationale+confidence；barNotes 仅自由文本 |
| 12 | Source Policy | 一律双源 | **B 方案强度** + **三段 confidence** |
| 13 | Match 边界 | 未细化 | C.1 允许**规则式 Match Tier**；behavioral 留 Phase D |
| 14 | 测试编号 | 复用 C-3/4/5/8/10 | 保留原编号；新增 C1A-*/C1B-* |
| 15 | 实施拆分 | 全塞 Phase C.1 | 拆 **C.1A → Expansion → C.1B → D** |

---

## 0.1 R2 终校差异摘要（C.0-R → C.0-R2）

| 指令节 | 修正项 | 落地位置 |
|--------|--------|----------|
| §1 P-1 | body 迁移不填 3，置 null + needsReview，不进 Soft Match | schema sensoryProfile.body nullable；migration §G |
| §1 P-2 | difficulty 初值仅候选，approved 才 1/2/3；beginner 仅对已审核 difficulty 生效 | schema recipe.difficulty nullable + if/then；migration 表注 |
| §1 P-3 | convenience 暂用 `collection==convstore_5` 作 legacy_collection_proxy（非 canon 事实，标 source，待删） | taxonomy convenience.note；migration §F；source-policy §7 禁止项 |
| §1 P-4 | strong(浓烈) 保留公开 Soft，标 low_coverage，Expansion 优先补 | taxonomy alcoholIntensity.strong.note |
| §1 P-5 | 首里程碑 30 杯；达 30 须 Coverage Audit 再定 40/50 | taxonomy coverage_gate.milestone_r2 + $meta；migration §3 |
| §2 | draft/approved 两级 Schema（if/then on provenance.reviewStatus） | schema Drink.allOf if/then |
| §3 | confidence 唯一事实源（删 provenance 内 sensory/recommendation 重复） | schema annotationMeta；source-policy §3 |
| §4 | 移除派生镜像（recommendationFeatures.constraints / flavorPreferenceDerived） | schema RecommendationFeatures；research-card §6 |
| §5 | requiredTools 仅 `[]` 表无需工具，删 `none` 枚举 | schema Recipe.requiredTools；research-card §4 |
| §6 | classification 增 primaryBaseSpirit（∈baseSpirits）；Filter 匹配任一 baseSpirits | schema Classification；taxonomy baseSpirit |
| §7 | glass 升 Runtime-ready Tier-1；liquid 缺失须确定性 fallback | schema Classification.glass / Presentation.liquid |
| §8 | content.collection → content.collectionIds[]（可扩展数组） | schema Content；taxonomy collection；research-card §8 |
| §9 | Schema Validation 校验清单（AJV + 引用 + 准入 + 枚举 + 派生一致） | schema $meta.r2_validation_checklist；README §N |
| §10 | Catalog Research Execution Authority | source-policy §7；README §L2 |
| §11 | 阶段门（C.1A 计划 → Pilot → C.1B → D） | README §Q |
| §12 | STOP + 5 项输出 | README §R |

---

## 0.2 R2.1 机械一致性修正（C.0-R2 Approval 后，5 项残留清理）

| # | 修正 | 落地文件 |
|---|------|----------|
| Fix 1 | 删除所有 `canonical=false/true` 表述；Schema 无 `canonical` 属性，仅以 `provenance.reviewStatus`(draft/review/approved) 判定准入 | research-card 顶注/表头 · source-policy §7 · README §G/§L2 |
| Fix 2 | Source Policy 结构化编辑性表：删 `.constraints`；旧名 `editorialMethodVersion/annotationRationale/confidence` → `annotationMeta.methodVersion/rationale/confidence` | source-policy §1 |
| Fix 3 | approved 时三段 confidence 均须 high/medium/low（不得 needsReview） | schema Drink.allOf if/then + README §F/§N |
| Fix 4 | approved 时 desiredStates/scenes minItems=1 且各自 annotationMeta.rationale 非空 | schema Drink.allOf if/then + README §F/§N |
| Fix 5 | 迁移审计 `tools([none])` → `requiredTools([])` | migration §1 (#2/#7) |

> 本 5 项仅为机械一致性闭环，不扩架构范围。完成后随即产出 `phase-c1a-implementation-plan.md`（PLAN ONLY，不编码）。

---

## A. Executive Recommendation

1. **数据契约 = 模块化 Canonical**（Decision B / C.0-R §6 / R2 §6~§8）：`catalog.v1.json` envelope + 分区 Drink；canonical ID 权威，中文 UI 词由 Runtime Adapter 生成。**不让 Canonical 迁就当前页面**。
2. **Hard/Soft 重划**（§1）：Hard = baseSpirit + 结构化制作约束；Soft = desiredState/alcoholIntensity/flavorPreference/**scene**；Behavioral 仅登记，**Phase C.1 不实现 Re-ranking**。
3. **Cardinality 锁定**（§2）：筛选维度全 single_select；productionConstraints multi_AND；base 禁 multi_or。
4. **Taxonomy 收敛**：desiredState=relax/happy/lively/quiet；alcoholIntensity=轻柔/适中/浓烈；sake 激活、tequila inactive_hidden。
5. **结构化事实优先**：制作约束由 recipe 结构化字段判定；sensory 数值化；ingredient 结构化；**quickFacts 退回 Presentation**。
6. **R2 一致性闭环**：draft/approved 两级准入；confidence 唯一事实源；派生字段不持久化；requiredTools 仅 `[]`；primaryBaseSpirit + glass/collectionIds 扩展就绪。
7. **实施四段拆分**（§15/§Q）：C.1A Catalog Foundation（迁移+Adapter+validator，UI 尽量不变）→ Expansion Batch（Coverage Gap 驱动，先到 30）→ C.1B Filter IA（扁平化+Match Tier+zero-result）→ Phase D（个性化）。

---

## B. Current Taxonomy Map（现状 → Canonical）

| Entry | 现状 UI | Current Label | Layer (C.0-R) | Cardinality | Canonical | Current Field | Handler | Event | 备注 |
|-------|---------|---------------|---------------|-------------|-----------|---------------|---------|-------|------|
| M | Discover / Hero QPS | 放松/开心/微醺/社交/独处/治愈 | **Soft** desiredState | single | relax/happy/lively/quiet | `moodTags` | onPickMood / onQpConfirm | mood_select | 治愈→relax；微醺丢弃；社交→lively；独处→quiet |
| F | Hero QPS / Filter | 轻盈/平衡/浓烈 | **Soft** alcoholIntensity | single | light/medium/strong | `flavor.烈` | onQpConfirm / drinkMatchesFilter | mood_select/filter_apply | 文案改轻柔/适中/浓烈；当前作 Hard，须改 Soft |
| B | Filter / Library | 金/威/朗/伏/龙舌兰(+清酒孤儿) | **Hard** baseSpirit | single | gin/whiskey/rum/vodka/tequila/sake | `baseSpirit`→`baseSpirits`(任一匹配) | drinkMatchesFilter | filter_apply | sake 激活；tequila inactive_hidden；**禁 multi_or** |
| S | more-conditions | 在家/聚会/户外/餐后 | **Soft** scene | single | home/party/outdoor/after_meal | `scenarios` | drinkMatchesFilter(scene) | filter_apply | **C.0-R：Hard→Soft**；合并入主筛选 |
| A | more-conditions | 偏酸/平衡/偏甜 | **Soft** flavorPreference | single | sour/balanced/sweet | `flavor.酸+甜` | drinkMatchesFilter(acidPref) | filter_apply | 文案『酸甜均衡』；当前作 Hard，须改 Soft |
| C | Filter conds | 5分钟内/新手友好/便利店材料/无需专业工具 | **Hard** productionConstraints | **multi_AND** | quick_5min/beginner/convenience/no_tools | `quickFacts`/`collection` | drinkMatchesFilter(conds) | filter_apply | 改由 recipe 结构化判定；quick_5min inactive_redundant；no_tools suspended |
| L | Discover / Library | 经典入门/微醺不醉/便利店5分钟 | content collection | — | classic_entry/light_buzz/convstore_5 | `collection`→`collectionIds[]` | onOpenCollection | filter_apply | 内容分组，非筛选；未来可多值 |

**三问回答（保留）：** ① 微醺/治愈同属 desiredState 维度；② 覆盖均=1 无独立公开支撑；③ Hero QPS+Discover 快捷=软偏好两种深度，Filter=Hard+Soft 结构化处。→ 治愈并入 relax、微醺丢弃（维度收敛 + legacy 映射，非粗暴删标签）。

---

## C. Canonical Taxonomy（见 taxonomy.v1.proposed.json）

- desiredState：`relax`(放松|放松,治愈) `happy`(开心) `lively`(热闹|社交) `quiet`(安静|独处)。
- alcoholIntensity：`light`(轻柔|弱,1-2) `medium`(适中|中,3) `strong`(浓烈|强,4-5，**low_coverage P-4 保留**)。
- flavorPreference：`sour`(偏酸) `balanced`(酸甜均衡) `sweet`(偏甜)。
- scene（Soft）：`home` `party` `outdoor` `after_meal`。
- baseSpirit（Hard）：`gin` `whiskey` `rum` `vodka` `sake`(active) `tequila`(inactive_hidden)；Filter 匹配 `baseSpirits` 任一值，MVP Adapter 显示 `primaryBaseSpirit`。
- productionConstraints（Hard, multi_AND）：`quick_5min`(inactive_redundant) `beginner`(pending_structured_difficulty) `convenience`(active, P-3 proxy) `no_tools`(suspended_unsupported)。
- collection（content）：`classic_entry` `light_buzz` `convstore_5`（→ `collectionIds[]`）。

---

## D. Hard / Soft / Behavioral Matrix（修订）

| Layer | 维度 | Cardinality | 判定源（Canonical） | 当前代码 | C.1 修正 |
|-------|------|-------------|---------------------|----------|----------|
| **Hard** | baseSpirit | single | classification.baseSpirits（任一匹配） | 排除(OR within，multi) | 改 single；维持排除 |
| **Hard** | estimatedMinutes | multi_AND(组内) | recipe.estimatedMinutes | quickFacts 推 | 改结构化；quick_5min inactive_redundant |
| **Hard** | requiredTools | multi_AND | recipe.requiredTools（[]=无需） | 无 | no_tools suspended 待结构化 |
| **Hard** | ingredientAvailability | multi_AND | recipe.ingredients×catalog | collection 近似 | convenience 结构化 |
| **Hard** | explicitDifficulty | multi_AND | recipe.difficulty（approved 才生效） | quickFacts 推 | beginner 由 difficulty==1 |
| **Soft** | desiredState | single | recommendationFeatures.desiredStates | 候选过滤+兜底 | 维持软 |
| **Soft** | alcoholIntensity | single | sensoryProfile.alcoholIntensity | **filter 内 Hard** | **改 Soft Match Tier** |
| **Soft** | flavorPreference | single | sensory sourness/sweetness | **filter 内 Hard** | **改 Soft Match Tier** |
| **Soft** | scene | single | recommendationFeatures.scenes | **Hard 排除** | **改 Soft Match Tier** |
| **Behavioral** | favorite/makeComplete/repeatMake/swapAway/recentExposure/diversity | — | behaviorStore/favorites/session | 仅记录 | **Phase C.1 不实现**；Phase D |

> 不同 Hard 维度之间 AND；productionConstraints 组内 multi 选择也 AND。Soft 维度不排除，只影响 Match Tier 排序（§E）。

---

## E. Recommendation Feature Contract + Match Tier（Phase C.1 允许规则式，禁 behavioral）

**Phase C.1 允许（非个性化、规则式）：**
- Hard Filter：Hard 维度 AND 排除，得 Hard-eligible 候选集。
- Match Tier（对 Hard-eligible 集，按 Soft 匹配度分层，非打分/非 behavioral）：
  1. **exact soft match**：所有已选 Soft 维度均命中。
  2. **partial soft match**：部分 Soft 维度命中。
  3. **hard-eligible fallback**：仅满足 Hard、无 Soft 命中。
- **诚实 fallback 文案**：Soft 无强匹配时显示「最接近的是这几杯」，不伪造 Match%。
- 0 结果（Hard 全排除）：显式「0 杯」+ 建议放宽（点名可放宽的 Hard 维度）+ 清除按钮。

**Phase C.1 禁止（→ Phase D）：** behavior-based score、makeComplete/favorite/swapAway 加权、recentExposure penalty、diversity、Preference Profile、Match %、不透明 finalScore、个性化推荐。

**特征登记（仅声明，派生不持久化）：** baseMatch(Hard) / desiredStateMatch / alcoholIntensityDistance / sweetness·sournessDistance / sceneMatch / ingredientAvailability。
> `constraints` 与 `flavorPreferenceDerived` **不再作为 Canonical 持久字段**——分别由 recipe+ingredient-catalog 与 sensoryProfile 动态派生（Validator 校验、Adapter 输出，但非第二事实源，§F/§4）。

---

## F. Drink Data Contract（见 drinks.schema.proposed.json — R2 修订）

模块化 envelope：`schemaVersion`/`catalogVersion`/`drinks[]`；Drink 分区 `identity / classification / recipe / sensoryProfile / recommendationFeatures / presentation / content / provenance`。

**Classification（R2 §6/§7）：** `primaryBaseSpirit`（∈ baseSpirits，显示/单值匹配用，Validator 查包含）+ `baseSpirits[]`（Filter 匹配任一）+ `category` + `glass`（**Runtime-ready Tier-1**，驱动 Mini Drink Visual；缺失不得崩溃）。

**recipe（Tier-1）：** `ingredients[]`（结构化 `{ingredientId, amount{quantityType,value,unit,text}, optional}`，禁止伪造精确值）/ `steps[]` / `estimatedMinutes` / `difficulty`（draft 可 null，approved 1/2/3，beginner 仅已审核生效）/ `requiredTools[]`（**空数组 = 无需工具；删 `none` 枚举**）。

**sensoryProfile（Tier-1，1–5 数值）：** alcoholIntensity/sweetness/sourness/bitterness/refreshment + `body`（draft 可 null+needsReview，不进 Soft Match；approved 1–5）+ **`annotationMeta{methodVersion, rationale, confidence}`**（confidence = sensoryConfidence 唯一事实源）。

**recommendationFeatures（Tier-1）：** `desiredStates[]` / `scenes[]` + **`annotationMeta{methodVersion, rationale, confidence}`**（confidence = recommendationConfidence 唯一事实源）。**不持久化 `constraints` / `flavorPreferenceDerived`**。

**presentation（Tier-2）：** `liquid`（可选；缺失时 Adapter 必须定义确定性 fallback 渲染）/ `colorHex` / `quickFacts`（Presentation Content ONLY，由结构化事实生成，不得反充事实源）/ `servingTempC` / `glassVolumeMl`。

**content（Tier-1）：** `summary` / `reasons[]`（Reason 对象）/ `story` / `altText` / **`collectionIds[]`**（canonical ID 数组，现有 8 杯单值，未来可多值）/ `barNotes`（自由文本 ONLY）。

**provenance（Tier-1）：** `recipeConfidence`（唯一事实源）+ `sources`（draft 可 null，approved 非空）+ `reviewStatus`（draft/review/approved）。**删除重复 sensory/recommendation confidence**。

**draft / approved 两级准入（§2，schema `Drink.allOf if/then`）：**
- **draft / review**：body 可 null、difficulty 可 null、次要字段可 null、三段 confidence 均可 needsReview、sources 可 null、desiredStates/scenes 可空数组、annotationMeta.rationale 可 null。
- **approved**（reviewStatus=approved 触发 then）：所有 Tier-1 非空；body ∈ 1..5；difficulty ∈ {1,2,3}；requiredTools 结构化（空数组合法）；sources 非空（minItems1）；**三段 confidence（provenance.recipeConfidence + sensoryProfile.annotationMeta.confidence + recommendationFeatures.annotationMeta.confidence）均 ∈ {high,medium,low}，均不得 needsReview**；**desiredStates minItems=1、scenes minItems=1**；**sensoryProfile / recommendationFeatures 的 annotationMeta.rationale 均为非空字符串**；Schema 校验通过。**Schema 不含 `canonical` 属性，仅以 reviewStatus 判定准入（approved=可进 catalog.v1.json）。**

**Adapter**：Canonical → 当前 Drink（moodTags/quickFacts/flavor 词/scenarios/单值 baseSpirit←primaryBaseSpirit/文本 amount/glass→Mini Drink Visual）。

---

## G. Research Card（见 research-card.template.md）

三分区（客观事实分级来源 / 结构化编辑标注带 method+rationale+confidence / 自由 barNotes）+ 结构化 recipe + 数值 sensory（body 可 null）+ canonical 特征（无 constraints/flavorPreferenceDerived）+ `primaryBaseSpirit` + `collectionIds[]` + 候选 Canonical JSON（含 `annotationMeta`、无重复 confidence）+ **Schema 校验 13 项**（AJV + 引用 + 包含 + 枚举 + 派生一致 + 三段 confidence 准入 + 推荐完整性）+ Review 结论。所有新候选初始 `reviewStatus=draft`（Schema 无 canonical 属性；approved=可进 catalog）未知=null/needsReview。

---

## H. Source & Confidence Policy（见 source-policy.md）

- B 方案强度：核心≥2（含1高质量），次要 1 高质量一手可接受、无则 null+needsReview，禁为次要字段凑低质量双源。
- **confidence 唯一事实源（§3）**：`recipeConfidence` ∈ provenance；`sensoryConfidence` ∈ sensoryProfile.annotationMeta；`recommendationConfidence` ∈ recommendationFeatures.annotationMeta。禁止重复保存。
- 编辑标注三分类；流转禁未审核 AI 直写码。
- **§7 Catalog Research Execution Authority**：C.1A 后 WorkBuddy 可自主联网，但须 Coverage Gap 驱动、禁止自批自过（详见 §L2）。

---

## I. Coverage Audit（修订 · 按维度门槛）

| Value | Matching | Coverage | Gate | Eligibility |
|-------|----------|----------|------|-------------|
| relax | whiskey-sour, old-fashioned, whiskey-highball, sake-sour(治愈) | 4 (50%) | soft 比例 | public |
| happy | gin-tonic, mojito, cosmopolitan, tom-collins | 4 (50%) | soft 比例 | public |
| lively | gin-tonic, mojito, cosmopolitan, tom-collins | 4 (50%) | soft 比例 | public |
| quiet | whiskey-sour, old-fashioned, sake-sour | 3 (37.5%) | soft 比例 | public |
| light/medium/strong | 3 / 4 / 1 | 37.5/50/12.5% | soft 比例 | public（**strong low_coverage P-4 保留**） |
| gin/whiskey/rum/vodka/sake | 2/3/1/1/1 | — | base>=1 | public(active) |
| **tequila** | — | 0 | base>=1 | **inactive_hidden（不可点击）** |
| home/party/outdoor/after_meal | 7/4/2/3 | — | soft 比例 | public |
| sour/balanced/sweet | 5/4/6 | — | soft 比例 | public |
| quick_5min | 8 | 100% | 结构化 | **inactive_redundant** |
| beginner | 结构化 difficulty 待定 | — | 结构化 | pending_structured_difficulty |
| convenience | 2 | 25% | 结构化 | active(P-3 proxy 过渡) |
| no_tools | 无结构化 tools | — | 结构化 | **suspended_unsupported** |

> **P-5 里程碑**：首里程碑 = 30 杯；达 30 须重做 Coverage Audit，再定 40/50；不得仅因数量达 30 自动通过。

---

## J. Migration Audit（见 current-catalog-migration-audit.md）

8 杯 canonical 映射：desiredState/scene/flavor legacy 无损（除 heal→relax、微醺丢弃）；缺口集中在 recipe 结构化（minutes/difficulty/tools/ingredients）、sensory 数值化(+body=null/needsReview P-1)、confidence（annotationMeta P-2/P-3 来源位置）、collectionIds（P-8）；sake 修孤儿。Adapter 保 UI 行为。**全部以 draft 状态迁入**。零 Storage 迁移。

---

## K. UI IA Options（Filter 结构）

**Option K-2（推荐）· 扁平化主筛选 + Match Tier**
- 主筛选单页：baseSpirit(Hard,single) / alcoholIntensity(Soft,single) / flavorPreference(Soft,single) / scene(Soft,single) / productionConstraints(Hard,multi_AND，仅显示 active 项)。
- **合并 more-conditions 进主筛选**，删独立「更多条件」孤儿 sheet（修 UX-IA-1）。
- Hard 排除 → Soft Match Tier 分层（exact/partial/fallback）→ 诚实文案 / zero-result recovery。
- tequila 不显示；quick_5min/no_tools 依 status 隐藏。

**Option K-1（备选）· 最小修正**：保留 more-conditions 壳，仅把 feels/acid/scene 改 Soft。改动小但孤儿入口仍在。

**入口边界**：Hero QPS=冷启两问（软，写 recCtx）；Discover 快捷状态=一键软候选；Filter=Hard 排除+Soft Match Tier。三者同 desiredState 维度不同深度，职责清晰不竞争。

---

## L. Catalog Expansion Workflow

search → Research Card(三分区/分级来源) → 冲突比较 → 候选 Canonical JSON → Schema 校验 → Review(三段 confidence) → catalog.v1.json → Adapter → 运行时。**Coverage Gap 驱动选酒**（补 base spirit / desired state / alcohol intensity / flavor / scene / production constraint 缺口），非「最有名的 N 杯」。Pilot 首批 5–8 杯，通过后每批 8–12 杯，目标 **首里程碑 30 杯**（P-5）。

---

## L2. Catalog Research Execution Authority（C.0-R2 §10，详见 source-policy §7）

**前提**：仅 Phase C.1A 基础设施（catalog.v1.json + schema + validator + ingredient/source registry + 8 杯 draft migration + Runtime Adapter）**完成且经用户确认**后，授予 WorkBuddy 自主联网研究权。

**授权**：WorkBuddy 不需等用户逐杯指定，可自主联网；但**必须 Coverage Gap 驱动选酒**。

**每批流程**：①读最新 taxonomy/catalog/coverage → ②识别缺口 → ③输出候选酒池+每杯补缺口 → ④Pilot 5–8 杯 → ⑤自主搜索 → ⑥生成 `research/<drink-id>.md` → ⑦比较核心配方来源 → ⑧记录冲突取舍 → ⑨生成 Candidate JSON → ⑩跑 Schema/ID/Reference/Coverage 校验 → ⑪输出 Batch Review Report → ⑫**STOP 等用户确认** → ⑬批准后合 catalog.v1.json → ⑭重跑覆盖审计+Adapter 回归 → ⑮Pilot 后每批 8–12 杯扩至 30。

**禁止**：搜索直写 Runtime 代码；未审核进 catalog；自批自过；为 Schema 编造数据；低质量凑双源；忽略冲突；一次性导入 30–50；把 collection proxy 当材料可得性事实。

**新候选初始**：`reviewStatus=draft`（Schema 无 canonical 属性；approved=可进 catalog）· 未知=null/needsReview。

**环境降级（无联网）**：不得声称完成搜索；仅生成候选酒池 + 检索任务包（列明待搜字段与来源要求），等外部结果。

---

## M. File-by-File Future Plan（R2 不实施）

| 文件 | 动作 | 阶段 |
|------|------|------|
| `catalog.v1.json` | 新建 envelope + 8 杯 canonical（**draft** 状态） | C.1A |
| `ingredient-catalog.v1.json` / `source-registry.v1.json` | 新建 | C.1A |
| `drinks.schema.json` / `taxonomy.v1.json` | proposed 转正式（含 if/then 准入、annotationMeta、primaryBaseSpirit、collectionIds） | C.1A |
| `utils/validator.ts` | **新建 AJV draft-07 校验 + 8 项检查**（dup id / ingredientId ref / sourceRef ref / primaryBaseSpirit⊆ / approved admission / taxonomy enum / 派生一致 / 结构） | C.1A |
| `utils/catalog-adapter.ts` | 新建 Canonical→Drink Adapter（含 primaryBaseSpirit→单值 baseSpirit、glass→Visual、liquid fallback、collectionIds→collection 兼容） | C.1A |
| `utils/drinks.ts` | 改读 catalog + Adapter；保留类型 | C.1A |
| `utils/filter.ts` | alcoholIntensity/flavor/scene 改 Soft Match Tier；base single 匹配 baseSpirits；production 结构化；移除 no_tools/quick_5min 显示 | C.1B |
| `pages/discover/discover.ts` | MOODS→canonical(4 值)；治愈/微醺处理 | C.1B |
| `pages/filter/*` + `components/more-conditions/*` | 扁平化合并 | C.1B |
| `pages/library/library.ts` | baseChips 加清酒、隐藏龙舌兰 | C.1B |
| `utils/behavior.ts` | （Phase D）swap_away / re-ranking | D |

> 零 Storage 迁移：session 单例 + behaviorStore 只读容忍 legacy + favorites 不变。

---

## N. Runtime Retest Scope（新编号，不覆盖原正式编号）

**保持不变（原 Phase B/C Joint Runtime Acceptance）：** C-3 Base Spirit 单选 · C-4 Mood 原地推荐 · C-5 pendingReroll · C-8 Filter Session/Clear · C-10 Hero QPS。

**新增（独立命名）：**
- `C1A-DATA-*`：catalog schema 校验（AJV draft-07 + 13 项检查：dup id / ingredientId ref / sourceRef ref / primaryBaseSpirit⊆ / approved admission / 三段 confidence 准入 / desiredStates+scenes minItems / rationale 非空 / taxonomy enum / 派生一致 / collection ref / 无 'none' / no-unknown-property）/ 8 杯 canonical 完整（draft）/ 三段 confidence 位置正确 / primaryBaseSpirit⊆baseSpirits / collectionIds 兼容 / annotationMeta 存在 / 无 canonical 属性 / 无 constraints/flavorPreferenceDerived 持久字段。
- `C1A-ADAPTER-*`：Adapter 还原当前 UI 行为等价；sake 可筛、tequila 不现；glass 渲染不崩溃（liquid 缺失 fallback）；collectionIds→单值 collection 兼容。
- `C1B-FILTER-*`：base single-select（匹配 baseSpirits 任一，不可 multi）；production multi_AND；Hard 维度间 AND。
- `C1B-SOFT-*`：alcoholIntensity/flavor/scene 软匹配（不剔除）；Match Tier exact/partial/fallback 正确；文案『适中』『酸甜均衡』。
- `C1B-ZERO-*`：Hard 全排除 → 显式 0 + 放宽建议 + 清除；Soft 无强匹配 → 诚实 fallback 文案（无 Match%）。

---

## O. O-1～O-5 决策表（**C.0-R2 全部 APPROVED**）

| Decision | 状态 | 锁定要点 |
|----------|------|----------|
| **O-1 Canonical Taxonomy** | ✅ APPROVED | 4 值 desiredState / 轻柔·适中·浓烈 / sake active + tequila inactive_hidden / 按维度 Coverage Gate / primaryBaseSpirit 引入 |
| **O-2 Canonical Data Contract** | ✅ APPROVED（FINAL CONSISTENCY PATCH 完成） | 模块化 envelope + 数值 sensory + 结构化 recipe + annotationMeta 唯一 confidence + 派生不持久化 + requiredTools `[]` + glass Tier-1 + collectionIds + draft/approved if/then |
| **O-3 Hard/Soft 边界** | ✅ APPROVED | Hard=base+结构化约束；Soft=desiredState/alcohol/flavor/**scene**；Cardinality 锁定；C.1 不实现 behavioral |
| **O-4 Research Workflow** | ✅ APPROVED | B 方案强度 + 三段 confidence（唯一事实源）+ 结构化编辑标注 + 目标 30（P-5） |
| **O-5 Phase 拆分** | ✅ APPROVED | 四段拆分（C.1A→Expansion→C.1B→D）+ 新测试编号 |

---

## P. P-1～P-5 正式锁定（原开放问题已决）

| ID | 决策 | 规则 |
|----|------|------|
| **P-1 body** | 不统一填 3 | 迁移 body=null + annotationMeta.confidence=needsReview，不参与 Soft Match；approved 才须 1–5 |
| **P-2 difficulty** | 初值仅候选 | 迁移数值仅作 Research Card 候选初值，非 approved；draft/review 可 null；approved 1/2/3；beginner 仅对已审核 difficulty 生效 |
| **P-3 convenience** | 允许 legacy proxy | Runtime Adapter 暂用 `collection==convstore_5` 作 legacy_collection_proxy（标 source，非 canon 事实，待 ingredient-catalog 后删） |
| **P-4 strong** | 保留公开 Soft | 标 low_coverage，Expansion 优先补覆盖 |
| **P-5 milestone** | 30 杯首里程碑 | 达 30 须 Coverage Audit 再定 40/50，不自动通过 |

---

## Q. 后续阶段门（R2 确认后）

1. **Phase C.1A — Catalog Foundation**：先输出 **Implementation Plan**（仍不直接编码），覆盖 proposed→formal schema / validator（8 项检查）/ ingredient+source registry / 8 杯 draft migration / Runtime Adapter / UI parity / rollback / C1A-* tests。
2. **Catalog Research Pilot**：须在 C.1A 验证通过后开始（source-policy §7）。
3. **Phase C.1B**：只在目录与覆盖达到可用水平后，再实施 Filter IA / Match Tier / Zero Result。
4. **Phase D**：继续 **NOT APPROVED**。

---

## R. STOP（C.0-R2 + R2.1 闭环）

R2.1 机械一致性修正（Fix 1~5）已完成：6 份设计文件原地一致化（零 Runtime/数据/Store/事件/页面改动），两份 JSON 校验通过；Schema 已无 `canonical` 属性、approved 须三段 confidence 全达标 + desiredStates/scenes 非空 + rationale 非空。

本轮已**额外产出 `phase-c1a-implementation-plan.md`（PLAN ONLY，未开始任何编码）**，覆盖 §A~§J（Scope / File-by-file / Migration Table / Adapter Contract / Validation / UI Parity / Rollback / Tests / Batches / Runtime Verification Boundary）。

**O-1~O-5 + P-1~P-5 + Catalog Research Authority 已全部 APPROVED（见 §O/§P + source-policy §7）。阶段门 §Q 已确认：C.1A → Pilot → C.1B → D；首里程碑 30 杯已确认；C.1A 验证后自主联网扩展已授权。**

**STOP：等待用户批准 `phase-c1a-implementation-plan.md` 后方可进入编码实施。**
