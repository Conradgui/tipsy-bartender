# Coverage-Gap Expansion Batch 01 — Review Report

> 状态：**待批次级审批（STOP）**。本批次仅产出候选数据与研究报告，未 merge 入 `catalog.v1.json`、未 sync 至 runtime、未改页面/筛选、未进 Phase D。
> 校验：合并包 `catalog-batches/expansion-01.candidate.json`（9 杯，reviewStatus=review）经 `node scripts/validate-catalog.js` 校验 **VALID / 0 errors**。

---

## 0. 异常优先摘要（Anomaly-First）

1. **全部 9 杯通过 Schema + 引用 + 分类校验（0 error）**，且每杯 ≥2 独立来源、≥1 official/professional。
2. **2 杯为非阻塞可选修订（REVISE，非 HOLD）**：`saketini`（基酒取 gin 派 vs Difford's 主推 vodka 派）、`mai-tai`（IBA 白+农副双朗姆合并为通用 rum）。两者均通过全部闸门，修订属配方保真度选择，不阻塞审批。
3. **coupe 杯型占比偏高**：9 杯中 5 杯 coupe，合并后 6/17≈35%。属真实经典分布（martini/sour 多用 cocktail glass），但后续批次建议补 highball/rocks 向以平衡。
4. **Paloma 来源同域偏重**：3 源中 2 个来自 Difford's。满足 ≥1 professional，但独立性偏弱，建议下轮补一个独立域源。
5. **部分 IBA/社区 URL 为研究级捕获**：按项目 registry 约定（`source-registry.v1.json` $meta），下轮编辑时应复核。
6. **ABV/sensory 为结构化推导（medium confidence）**：非实验室测量；review 状态允许，升级 approved 时建议复核。

---

## 1. 选中酒单（9 杯）

| # | ID | 中文 | 基酒 | 杯型 | diff | 强酒 | 场景 |
|---|----|------|------|------|------|------|------|
| 1 | margarita | 玛格丽特 | tequila | coupe | 2 | – | party/outdoor |
| 2 | paloma | 帕洛玛 | tequila | collins | 1 | – | outdoor/home |
| 3 | negroni | 内格罗尼 | gin | rocks | 2 | ✅(4) | home/after_meal |
| 4 | manhattan | 曼哈顿 | whiskey | coupe | 2 | ✅(4) | home/after_meal |
| 5 | daiquiri | 戴吉利 | rum | coupe | 2 | – | outdoor/party |
| 6 | moscow-mule | 莫斯科骡子 | vodka | highball | 1 | – | outdoor/party/home |
| 7 | mai-tai | 迈泰 | rum | rocks | 3 | – | party/outdoor |
| 8 | saketini | 清酒马天尼 | gin+sake | coupe | 1 | – | home/after_meal |
| 9 | vodka-martini | 伏特加马天尼 | vodka | coupe | 1 | ✅(4) | home/after_meal |

## 2. 选酒逻辑（Coverage-Gap 驱动，非「十大名酒」）

- **tequila 0 → 2**：margarita + paloma（激活 hidden baseSpirit）。
- **sake 1 → 2**：saketini（与 sake-sour 共同）。
- **强酒(4–5) 1 → 4**：negroni + manhattan + vodka-martini（满足「≥2 杯 4–5」）。
- **difficulty 补齐 3**：mai-tai 唯一 diff 3（复杂技法），原全批无 diff 3。
- **工具多样性**：新增 `[]`×2（moscow-mule, paloma）、`bar_spoon`×4（negroni, manhattan, saketini, vodka-martini），保留 shaker/strainer。
- **场景/状态去聚会化**：重点补 `after_meal`（negroni/manhattan/saketini/vodka-martini）、`quiet`（negroni/manhattan/saketini/vodka-martini）、`outdoor`（paloma/daiquiri/moscow-mule/mai-tai）。

## 3. 覆盖前后对比（现有 8 + 本批 9 = 17）

| 维度 | 现有 8 | 本批 9 | 合并 17 | 改善 |
|------|--------|--------|---------|------|
| baseSpirit | whiskey3/gin2/rum1/vodka1/sake1/**tequila0** | +tequila2,+gin2,+rum2,+vodka2,+sake1,+whiskey1 | whiskey4/gin4/rum3/vodka3/**sake2/tequila2** | tequila 激活；sake +1 |
| 强酒(4–5) | 1 | +3 | **4** | 满足 ≥2 |
| difficulty | 1:4 / 2:4 / **3:0** | 1:4 / 2:4 / 3:1 | 1:8 / 2:8 / 3:1 | diff 3 补全 |
| glass | rocks3/highball3/coupe1/collins1 | +coupe5/+collins1/+rocks2/+highball1 | rocks5/highball4/**coupe6**/collins2 | coupe 偏重（见异常 3） |
| desiredState | relax4/happy4/lively4/quiet3 | +relax6/+happy5/+lively3/+quiet4 | relax10/happy9/lively7/quiet7 | 四态均衡 |
| scenes | home7/party4/outdoor2/after_meal3 | +home6/+party4/+outdoor5/+after_meal4 | home13/party9/**outdoor6/after_meal7** | 户外/餐后显著补强 |
| collections | classic4/light3/convstore2 | +classic6/+light3 | classic10/light6/convstore2 | — |
| requiredTools | []×2, muddler×1, shaker+strainer×3, shaker+strainer+fine×1, muddler+bar_spoon×1 | +[]×2, +shaker+strainer×3, +bar_spoon×4 | []×4, muddler×1, shaker+strainer×6, shaker+strainer+fine×1, muddler+bar_spoon×1, bar_spoon×4 | 多样性保持 |

**距 30 杯里程碑：还差 13 杯。**

## 4. 每杯核心来源与冲突

| ID | 核心来源（≥1 official/professional） | 冲突 / 待决 |
|----|--------------------------------------|-------------|
| margarita | src-iba-margarita (official), src-diffords-margarita (prof) | 杯型 cocktail glass→coupe；盐边归 prep；agave-syrup 标 optional |
| paloma | src-diffords-paloma / -simple (prof×2), src-wiki-paloma | 汁 vs 苏打 → 取苏打版；**同域偏重（异常 4）** |
| negroni | src-iba-negroni (official), src-cocktailfyi-negroni | 装饰橙皮/片无实质冲突 |
| manhattan | src-iba-manhattan (official), src-cocktailfyi-manhattan | IBA Rye → 通用 whiskey（控制批口径） |
| daiquiri | src-iba-daiquiri (official), src-cocktailicons-daiquiri (prof) | 糖 vs 糖浆 → simple-syrup 10ml |
| moscow-mule | src-iba-moscow-mule (official), src-diffords-moscow-mule (prof) | build vs shake → 取 IBA build（requiredTools=[]） |
| mai-tai | src-iba-mai-tai (official), src-diffords-mai-tai (prof) | **白+农副双朗姆合并为 rum（异常 2，REVISE）** |
| saketini | src-diffords-saketini (prof), src-epicurious-saketini (prof) | **gin 派 vs vodka 派 → 取 gin（异常 1，REVISE）** |
| vodka-martini | src-diffords-kangaroo (prof), src-danmurphys-vodka-martini (prof) | IBA 名 Kangaroo；ABV 最高(~28%) |

## 5. 低 / needsReview 字段

- 本批 9 杯 `reviewStatus=review`，故 `confidence` 允许 `needsReview`；实际赋值多为 `medium`（经典酒款有据），少数为 `low`（如材料可得性理由）。
- `body` 全部给整数值（2–4）；无 `null` 遗留。
- `colorHex` 全为 `null`（Hero 渐变由 `liquid` key + adapter fallback 驱动，未伪造色值）。
- 无 `needsReview` 阻塞字段；升级 `approved` 时建议复核 `sensoryProfile` 各值置信度。

## 6. 新增 ingredientId（已写入 ingredient-catalog.v1.json）

`tequila`, `triple-sec`, `campari`, `sweet-vermouth`, `dry-vermouth`, `agave-syrup`, `grapefruit-soda`, `ginger-beer`, `orange-curacao`, `orgeat-syrup`（共 10，校验 [3-ingredient-ref] 全部通过）。

## 7. Schema 校验结果

- 合并包 `expansion-01.candidate.json`：AJV 结构 + 13 项语义检查 **全部通过（0 error）**。
- 引用完整性：ingredientId ⊆ ingredient-catalog；source keys ⊆ source-registry；primaryBaseSpirit ∈ baseSpirits；taxonomy enum（baseSpirit/scene/desiredState/collection/glass）合规；无 `none`/无 `canonical`/无派生字段。

## 8. 每杯 APPROVE / REVISE / HOLD

| ID | 推荐 | 说明 |
|----|------|------|
| margarita | APPROVE | 通过全部闸门 |
| paloma | APPROVE | 同域偏重（非阻塞，见异常 4） |
| negroni | APPROVE | — |
| manhattan | APPROVE | whiskey vs rye（一致性取舍） |
| daiquiri | APPROVE | — |
| moscow-mule | APPROVE | — |
| mai-tai | REVISE（可选/非阻塞） | 双朗姆合并（异常 2） |
| saketini | REVISE（可选/非阻塞） | gin vs vodka 派（异常 1） |
| vodka-martini | APPROVE | — |

**分布：APPROVE 7 / REVISE 2（均非阻塞）/ HOLD 0。**

## 9. 改变分布的关键候选

- 激活 tequila 覆盖：margarita, paloma。
- 激活 sake +1：saketini。
- 强酒覆盖 +3：negroni, manhattan, vodka-martini。
- difficulty 3 唯一：mai-tai。
- 无工具补充：moscow-mule, paloma。

## 10. 审批后总数与下一步

- 审批通过后总数：**17 杯**（8 既有 + 9 本批）。距 30 杯里程碑还差 **13 杯**。
- 本批次**不**自动执行：merge 入 catalog.v1.json / `npm run sync:catalog` / runtime 同步 / Phase D。
- 建议后续：用户批次级审批 → 若全 APPROVE 则 merge + sync；REVISE 两项按用户裁决调整；随后进入 Coverage Audit 与下一轮 Batch（补 highball/rocks 向、补独立域源、冲 30 杯）。

---
*STOP — 等待批次级审批。*
