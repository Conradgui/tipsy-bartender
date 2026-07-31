# Phase C.1A — Catalog Foundation Report

> **Status（诚实标注）**：`Node/Mock Verified` + `Runtime Unchanged by Design`.
> **不是** `Runtime Verified`。所有证据来自 Node 校验器、Adapter 单元测试、Node 对比；真机/模拟器验收留待未来 Catalog Integration 阶段（届时 Runtime 才首次消费 Canonical 数据）。
> 生成时间：2026-07-13。计划来源：`phase-c1a-implementation-plan.md`（R4 批准版）。

---

## 0. 执行结论

| 项目 | 结果 |
|------|------|
| B1 转正 taxonomy + schema | ✅ 两份 JSON 落 `data/`，`node -e JSON.parse` 通过 |
| B2 ingredient + source registry | ✅ 17 个 ingredientId 词条 + 空 source skeleton |
| B3 Node 校验工具链 + 阴性测试 | ✅ ajv 8.20.0 + lockfile；Validator 13 项 + 8 个阴性 fixture 全拒 |
| B4 8 杯 migration draft | ✅ `catalog.migration-draft.v1.json` 校验通过，8 杯均 `draft` |
| B5 adapter + baseline | ✅ `canonical-adapter.js` + 由 runtime `drinks.js` 生成的 `legacy-baseline.json` |
| B6 parity + collection + deprecated | ✅ 27/27 测试全绿 |
| B7 阴性校验 + Approved Gate | ✅ 见下方 C1A-VALIDATOR / C1A-APPROVED-GATE |
| **C1A 测试总数** | **27/27 PASS** |
| **Runtime 文件修改** | **0**（零侵入） |
| **`catalog.v1.json` 创建** | **否**（遵守 R4 Fix 1） |

---

## A. 实际新增 / 修改文件

### A.1 新增（C.1A 范围内，全部 Node/Mock，零 Runtime 接入）
```
data/
  taxonomy.v1.json                      # B1 转正（由 proposed 复制，status 改 FORMAL v1）
  drinks.schema.v1.json                # B1 转正（含 draft/approved if/then、$id 去 proposed）
  catalog.migration-draft.v1.json      # B4 8 杯 canonical draft（不进 Runtime）
  ingredient-catalog.v1.json           # B2 17 个 ingredientId 词条
  source-registry.v1.json              # B2 空 skeleton（引用校验可工作）
scripts/
  validate-catalog.js                  # B3 AJV + 13 项校验（Node-only，不被小程序 import）
  canonical-adapter.js                 # B5 Canonical→Legacy 等价输出（Node-only）
  gen-baseline.js                      # B5 由 miniprogram/utils/drinks.js 生成 baseline
  run-tests.js                         # B6/B7 全部 C1A-* 测试
  negative-fixtures/generate.js       # B3 生成 8 个阴性 fixture
  negative-fixtures/neg-*.json         # B3 8 个阴性 fixture
  fixtures/legacy-baseline.json        # B5 由 runtime 生成（parity 基准）
  fixtures/adapted-legacy.json         # B5 adapter 输出（parity 对比）
package.json                           # B3 Node 工具链（仅 ajv devDep）
package-lock.json                      # B3 锁文件
node_modules/ajv/                      # B3 依赖（不进小程序；建议 .gitignore）
docs/phase-c0-taxonomy-catalog-contract/c1a-foundation-report.md  # 本文件（B8 交付）
```

### A.2 修改（Runtime）
```
无。miniprogram/ 下任何 .ts/.js/.wxml/.wxss/.json 均未改动（遵守 R4 Fix 2）。
```

---

## B. C1A-* 测试结果（27/27）

```
C1A-DATA-1   schema + 13 项校验                PASS
C1A-DATA-2   8 杯均 draft                       PASS
C1A-DATA-3   三段 confidence 位置正确           PASS
C1A-DATA-4   primaryBaseSpirit ⊆ baseSpirits   PASS
C1A-DATA-5   collectionIds 合法                 PASS
C1A-DATA-6   sensory/reco annotationMeta 存在   PASS
C1A-DATA-7   无 canonical/constraints/flavorPreferenceDerived  PASS
C1A-DATA-8   ingredientId 可解析                 PASS
C1A-DATA-9   sources=null（draft 合法）          PASS
C1A-DATA-10  drinks 长度 = 8                     PASS
C1A-ADAPTER-1 flavor 五维 数值→弱/中/强（无 UI 文案） PASS
C1A-ADAPTER-2 liquid 非空（含 fallback）         PASS
C1A-ADAPTER-3 collectionIds[0]→单值中文 匹配     PASS
C1A-ADAPTER-4 baseSpirit 中文（sake→清酒）        PASS
C1A-ADAPTER-5 legacyMoodMap shadow 正确          PASS
C1A-ADAPTER-6 任何 adapted moodTags 不含 微醺     PASS
C1A-VALIDATOR-neg 8 个阴性 fixture 全拒           PASS
C1A-PARITY-1  8 杯全显 + Detail/flavor/steps/scenarios/quickFacts 等价 PASS
C1A-PARITY-2  id 集合一致                        PASS
C1A-PARITY-3  collection 分布 parity（3/3/2）     PASS
C1A-DEPRECATED-1 whiskey-highball desiredStates=[relax]  PASS
C1A-DEPRECATED-2 adapted moodTags=[放松]（微醺丢弃）PASS
C1A-DEPRECATED-3 微醺不扩大 relax 候选            PASS
C1A-APPROVED-GATE-1 8 杯均 draft                 PASS
C1A-APPROVED-GATE-2 不存在 catalog.v1.json        PASS
C1A-ROLLBACK-1  runtime drinks.js 独立 require（8 杯）PASS
C1A-ROLLBACK-2  catalog/scripts 与 miniprogram 隔离 PASS
```

### AJV 正向 + 阴性证据
- **正向**：`node scripts/validate-catalog.js data/catalog.migration-draft.v1.json` → `OK: valid (8 drinks)`，exit 0。
- **阴性**：8 个 `neg-*.json` 逐个运行校验器，全部 exit 1（REJECTED）。覆盖：canonical=false（additionalProperties）、approved+needsReview（三段 confidence 准入）、approved+空 desiredStates、approved+null rationale、requiredTools=["none"]、未知属性、重复 id、空 drinks[]（minItems:1）。

---

## C. 8 杯逐杯迁移结果（机械迁移自 live `drinks.ts`/`drinks.js`）

| # | canonical id | 主基酒 | requiredTools | estMin | diff(候选) | alcoholIntensity | sweetness/sourness/bitterness/refreshment | body | desiredStates(Shadow) | scenes | collectionIds | reviewStatus |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | whiskey-sour | whiskey | [shaker,strainer] | 5 | 1 | 3 | 3/3/2/4 | null | [relax,quiet] | [home,after_meal] | [classic_entry] | draft |
| 2 | gin-tonic | gin | [] | 3 | 1 | 3 | 2/2/3/4 | null | [lively,happy] | [party,after_meal] | [classic_entry] | draft |
| 3 | mojito | rum | [muddler] | 5 | 2 | 2 | 3/3/2/4 | null | [happy,lively] | [party,home] | [light_buzz] | draft |
| 4 | cosmopolitan | vodka | [shaker,strainer] | 4 | 2 | 3 | 3/3/2/3 | null | [lively,happy] | [party,home] | [light_buzz] | draft |
| 5 | old-fashioned | whiskey | [bar_spoon] | 4 | 2 | 4 | 3/2/3/2 | null | [quiet,relax] | [home,after_meal] | [classic_entry] | draft |
| 6 | tom-collins | gin | [shaker,strainer] | 4 | 1 | 2 | 3/4/2/4 | null | [happy,lively] | [party,home] | [light_buzz] | draft |
| 7 | whiskey-highball | whiskey | [] | 2 | 1 | 3 | 2/2/2/4 | null | [relax] | [home,outdoor] | [convstore_5] | draft |
| 8 | sake-sour | sake | [shaker,strainer] | 3 | 1 | 2 | 3/3/2/3 | null | [relax,quiet] | [home,outdoor] | [convstore_5] | draft |

- 全部 `sources=null`、`recipeConfidence=needsReview`、`sensory/reco confidence=needsReview`（Fix 5/R3：不虚构来源）。
- `body=null`（P-1：不进 Soft Match）。
- `difficulty` 仅候选初值（P-2：approved 才 1/2/3）。
- `presentation.quickFacts` 原样保留 live 文本（R4 Fix 6）。

---

## D. Live Data 与计划表（§C）差异

按 Guard 1，以真实 `drinks.ts`/`drinks.js` 为准，发现计划 Migration Table 有 3 处错误，已按 live 修正：

| 杯 | 计划 §C 写 desiredStates | live moodTags | 实际 canonical desiredStates | 处置 |
|----|--------------------------|---------------|------------------------------|------|
| whiskey-sour | [relax, happy]（放松+开心） | [放松, 独处] | **[relax, quiet]** | 计划误；以 live 修正 |
| old-fashioned | [relax]（仅 放松） | [独处, 放松] | **[quiet, relax]** | 计划漏 独处；以 live 修正 |
| sake-sour | [relax]（放松+治愈） | [治愈, 独处] | **[relax, quiet]** | 计划误写 放松+治愈；live 为 治愈+独处 → 治愈→relax、独处→quiet |
| whiskey-highball | [relax]（放松+微醺，微醺丢弃） | [放松, 微醺] | [relax] | 与计划一致（微醺 deprecated 丢弃） |
| 其余 4 杯 | — | — | 与计划一致 | — |

> 结论：计划表的 desiredStates 推断有误，**未修改任何 Runtime 数据**来迎合计划；迁移严格以 live 为准。
> 其它维度（baseSpirit / glass / liquid / collection / flavor 五维 / recipe / steps / quickFacts）计划与 live 一致，无偏差。

---

## E. Legacy Baseline 生成方式（Guard 2）

- `scripts/gen-baseline.js` 直接 `require('../miniprogram/utils/drinks.js')` 取 `DRINKS`，写 `scripts/fixtures/legacy-baseline.json`。
- 验证：`require` 成功且导出 8 杯（证明 runtime 数据独立、未依赖 `data/`）。
- **未**手工抄写计划表、**未**由 migration draft 反向生成 baseline——两条路径相互独立，满足 Guard 2。

---

## F. Adapter Parity 差异

`scripts/canonical-adapter.js` 将 8 杯 Canonical 还原为 Legacy `Drink`，与 `legacy-baseline.json` 对比：

| 维度 | 结果 |
|------|------|
| summary / story / altText / reasons | 8/8 逐字一致 |
| flavor 五维（酸/甜/苦/烈/清爽） | 8/8 一致（数值 1-2→弱 / 3→中 / 4-5→强） |
| steps | 8/8 完全一致（顺序/文本） |
| scenarios | 8/8 一致（home/party/outdoor/after_meal 反向映射无损） |
| quickFacts | 8/8 原样（未重生成，R4 Fix 6） |
| collection | 8/8 一致（collectionIds[0]→中文单值） |
| recipe 配料（name+amount） | 8/8 等价的**规范化**后一致（见下） |
| id | 8/8 一致（未来 favorites key 无需迁移） |
| moodTags | **刻意不等**（canonical 仅 4 态，微醺/治愈/社交/独处已重映射）；属 C.1B 范畴，不纳入 parity 断言 |

### 规范化说明（已知可接受偏差，非数据丢失）
- **配料中文名别名**：live 用「波本威士忌/白朗姆/柑橘伏特加/青柠汁」，Canonical ingredient-catalog 归一为「威士忌/朗姆/伏特加/柠檬汁」。Adapter 还原为 Canonical 名；parity 用别名表归一后比对通过。这是 Canonical 归一化，不丢 amount/steps。
- **「半个」青柠**：live 自由文本「半个」→ Canonical `count 0.5 piece` → 还原「0.5 个」。parity 将「半个」等价「0.5 个」后通过。
- **单位枚举约束**：Schema `Amount.unit` 枚举无「个」，故 `蛋清 1个`/`青柠 0.5个` 用 `piece` 表示（无语义损失）。已在迁移中落地。

---

## G. Collection 分布

- `classic_entry`（经典入门）= 3：whiskey-sour / gin-tonic / old-fashioned
- `light_buzz`（微醺不醉）= 3：mojito / cosmopolitan / tom-collins
- `convstore_5`（便利店5分钟）= 2：whiskey-highball / sake-sour
- baseline 与 adapted 分布完全一致（C1A-PARITY-3 PASS）。

---

## H. 微醺 deprecated 测试

- `whiskey-highball` live moodTags = [放松, 微醺]；迁移 draft `desiredStates=[relax]`（仅来自「放松」）；「微醺」作为 deprecated 标签**单独丢弃**，未映射为 relax。
- Adapter 反向映射 `relax→放松`，whiskey-highball adapted moodTags = [放松]，长度 1。
- 全部 8 杯 adapted moodTags 均不含「微醺」。
- 满足：**禁止 微醺→relax**；不把用户「微醺」选择扩大为全部 relax 候选（C1A-DEPRECATED-1/2/3 PASS）。

---

## I. Approved Gate 测试

- 8 杯 `provenance.reviewStatus` 全部 `draft`（C1A-APPROVED-GATE-1 PASS）。
- `data/catalog.v1.json` **不存在**（C1A-APPROVED-GATE-2 PASS；遵守 R4 Fix 1：Schema `drinks` minItems=1 使空数组非法，故不建空正式目录）。
- 阴性 fixture `neg-approved-*` 验证：即使出现 `approved` + needsReview / 空 desiredStates / null rationale，校验器一律拒绝（检查 6/7/8 生效）。
- Approved Gate 未被迁移流程绕过：8 杯须经 Catalog Research Pilot + Review 升级为 `approved` 后才合入 `catalog.v1.json`。

---

## J. Runtime 零修改证明

- `C1A-ROLLBACK-1`：`require('../miniprogram/utils/drinks.js').DRINKS` 返回 8 杯（Node 可独立加载，证明 runtime 不依赖 `data/` 或 `scripts/`）。
- `C1A-ROLLBACK-2`：`miniprogram/` 下不存在 `data/` 或 `scripts/` 目录——C.1A 产物全部在 `data/` 与 `scripts/`（项目根），与小程序物理隔离。
- `git`/文件审计：`miniprogram/` 无改动；无新增 Feature Flag、无 `catalog-config`、无 `catalog-guard`、无 Library/Discover/Filter 页修改（遵守 R4 Fix 2/3/4）。
- Storage / behaviorStore / Events 未触碰。

---

## K. 当前已知缺口（诚实记录）

1. **结构化来源缺失**：8 杯 `sources=null` / `confidence=needsReview`；真实来源（IBA / Difford's / 品牌页）留 Catalog Research Pilot 补，并按 source-policy §7 双源 + 高质量来源要求登记。
2. **ingredientAvailability 未算**：`convenience` 生产约束暂用 `collection==convstore_5` 作 `legacy_collection_proxy`（adapter 仅 comparison，不写 canonical 事实）；待 ingredient-catalog 扩展后改由 `recipe.ingredients × ingredient-catalog` 计算。
3. **difficulty 为候选初值**：非 approved；beginner Hard Constraint 暂不生效（需 approved difficulty）。
4. **body 维度为空**：draft 阶段 `null`，不参与 Soft Match；approved 须补 1–5。
5. **配料中文名归一化**：波本威士忌/白朗姆/柑橘伏特加/青柠汁 已归一为 Canonical 名；若未来需保留「波本」等修饰，应在 ingredient-catalog 增加别名或独立 SKU（C.1B/Catalog Pilot 讨论）。
6. **sensory 数值为映射候选**：弱→2/中→3/强→4 由 live 三级词机械映射，非独立品鉴；Pilot 阶段可重判。
7. **tequila 仍为 inactive_hidden**：0 覆盖，Filter UI 不显示；Pilot 补杯后激活。
8. **schemas/校验器仅 Node**：小程序 Runtime 不 import AJV（R4 Fix 3）；正式 Catalog Integration 阶段的 Runtime Guard 须设计为 canonical guard → adapter → legacy guard 三段式。

---

## L. Catalog Pilot Readiness 判断

- ✅ **契约可执行**：Schema + Validator 实战验证通过（AJV 条件约束、13 项检查、阴性拦截均有效）。
- ✅ **8 杯结构化迁移可行**：ingredients / steps / estimatedMinutes / difficulty / requiredTools 全部落入 Canonical 结构，无伪造。
- ✅ **Ingredient 引用完整**：17 个 ingredientId 全部在 ingredient-catalog 中解析。
- ✅ **Adapter 可还原现有数据**：27/27 parity 测试通过（含 微醺 deprecated、collection 分布、quickFacts 原样）。
- ✅ **Approved Gate 可挡非法数据**：阴性 fixture 证明 approved 准入严格。
- ✅ **零 Runtime 侵入**：可随时回滚（删 `data/`+`scripts/`+`package.json`+`lockfile` 即可，不影响小程序）。
- ⏳ **待用户确认后**方可进入 Catalog Research Pilot：按 source-policy §7 授权，Coverage Gap 驱动选酒，Pilot 首批 5–8 杯，每批 STOP 待审，禁自批自过/编造/凑双源。

---

## M. STOP

C.1A 实施完成。状态：**Node/Mock Verified + Runtime Unchanged by Design**。
**未自动进入 Catalog Research Pilot**——等待用户审核本报告与 Pilot readiness 后授权。
