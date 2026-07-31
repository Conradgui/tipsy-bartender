# Phase C.1A — Catalog Foundation · Implementation Plan

> **状态：PLAN ONLY / 不编码。** 本文件是 Phase C.0-R2 + R2.1 + R3 + R4 契约通过后的实施计划，待用户批准后才会进入编码。
> **基线已锁定**：O-1~O-5 ✅ / P-1~P-5 ✅（见 README §O/§P）/ Catalog Research Authority ✅（source-policy §7）/ 阶段门 §Q 确认（C.1A → Pilot → C.1B → D）/ 首里程碑 30 杯确认。
> **本轮修订（R4）落实 6 项阻塞修复**：① 不创建空 `catalog.v1.json`；② C.1A 改为真正 Shadow/Test-Only（零 Runtime 接入）；③ 移除 Runtime Guard 实施；④ Library UI 修改移至 C.1B；⑤ 修正 微醺 映射；⑥ 补充 quickFacts 原样保留规则。详见 §0。
> **核心原则（R4 收敛）**：C.1A 只做「数据基础建设」，正式运行数据切换彻底分离。任何 Draft 不得通过 Feature Flag 成为页面数据源；Approved Gate 不得被开发开关绕过。

---

## 0. Plan Revision Diff（R4，相对 R3 版）

| # | 修订项 | 落点 | 关键变化 |
|---|--------|------|----------|
| 1 | **不创建空 `catalog.v1.json`** | §A / §B / §G / §H | C.1A 仅建 `catalog.migration-draft.v1.json`；**不建** `catalog.v1.json`（Schema `drinks` minItems=1，空数组非法）；第一杯 approved 后才首次生成合法 `catalog.v1.json`；不改 Schema 迁就空目录 |
| 2 | **真正 Shadow / Test Only** | §A / §B / §G / §I | 删除 `useCanonicalCatalog` flag 与 `drinks.ts` Shadow 切换；Runtime 输出 = 原 `FALLBACK_DRINKS`（即当前 `drinks.ts`，不变）；Canonical draft 仅 Node/Mock/Adapter parity；不修改 `drinks.ts` 正式加载路径、不加 `catalog-config`、不让 Runtime require draft、不得让 Draft 进页面；Canonical Runtime Integration 留待 8 杯完成 Review 后或独立 Catalog Integration 阶段 |
| 3 | **移除 Runtime Guard 实施** | §E / §B / §I | 删除 `utils/catalog-guard.ts/.js` 本阶段任务；Node Validator 继续验 Canonical；Adapter 单元测试验 Legacy 输出；Runtime Guard 在正式 Catalog Integration 阶段重设计（canonical 轻量 guard → adapter → legacy 输出 guard，不混为一个） |
| 4 | **Library UI 修改移至 C.1B** | §A / §B / §I | C.1A 不改 `pages/library/library.ts`、不动 `BASE_SPIRITS` UI、不动 清酒/龙舌兰 可见状态；`getBaseSpiritOptions()` 可于 Node 实现并测试，但仅 Node/Mock 输出验证，不接入页面 |
| 5 | **修正 微醺 映射** | §C / §D / §H | 放松→relax / 开心→happy / 社交→lively / 独处→quiet / 治愈→relax / **微醺→deprecated（无 canonical 等价）**；**禁止 微醺→relax**；whiskey-highball 保留 relax 是因原数据含「放松」、微醺标签单独丢弃，不把微醺解释为放松；Shadow/Test 分别验 legacy 迁移结果 / deprecated 处理 / 不扩大用户微醺选择为全部 relax 候选 |
| 6 | **quickFacts 原样保留** | §A / §B / §D | C.1A 迁移草案**原样保留**当前 `presentation.quickFacts`；Adapter 优先输出原始 quickFacts；本阶段**不得**依据未 Review 的 difficulty/estimatedMinutes/requiredTools 候选值重新生成并覆盖现有 quickFacts；结构化派生 quickFacts 的逻辑可实现并测试，但仅作 comparison output，不得替换 Runtime quickFacts |

---

## A. Scope and Non-goals

### A.1 In Scope（仅 C.1A，全部 Node/Mock，零 Runtime 接入）

1. `taxonomy.v1.proposed.json` → 正式 `data/taxonomy.v1.json`（含 R2.1 全部约束）。
2. `drinks.schema.proposed.json` → 正式 `data/drinks.schema.v1.json`（含 draft/approved if/then、annotationMeta、primaryBaseSpirit、collectionIds、13 项校验语义）。
3. 新建 `data/catalog.migration-draft.v1.json`：**8 杯 canonical（draft 状态）**——供 Node Schema / Adapter / Parity 测试，**不进 Runtime**。
4. 新建 `data/ingredient-catalog.v1.json`（配料词条：id/name/category/abv?，支撑 ingredientId 引用 + 未来 ingredientAvailability）。
5. 新建 `data/source-registry.v1.json`（C.1A 可为空 `{}` Skeleton，但引用校验必须可工作）。
6. 新建 `scripts/validate-catalog.js`（**Node-only**）：AJV draft-07 + 13 项检查（见 §E）。**先审计/建立 `package.json` 与 `ajv` devDependency**（当前仓库无 package.json）。
7. 新建 `scripts/canonical-adapter.js`（**Node-only**）：Canonical → Legacy `Drink` 等价输出，**仅用于 Node parity 对比**；非运行时代码，不被小程序 import。
8. 新建 `scripts/fixtures/legacy-baseline.json`：当前 `miniprogram/utils/drinks.ts` 导出快照（作为 parity 基准，运行时本身不变）。
9. 新建 adapter 输出 fixtures + positive/negative 校验测试 + legacy parity 报告。
10. 文档：Rollback 方案、C.1A Foundation Report。

### A.2 Out of Scope（本阶段不做）

- **`catalog.v1.json` 正式文件**（留给第一杯 approved 后生成）。
- **`utils/drinks.ts` Runtime 数据加载路径切换**（Runtime 继续用当前 `Drinks` 数组，行为不变）。
- **`utils/catalog-config.ts` Feature Flag**（不引入；无运行开关）。
- **`utils/catalog-guard.ts` Runtime Integration**（移至正式 Catalog Integration 阶段）。
- **`pages/library/library.ts` 修改**（清酒/龙舌兰可见状态、base 选项来源切换 → C.1B）。
- **Discover / Filter 页面修改**（Filter IA / Soft Match / Zero-result → C.1B）。
- **Draft 数据 DevTools 渲染**（Draft 不进页面，无真机 Draft 验收）。
- **Catalog Research Pilot 联网搜索**（→ C.1A 验证通过后才授权；C.1A 本身不联网、不虚构来源）。
- Behavioral Ranking / makeComplete / favorite / swapAway / exposure / diversity / Preference Profile / Match %（→ Phase D）。
- 任何 Storage 迁移、事件结构变更、`behaviorStore` 改写。

---

## B. File-by-File Plan

| 文件 | 动作 | 阶段 | 职责 | TS/JS 同步 |
|------|------|------|------|-----------|
| `data/taxonomy.v1.json` | 新建（proposed 转正） | C.1A | Canonical Taxonomy 单一事实源（维度/值/legacy 映射/coverage gate/status） | JSON 不需编译 |
| `data/drinks.schema.v1.json` | 新建（proposed 转正） | C.1A | Canonical 数据契约（draft/approved if/then、annotationMeta、primaryBaseSpirit、collectionIds、13 项语义） | JSON |
| `data/catalog.migration-draft.v1.json` | 新建（8 杯 draft） | C.1A | **迁移草案**：供 Node Schema / Adapter / Parity 测试，不进 Runtime | JSON |
| `data/ingredient-catalog.v1.json` | 新建 | C.1A | 配料词条（id/name/abv?/category），支撑 ingredientId 引用 + 未来 ingredientAvailability | JSON |
| `data/source-registry.v1.json` | 新建（可空 Skeleton） | C.1A | 来源注册（key→{title,url,type,reliability}）；C.1A 可为 `{}`，但引用校验必须可工作 | JSON |
| `scripts/validate-catalog.js` | 新建（Node-only） | C.1A | AJV draft-07 校验 + 13 项检查（CI / migration / pre-merge）；**先审计并初始化 `package.json` + `ajv` devDependency + 提交 lockfile** | 纯 Node，不进小程序 |
| `scripts/canonical-adapter.js` | 新建（Node-only） | C.1A | Canonical → Legacy `Drink` 等价输出（见 §D）；**仅供 Node parity 对比，不被小程序 import** | 纯 Node |
| `scripts/fixtures/legacy-baseline.json` | 新建 | C.1A | 当前 `drinks.ts` 导出快照（parity 基准） | JSON |
| `package.json` (+ `package-lock.json`) | 新建 | C.1A | Node 工具链（仅含 `ajv` devDep）；**不污染小程序运行时** | — |
| `miniprogram/utils/drinks.ts` 及所有页面 | **不修改** | C.1A | 运行时继续用当前 `Drinks` 数组（= `FALLBACK_DRINKS`），行为完全不变 | — |

**事实源定位（修正文案）**：
- Canonical 是**上游目标契约**；C.1A 仅把 8 杯抽成 draft 并验证其符合 Schema，供未来 Catalog Integration 复用。
- **C.1A 不宣称 Runtime 已停止依赖 `quickFacts`**：旧 Filter 仍按现状消费 `drinks.ts` 内联 `quickFacts`，行为不变；Adapter 派生 quickFacts 的逻辑仅作 comparison output。
- 现有 `MOODS`/`FEELS`/`SCENES`/`ACID` 等 UI 数组与 `BASE_SPIRITS` 常量**本阶段不变**；Discover/Hero/Filter/Library 全部保持当前行为。

---

## C. Migration Table（8 杯逐杯 → Canonical draft）

> 所有 8 杯 `reviewStatus=draft`（Schema 无 `canonical` 属性；approved 才进 `catalog.v1.json`）。`body=null`+`sensoryProfile.annotationMeta.confidence=needsReview`（P-1）。`difficulty` 初值仅候选（P-2），draft 可 null。
> **来源纪律（Fix 5/R3）**：C.1A 不联网，不预填 IBA/Difford's/品牌页；无真实来源 → `sources=null`、`recipeConfidence=needsReview`；外部来源补齐留 Catalog Research Pilot。`source-registry.v1.json` C.1A 可为空 Skeleton。
> **quickFacts（R4 Fix 6）**：`presentation.quickFacts` **原样保留**当前 `drinks.ts` 文本，不依候选结构化字段重生成。

| # | canonical id | primaryBaseSpirit | baseSpirits | requiredTools | estimatedMinutes | draft difficulty | alcoholIntensity(1-5) | sweetness/sourness/bitterness/refreshment(1-5) | body | recipeConfidence | sensory/reco confidence | collectionIds | desiredStates（Shadow/Test） | 来源状态 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | whiskey-sour | whiskey | [whiskey] | [shaker,strainer] | 5 | 1(候选) | 3 | 酸甜中/苦低/清爽强（待定） | null | **needsReview** | **needsReview** / **needsReview** | [classic_entry] | [relax, happy]（放松+开心） | 无真实来源(sources=null) |
| 2 | gin-tonic | gin | [gin] | [] | 3 | 1(候选) | 3 | 低甜/中酸/中苦/高清爽（待定） | null | **needsReview** | **needsReview** / **needsReview** | [classic_entry] | [lively, happy]（社交+开心） | 无真实来源(sources=null) |
| 3 | mojito | rum | [rum] | [muddler] | 5 | 2(候选) | 2 | 中甜/中酸/低苦/高清爽（待定） | null | **needsReview** | **needsReview** / **needsReview** | [light_buzz] | [happy, lively]（开心+社交） | 无真实来源(sources=null) |
| 4 | cosmopolitan | vodka | [vodka] | [shaker,strainer] | 4 | 2(候选) | 3 | 中甜/中酸/低苦/中清爽（待定） | null | **needsReview** | **needsReview** / **needsReview** | [light_buzz] | [happy, lively]（开心+社交） | 无真实来源(sources=null) |
| 5 | old-fashioned | whiskey | [whiskey] | [bar_spoon] | 4 | 2(候选) | 4 | 低甜/中酸/中苦/低清爽（待定） | null | **needsReview** | **needsReview** / **needsReview** | [classic_entry] | [relax]（放松） | 无真实来源(sources=null) |
| 6 | tom-collins | gin | [gin] | [shaker,strainer] | 4 | 1(候选) | 2 | 中酸/中甜/低苦/高清爽（待定） | null | **needsReview** | **needsReview** / **needsReview** | [light_buzz] | [lively, happy]（社交+开心） | 无真实来源(sources=null) |
| 7 | whiskey-highball | whiskey | [whiskey] | [] | 2 | 1(候选) | 3 | 低甜/中酸/低苦/高清爽（待定） | null | **needsReview** | **needsReview** / **needsReview** | [convstore_5] | **[relax]**（仅「放松」→relax；「微醺」标签 deprecated 单独丢弃，不映射为 relax） | 无真实来源(sources=null) |
| 8 | sake-sour | sake | [sake] | [shaker,strainer] | 3 | 1(候选) | 2 | 中甜/中酸/低苦/中清爽（待定） | null | **needsReview** | **needsReview** / **needsReview** | [convstore_5] | [relax]（放松+治愈，均→relax，去重） | 无真实来源(sources=null) |

- **Collection 分布（重算自真实 drinks.ts）**：`classic_entry=3`（whiskey-sour / gin-tonic / old-fashioned）、`light_buzz=3`（mojito / cosmopolitan / tom-collins）、`convstore_5=2`（whiskey-highball / sake-sour）。C.1A 每杯仅 `collectionIds[0]`，不新增第二集合；迁移后分布须与原 `collection` 分布一致（见 §H parity test）。
- **ingredient mapping**：每杯 `recipe.ingredients[]` 用 `ingredientId` 指向 `ingredient-catalog.v1.json`（如 `whiskey`/`gin`/`lime-juice`/`soda-water`/`simple-syrup`/`cranberry-juice`/`cointreau`/`sake`/`egg-white`/`mint-leaf`/`angostura-bitters` 等）。精确量→`exact(value+unit)`；补满→`to_top_up(text)`；角/块/个/片→`count(unit)`；滴→`dash`；茶匙→`exact(unit tsp)`。禁止伪造精确值（无来源时 `text` 描述）。
- **微醺 处理（R4 Fix 5）**：`whiskey-highball` 原 moodTags = [放松, 微醺]；迁移 draft 的 `desiredStates=[relax]`（来自「放松」），「微醺」标签单独丢弃（deprecated，无 canonical 等价）。**严禁**将「微醺」整体解释为放松、或将用户「微醺」选择扩大为全部 relax 候选。Shadow/Test 须分别验证：① legacy 数据迁移结果；② deprecated 标签处理；③ 不扩大 relax 候选范围。
- **desiredStates 仅用于 Shadow/Test 验证**：C.1A 运行时 Discover/Hero 直接消费 `drinks.ts` fallback 的 6 中文 `moodTags`，不作 canonical 解析（见 §D）。

---

## D. Canonical→Legacy Adapter Contract（Node-only 等价输出）

> **R4 Fix 2 核心**：Adapter 实现于 `scripts/canonical-adapter.js`，**仅供 Node parity 对比**，不被小程序 import。Runtime 不调用 Adapter、不加载 draft、不切换数据源。

### D.1 字段映射

| Canonical 字段 | → Legacy `Drink` 字段 | 规则 |
|----------------|----------------------|------|
| `identity.id` / `name` / `enName` | `id` / `name` / `enName` | 直映 |
| `classification.primaryBaseSpirit` | `baseSpirit`（中文） | 经 `taxonomy.baseSpirit` 映射：gin→金酒、whiskey→威士忌、rum→朗姆、vodka→伏特加、sake→清酒、tequila→龙舌兰（tequila 仅 inactive_hidden，不会出现在 catalog draft） |
| `classification.baseSpirits[]` | （未来 Filter 用 `baseSpirits` 任一匹配；Legacy 单值 `baseSpirit` 取 primary） | C.1A 仅输出 primary；C.1B 启用 baseSpirits 任一匹配 |
| `classification.glass` | Mini Drink Visual 杯型 | highball/rocks/coupe/collins 直映；缺失不得 undefined/崩溃 |
| `sensoryProfile.alcoholIntensity` (1-5) | `flavor.烈` | **1-2→弱 / 3→中 / 4-5→强** |
| `sensoryProfile.sweetness` (1-5) | `flavor.甜` | **1-2→弱 / 3→中 / 4-5→强** |
| `sensoryProfile.sourness` (1-5) | `flavor.酸` | **1-2→弱 / 3→中 / 4-5→强** |
| `sensoryProfile.bitterness` (1-5) | `flavor.苦` | **1-2→弱 / 3→中 / 4-5→强**（**不得忽略**，否则 Detail Flavor Profile 不等价） |
| `sensoryProfile.refreshment` (1-5) | `flavor.清爽` | **1-2→弱 / 3→中 / 4-5→强**（**不得忽略**） |
| `sensoryProfile.body` | （**不进入** Legacy `flavor`；body=null 时更不参与） | — |
| `recommendationFeatures.desiredStates[]` | `moodTags`（中文） | 反向映射 relax→放松 / happy→开心 / lively→热闹 / quiet→安静。**仅 Shadow/Test 断言用**，不接入 C.1A 运行时 |
| `recommendationFeatures.scenes[]` | `scenarios`（中文） | home→在家、party→聚会、outdoor→户外、after_meal→餐后 |
| `content.collectionIds[]` | `collection`（单值中文） | adapter 取首个；canonical→中文（classic_entry→经典入门、light_buzz→微醺不醉、convstore_5→便利店5分钟）；兼容现有单值消费 |
| `content.summary` / `story` / `altText` / `reasons[]` | `summary` / `story` / `altText` / `reasons` | 直映；`reasons` 由 `Reason{text,annotationRationale,confidence}` 取 `text` |
| `presentation.quickFacts` | `quickFacts` | **原样保留 catalog 内 `presentation.quickFacts`**；缺则 adapter 由结构化事实生成（**仅 comparison output，不得替换 Runtime quickFacts**）。结构化派生规则：新手友好←difficulty==1 / 便利店材料←collection==convstore_5 / 5分钟内←estimatedMinutes<=5 / 无需专业工具←requiredTools==[] |
| `presentation.liquid` | Hero 渐变 LIQUID key | **缺失时的确定性 fallback**：依 `glass` 或默认渐变（如 highball→默认冷色），不得 undefined/崩溃 |
| `presentation.colorHex` / `servingTempC` / `glassVolumeMl` | （Detail 次要展示） | 可空；缺则 Detail 用占位 |

> **Legacy Flavor 文案红线（Fix 2/R3）**：数值域统一映射 弱/中/强；**严禁**把 轻柔 / 适中 / 浓烈 / 偏酸 / 酸甜均衡 / 偏甜 写入 Legacy `flavor` 字段。UI 文案（轻柔/适中/浓烈、偏酸/酸甜均衡/偏甜）由 **UI/Filter Adapter 另行派生**（C.1B 接入），C.1A 不接入。bitterness/refreshment 必须映射入 `flavor.苦`/`flavor.清爽`，否则 Detail 风味面板不等价。

### D.2 Mood 映射：仅 Shadow / Test（Fix 3/R3 + 微醺修正 R4）

> **C.1A 不把 canonical 状态接入运行时**。Discover/Hero 在 C.1A 仍直接消费当前 `drinks.ts` 的 6 个中文 `moodTags`（放松/开心/社交/独处/治愈/微醺），运行逻辑完全不变。下方映射仅在 Node 测试下断言正确性；四态 UI 与推荐逻辑切换留 C.1B。

```
正向 legacy→canonical（Shadow/Test 验证用）:
  放松→relax, 开心→happy, 社交→lively, 独处→quiet, 治愈→relax
  微醺→deprecated（无 canonical 等价，单独丢弃，严禁映射为 relax）
反向 canonical→中文（Shadow/Test 验证用）:
  relax→放松, happy→开心, lively→热闹, quiet→安静
```

**legacy_collection_proxy（P-3）**：`collection==convstore_5` 仅作「便利店材料可得性」过渡代理；adapter 产出 quickFacts「便利店材料」时标记 `source=legacy_collection_proxy`，不写入 canonical `ingredientAvailability`；ingredient-catalog 完整后删除该代理。

---

## E. Validation Plan（仅 Node Validator；无 Runtime Guard）

### E.1 Node Validator — `scripts/validate-catalog.js`（CI / migration / pre-merge）

- **依赖前置（Fix 6/R3）**：当前仓库**无 `package.json`**。`B3` 必须：① 审计并初始化 `package.json`；② 安装 `ajv`（devDependency，固定版本）+ 提交 `package-lock.json`；③ **不得假设 AJV 已存在于运行时/小程序**。
- **职责**：AJV draft-07 结构校验 + 全部 13 项检查。仅对 `data/catalog.migration-draft.v1.json` 与阴性测试 fixtures 运行。

**13 项检查（来自 schema `$meta.r2_validation_checklist`）**：
1. AJV draft-07 结构校验（`catalog.migration-draft.v1.json` 对 `drinks.schema.v1.json`）。
2. duplicate drink `id` 检查。
3. `ingredientId` 引用检查（全部指向 `ingredient-catalog.v1.json` 已登记 id）。
4. `sourceRef` 引用检查（`provenance.sources` 全部指向 `source-registry.v1.json` key；C.1A 因 sources=null 此项对 8 杯为空集通过）。
5. `primaryBaseSpirit` ∈ `baseSpirits` 包含检查。
6. approved admission：`reviewStatus=approved` 时 Tier-1 非空、body∈1..5、difficulty∈{1,2,3}、requiredTools 结构化、sources 非空。
7. **三段 confidence 准入**：`reviewStatus=approved` 时 `provenance.recipeConfidence` + `sensoryProfile.annotationMeta.confidence` + `recommendationFeatures.annotationMeta.confidence` 均 ∈ {high,medium,low}，均不得 needsReview。
8. **approved 推荐完整性**：`reviewStatus=approved` 时 `desiredStates` minItems=1、`scenes` minItems=1、`sensoryProfile.annotationMeta.rationale` 与 `recommendationFeatures.annotationMeta.rationale` 均非空字符串。
9. taxonomy enum 检查（所有 canonical ID 属于 `taxonomy.v1.json`）。
10. 派生字段一致性（`constraints` / `flavorPreferenceDerived` 不得作为持久字段写入；由 recipe+ingredient-catalog / sensoryProfile 动态派生）。
11. collection reference（所有 `collectionIds` ∈ {classic_entry,light_buzz,convstore_5}）。
12. 无 `'none'` 枚举（`requiredTools` 仅 `[]` 表无需工具）。
13. no unknown properties（Drink 及各区 `additionalProperties:false`）。

> C.1A 阶段 8 杯均为 `draft`，检查 6/7/8（approved 专属）对 8 杯不触发；校验重点在 1/2/3/4/5/9/10/11/12/13 + 结构完整。检查 6/7/8 在 Catalog Pilot 合并 `approved` 杯时通过阴性 fixture 强制验证。

### E.2 Runtime Guard — 不在本阶段实施（R4 Fix 3）

- **移除** `utils/catalog-guard.ts/.js` 实施任务。
- Node Validator 继续验证 Canonical（§E.1）；Adapter 单元测试继续验证 Legacy 输出（§H）。
- Runtime Guard 在**正式 Catalog Integration 阶段**重新设计，未来若实施必须明确三段式顺序：**canonical 轻量 guard → adapter → legacy 输出 guard**，不得混为一个 Guard。
- 因 C.1A 不接入 Runtime，本阶段无 Runtime 守卫需求。

---

## F. Legacy Parity Plan（Node Adapter 输出对比，非 Runtime 渲染）

| 维度 | 等价证据（Node parity 须通过） |
|------|------------------------|
| 8 杯全部可显示 | adapter 输出 8 个 Legacy `Drink`，字段齐；与 `legacy-baseline.json` 杯数一致（8） |
| Detail 内容不丢失 | summary/story/altText/reasons/steps/ingredients 直映；**`flavor` 五维（酸/甜/苦/烈/清爽）经数值映射等价**（见 §D.1） |
| Mixing 配方与步骤不变 | `recipe.steps` + `recipe.ingredients` 经 adapter 还原为原文本 amount + 步骤顺序，与 baseline 一致 |
| id 不变 | `identity.id` == baseline `id` → 未来 `favorites` key 无需迁移 |
| Hero Visual 不崩溃（逻辑） | `presentation.liquid` 缺失时 adapter 依 `glass` fallback；Mini Drink Visual 输入确定（Node 断言 fallback 非空） |
| Collection 分布等价 | `collectionIds[0]`→中文单值后，分布须等于原 `collection`：classic_entry=3 / light_buzz=3 / convstore_5=2（自动 parity test，见 §H） |
| quickFacts 原样 | adapter 输出 `quickFacts` == baseline `quickFacts`（R4 Fix 6：不重生成覆盖） |
| 不扩大 relax 候选 | whiskey-highball 的 deprecated「微醺」不进入 desiredStates；adapter 反向映射 relax→放松 仅 1 中文标签，不扩散（§D.2） |

> **Runtime 不变论证**：上述 parity 是 Node adapter 输出 vs `legacy-baseline.json` 的对比报告；运行时 `drinks.ts` 与所有页面**未触碰**，行为必然与现状一致。因此「UI parity」在 C.1A 以**文档级 + Node 对比**形式交付，不做 Draft 真机渲染。

---

## G. Shadow Mode & Approved Gate（零 Runtime 接入 / Rollback 方案）

### G.1 零 Runtime 接入（R4 Fix 2）

- **Runtime 输出 = 原 `FALLBACK_DRINKS`**（即当前 `miniprogram/utils/drinks.ts` 内联 `Drinks` 数组），本阶段**不修改任何加载路径**。
- Canonical 迁移草案（`catalog.migration-draft.v1.json`）**仅用于 Node 校验 / Adapter parity / 测试**，不得被小程序 `require`、不得进入任何页面。
- 无任何 Feature Flag 控制 Draft 是否成为数据源；Approved Gate 不得被开发开关绕过。
- **Canonical Runtime Integration 留待**：现有 8 杯完成 Review（或 Catalog Pilot 完成后）后，或独立的 **Catalog Integration 阶段** 再设计接入。

### G.2 Approved Gate（未被绕过）

- 只有 `reviewStatus=approved` 的酒才允许进入 `catalog.v1.json`。
- C.1A 的 8 杯均为 `draft`，只落在 `catalog.migration-draft.v1.json`；**C.1A 不创建 `catalog.v1.json`**（Schema `drinks` minItems=1，空数组非法；见 R4 Fix 1）。
- 迁移流程不得绕过 Approved Gate：不允许「因为是从 `drinks.ts` 迁来的就直接 approved」；8 杯须经 Catalog Research Pilot + Review 升级为 approved 后才合入 `catalog.v1.json`。
- Node Validator 检查 6/7/8 在合并 `approved` 杯时由阴性 fixture 强制拦截。

### G.3 Rollback 方案（C.1A 撤销成本低）

1. **运行时零侵入**：`utils/drinks.ts` 与所有页面未修改 → Runtime 行为恒等于现状，无需「切回」。
2. **撤销 C.1A 产物**：删除 `data/catalog.migration-draft.v1.json` / `data/ingredient-catalog.v1.json` / `data/source-registry.v1.json` / `data/taxonomy.v1.json` / `data/drinks.schema.v1.json` / `scripts/*` / `package.json`(+lockfile) 即可完全回退，不影响小程序。
3. **不修改 Storage**：`favorites` / `behaviorStore` 完全不动；收藏与制作计数照常。
4. **验证回滚**：C1A-ROLLBACK-* 测试覆盖「移除 `data/` 与 `scripts/` 后，运行时 `drinks.ts` 仍可独立编译/导出 8 杯」（因为二者本无依赖）。

---

## H. Tests（独立编号，全部 Node/Mock，不覆盖原正式编号）

**原 Phase B/C Joint Runtime Acceptance 保持不变**：C-3 / C-4 / C-5 / C-8 / C-10（这些在 C.1A 阶段仍由用户在本机复测，不属本计划改动范围）。

新增（C.1A 专属，均 Node/Mock）：
- **C1A-DATA-***：`catalog.migration-draft.v1.json` AJV draft-07 校验通过（13 项）/ 8 杯 canonical 完整且均 `draft` / 三段 confidence 位置正确 / `primaryBaseSpirit`⊆`baseSpirits` / `collectionIds` 兼容 / `annotationMeta` 存在 / 无 `canonical` 属性 / 无 `constraints`/`flavorPreferenceDerived` 持久字段 / ingredientId 全部可解析（指向空/或 Skeleton registry 时按引用校验规则处理）/ `sources=null` 合法（draft 允许）/ `drinks` 数组长度=8（满足 minItems=1）。
- **C1A-ADAPTER-***：adapter 还原 Legacy `Drink` 等价；**flavor 五维数值映射正确（1-2→弱/3→中/4-5→强，含 苦/清爽）**；`glass` 渲染不崩溃（liquid 缺失 fallback 非空）；`collectionIds`→单值 `collection` 兼容；`primaryBaseSpirit`→中文 `baseSpirit` 正确（sake→清酒）；`legacyMoodMap` 六标签↔canonical 映射正确（**微醺→deprecated 不映射 relax**）——**仅 Node 断言，不影响运行时**。
- **C1A-VALIDATOR-***（Node，`scripts/validate-catalog.js`）：阴性用例——写入 `canonical:false` 应被 AJV 拒（additionalProperties:false）；`reviewStatus=approved` + 任一段 confidence=`needsReview` 应拒；`desiredStates=[]`(approved) 应拒；`rationale=null`(approved) 应拒；`requiredTools:["none"]` 应拒；未知属性应拒；duplicate id 应拒；空 `drinks:[]` 应拒（minItems=1，呼应 Fix 1）。
- **C1A-PARITY-***：adapter 输出 vs `legacy-baseline.json`：8 杯全显；Detail 内容完整（含 flavor 五维）；Mixing 步骤/配料不变；id 一致；quickFacts 原样（==baseline）；`presentation.liquid` fallback 非空；**Collection 分布 parity：legacy `collection` 分布 == adapted `collectionIds[0]` 分布（classic_entry=3 / light_buzz=3 / convstore_5=2）**。
- **C1A-DEPRECATED-***：微醺 deprecated 处理——whiskey-highball 迁移 draft `desiredStates=[relax]`（来自「放松」）、不含微醺派生 relax；adapter 反向映射 relax→放松 仅 1 标签，不扩大候选；deprecated 标签在迁移中整体丢弃而非转义。
- **C1A-APPROVED-GATE-***：断言 `catalog.migration-draft.v1.json` 中 8 杯均 `reviewStatus=draft`；断言 C.1A 产物目录**不存在** `catalog.v1.json`（Fix 1）；阴性 fixture 中 `approved`+needsReview 被拒（Validator 检查 6/7/8 生效）。
- **C1A-ROLLBACK-***：`data/` 与 `scripts/` 删除后，`miniprogram/utils/drinks.ts` 仍可独立 `node --check` 且导出 8 杯（因无运行时依赖）；Storage 未改动。

---

## I. Execution Batches（重排，B1→B8）

| Batch | 内容 | 依赖 | 文件 | 测试 | Stop condition |
|-------|------|------|------|------|----------------|
| **B1** | 转正 taxonomy + schema（由 proposed 复制，确认 R2.1 约束到位） | 无 | `data/taxonomy.v1.json` `data/drinks.schema.v1.json` | C1A-DATA-（结构） | 两份 JSON 通过 `node -e JSON.parse` + 人工核对 if/then |
| **B2** | 建 ingredient-catalog + source-registry（后者可空 Skeleton） | B1 | `data/ingredient-catalog.v1.json` `data/source-registry.v1.json` | C1A-DATA-（引用存在性预检） | 8 杯所用 ingredientId 可解析；source-ref 空集通过 |
| **B3** | **建立 Node 校验工具链**：审计/初始化 `package.json` + 安装 `ajv`（devDep + lockfile）；写 `scripts/validate-catalog.js` + fixtures + 阴性测试 | B1,B2 | `package.json`(+lockfile) `scripts/validate-catalog.js` | C1A-VALIDATOR-*（正负用例） | 阴性用例全拒、阳性用例全过；AJV 版本固定、lockfile 提交 |
| **B4** | 写 8 杯 `catalog.migration-draft.v1.json`（draft，sources=null，confidence=needsReview，quickFacts 原样） | B1,B2 | `data/catalog.migration-draft.v1.json` | C1A-DATA-*（全 13 项，draft 专属） | 8 杯全过校验（draft 专属项）；目录中无 `catalog.v1.json` |
| **B5** | 实现 `scripts/canonical-adapter.js`（Node-only）+ 生成 `scripts/fixtures/legacy-baseline.json` | B1,B3,B4 | `scripts/canonical-adapter.js` `scripts/fixtures/legacy-baseline.json` | C1A-ADAPTER-* | 8 杯 Legacy 等价 + flavor 五维映射 + fallback + legacyMoodMap(shadow) + 微醺 deprecated 全过 |
| **B6** | Adapter parity + Collection parity + 微醺 deprecated 测试 | B5 | 测试脚本 | C1A-PARITY-* C1A-DEPRECATED-* | 8 杯全显等价、collection 分布一致、quickFacts 原样、微醺不扩大 relax |
| **B7** | 阴性校验 + Approved Gate 测试 | B3,B4 | 测试脚本 | C1A-VALIDATOR-*（阴性） C1A-APPROVED-GATE-* | 全部阴性用例拒；8 杯均 draft；无 `catalog.v1.json` |
| **B8** | C.1A Foundation Report（仅报告） | 全部 | — | C1A-* 全绿 | 报告交付：Node/Mock Verified + Runtime unchanged by design + Catalog Pilot readiness |

> 每批结束可独立 `node --check`（仅 Node 脚本）。**B8 仅产出报告，不进行 Draft Runtime Acceptance**（Draft 不进页面）。Approved Gate 贯穿 B4/B7：8 杯始终为 draft，不得借迁移绕过。B8 后**不自动进入 Pilot**，须用户确认 C.1A Foundation Report 与 Catalog Pilot readiness。

---

## J. Runtime Verification Boundary（C.1A = Node/Mock Verified only）

| WorkBuddy 能完成的证据（C.1A 范围内） | 必须由用户在微信开发者工具完成 |
|------------------------|-------------------------------|
| Node 侧 AJV 校验（13 项）、adapter 单元等价、legacyMoodMap(shadow)、微醺 deprecated、fallback 逻辑、rollback 逻辑（均可用 Mock/Node 跑） | 真机/模拟器首屏渲染、Hero 渐变视觉、Detail 页真实排版、Mini Drink Visual 杯型绘制、收藏/制作计数真实持久化、Filter 真机交互 |
| `C1A-DATA/ADAPTER/VALIDATOR/PARITY/DEPRECATED/APPROVED-GATE/ROLLBACK` 全绿（Node + Mock） | `C-3/4/5/8/10` 原编号 Runtime Acceptance（属已有联合验收，非本计划改动） |
| 文档级 Legacy Parity 报告（字段映射完整、id 不变、collection 分布一致、quickFacts 原样） | —（C.1A 无 Draft 真机验收项，因 Draft 不进 Runtime） |

**红线**：不得把 Node/Mock 证据声明为「真实 Runtime Verified」。C.1A 交付物统一标注「Node/Mock Verified + Runtime unchanged by design」。**本阶段不含任何 Draft 真机验收**——这是 R4 Fix 2 的核心（数据基础建设与正式运行数据切换彻底分离）。真机视觉一致性最终确认留待 Catalog Integration 阶段（届时 Runtime 才首次消费 Canonical 数据）。

---

## STOP

本计划为 **PLAN ONLY**。等待用户批准 `phase-c1a-implementation-plan.md` 后，方按 §I 批次进入编码（B1→B8）。批准前不创建/修改任何 `miniprogram/` 下运行时文件。

**批准前的硬约束（R4 收敛）**：
- 8 杯迁移产物落在 `catalog.migration-draft.v1.json`（draft），**不建** `catalog.v1.json`；
- Runtime 继续用当前 `drinks.ts`（= `FALLBACK_DRINKS`），**零接入**：无 flag、无 `drinks.ts` 切换、无 `catalog-config`、无 `catalog-guard`、无 `library.ts` 修改；
- 不联网、不虚构来源（sources=null / confidence=needsReview）；
- AJV 与 Adapter 仅存在于 `scripts/`（Node），不被小程序 import；
- quickFacts 原样保留，不依候选结构化字段重生成；
- 微醺→deprecated（不映射 relax），Approved Gate 不被绕过。
