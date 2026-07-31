<!--
Research Card — old-fashioned (Catalog Research Pilot 01 · Existing 8 Control Batch)
reviewStatus：review（候选，未经批准；不得进 catalog.v1.json）
创建人：CodeBuddy Research Subagent · 日期：2026-07-13 · 来源注册：source-registry.v1.json（待中央合并）
-->

# Research Card · old-fashioned

## 1. Identity
- **id（canonical, kebab-case）**：`old-fashioned`
- **name（中文）**：古典
- **enName**：Old Fashioned

## 2. Classification
- **primaryBaseSpirit**：`whiskey`（∈ baseSpirits ✓）
- **baseSpirits**：`["whiskey"]`
- **category**：经典鸡尾酒
- **glass**：`rocks`（IBA/Difford 均为 old fashioned glass = rocks；运行时一致）

## 3. 客观事实（Objective Facts — 分级来源）
> 核心（配方/制作方法）≥2 源含 ≥1 高质量；次要字段 1 高质量一手可接受，无则 null + needsReview。

| 事实项 | 值 | 来源(key) | 层级 |
|--------|-----|-----------|------|
| 起源 / 历史 | 19 世纪晚期现雏形，约 1880 年代得名「Old Fashioned」；源自更早的「Whiskey Cocktail」，是最古老鸡尾酒结构之一 | [S1][S2][S3] | 核心(历史) |
| 经典配方结构 | 威士忌 + 糖 + 安高天娜苦精 + 水，build-in-glass（muddle 糖→加威士忌+冰→stir） | [S1][S2] | 核心 |
| ABV | ≈29–32%（Difford 实测 rich syrup 版 29.4% / bourbon 版 31.55%） | [S2] | 核心（注：canonical schema 无 ABV 字段，仅记于卡） |
| 侍酒温度 | on the rocks（大冰块冰镇），估算 ≈0–2°C | [S1] | 次要 |
| 杯量 | 无权威来源 → null（needsReview） | — | 次要 |

## 4. Recipe（结构化，Tier-1）
- **estimatedMinutes**：4（build-in-glass，与运行时一致）
- **difficulty**：2（进阶；需 muddle 糖块 + stir，非纯免工具，原 runtime 无 difficulty 故由迁移赋 2）
- **requiredTools**：`["muddler", "bar_spoon"]`（糖块法需 muddler 捣碎；运行时/迁移稿仅 bar_spoon，本研究补 muddler）
- **ingredients**：
```json
[
  { "ingredientId": "whiskey", "amount": { "quantityType": "exact", "value": 60, "unit": "ml" }, "optional": false },
  { "ingredientId": "sugar-cube", "amount": { "quantityType": "count", "value": 1, "unit": "cube" }, "optional": false },
  { "ingredientId": "angostura-bitters", "amount": { "quantityType": "dash", "value": 2, "unit": "drop" }, "optional": false },
  { "ingredientId": "water", "amount": { "quantityType": "exact", "value": 1, "unit": "tsp" }, "optional": false }
]
```
- **steps**：
  1. 杯中放入糖块，滴上苦精与少量水，用捣棒轻轻捣碎搅化。
  2. 加威士忌与冰块，用吧勺搅拌约 20 秒至冰镇融合。
  3. 橙皮在杯口拧出油脂喷于酒面，放入杯中即可。

## 5. Sensory Profile（结构化编辑性标注 · 1–5）
- alcoholIntensity：4（浓烈；≈30% ABV，spirit-forward）
- sweetness：3（中；1 糖块）
- sourness：2（低；无 citrus 果汁）
- bitterness：3（中；安高天娜苦精）
- body：null（本目录无客观 body 来源，置 null + needsReview，不参与 Soft Match）
- refreshment：2（低；高酒精、无气泡，慢饮）
- annotationMeta.methodVersion：`sensory-v1`
- annotationMeta.rationale：Spirit-forward 短饮，≈30% ABV（Difford 实测 29–32%）→ alcoholIntensity=4（浓烈）；糖块给中等甜；无 citrus 故 sourness 低；安高天娜苦精带来中等苦；纯威士忌基底无客观 body 来源故置 null；高酒精低气泡→refreshment=2。参考 IBA/Difford 配方与标准 OF 感官区间。
- annotationMeta.confidence：`medium`

## 6. Recommendation Features（结构化编辑性标注 · 仅声明）
- desiredStates：`["quiet", "relax"]`
- scenes：`["home", "after_meal"]`
- annotationMeta.methodVersion：`reco-v1`
- annotationMeta.rationale：Old Fashioned 是经典独酌/餐后慢饮酒，spirit-forward 且醇厚，契合「安静 / 放松」状态与「在家 / 餐后」场景；与运行时 moodTags[独处,放松]、scenarios[在家,餐后] 映射一致。
- annotationMeta.confidence：`medium`

## 7. 来源冲突比较（Source Conflict）
| 维度 | S1 (IBA 官方) | S2 (Difford's Guide) | S3 (Wikipedia) | 结论/取舍 |
|------|---------------|----------------------|----------------|-----------|
| 威士忌量 | 45 ml | 60 ml | 45 ml (4.5 cl) | 取 60 ml（Difford 现代主流 + 运行时一致）；IBA/Wiki 45ml 记为可变量（barNotes 注明） |
| 糖形式 | 1 糖块 | rich 糖浆 12.5 ml | 1 糖块 | 取糖块（IBA 官方 + 运行时）；糖浆为现代常用替代，barNotes 注明 |
| 苦精量 | few dashes | 3 dash | — | 取 2 dash（运行时/迁移稿，属 2–3 区间，可微调） |
| 水 | few dashes | （糖浆版无额外水） | — | 取 1 tsp（糖块法需少量水助溶，运行时/IBA 一致） |
| 方法 | build-in-glass（muddle→stir） | stir & strain | build-in-glass | 取 build-in-glass（IBA 经典法 + 运行时一致） |
| 装饰 | 橙片/橙皮 + 樱桃 | 橙皮油 | 橙片/橙皮 + 樱桃 | 取橙皮油（运行时一致）；樱桃可选，barNotes 注 |
| ABV | 未列 | 29.4% / 31.55% | 未列 | 取 ≈30%，对应 alcoholIntensity=4（浓烈） |
> 取舍优先级：官方/专业来源 > 数量；核心结构（威士忌+糖+苦精+水，build-in-glass）三方一致，无可调和冲突；差异仅在于可变量（威士忌量/糖形式/苦精量），按 source-policy §4 在 barNotes 注明「可微调」，不改写核心事实。

## 8. Content
- summary：一块大冰慢慢融，威士忌的甜与苦在杯里缓缓展开——极简到只靠基酒说话的一杯。
- reasons（≤3）：
```json
[
  { "text": "糖块与苦精把威士忌的圆润勾出来，喝的是基酒本身。", "annotationRationale": "IBA 经典结构：威士忌 + 糖 + 苦精 + 水，build-in-glass。", "confidence": "medium" },
  { "text": "大冰球融化慢，越喝越柔，适合慢慢啜饮。", "annotationRationale": "on the rocks + 大冰块，refreshment 低、酒精强度高。", "confidence": "medium" },
  { "text": "极简结构、步骤少，4 分钟就能调好。", "annotationRationale": "estimatedMinutes=4，requiredTools = muddler + bar_spoon，无需雪克杯。", "confidence": "medium" }
]
```
- story：公认最古老的鸡尾酒结构之一，19 世纪晚期已现雏形，约 1880 年代得名「Old Fashioned」；源自更早的「Whiskey Cocktail」，是以威士忌为本、仅以糖与苦精提味的极简范式。
- altText：用黑麦威士忌会更辛香，适合冬天；想更清爽可改用威士忌高球的苏打水版本。
- collectionIds：`["classic_entry"]`
- barNotes：威士忌量 IBA 为 45ml、现代酒吧常用 60ml（本配方取 60ml，与运行时一致）；糖块可用糖浆替代（Difford 版 rich syrup 12.5ml），糖量 1 块≈可微调。苦精「few dashes」约 2–3 滴。经典装饰为橙皮（+樱桃），本配方仅取橙皮油喷。杯量无权威来源留空（null）；侍酒温度 2°C 为大冰块 on-the-rocks 估算值。

## 9. 候选 Canonical JSON
见 `catalog-batches/candidates/old-fashioned.candidate.json`（不在此粘贴全文）。

## 10. Schema 校验自检
- [x] JSON.parse 通过（已写合法 JSON）
- [x] AJV draft-07 结构校验：8 个 required 分区齐全（identity/classification/recipe/sensoryProfile/recommendationFeatures/presentation/content/provenance），各分区 additionalProperties:false 无多余字段
- [x] 无重复 drink id（仅本候选）
- [x] ingredientId 全部指向 ingredient-catalog.v1.json：whiskey / sugar-cube / angostura-bitters / water ✓
- [x] sourceRef 全部指向 source-registry.v1.json（待中央注册 key：src-iba-old-fashioned / src-diffords-old-fashioned / src-wiki-old-fashioned）
- [x] primaryBaseSpirit ∈ baseSpirits（whiskey ∈ [whiskey]）✓
- [x] taxonomy enum 检查：baseSpirit=whiskey✓、glass=rocks✓、desiredStates∈{quiet,relax}✓、scenes∈{home,after_meal}✓、collectionIds∈{classic_entry}✓、requiredTools∈枚举✓
- [x] 派生字段一致性：未写入 constraints / flavorPreferenceDerived
- [x] reviewStatus = "review"（非 approved）✓；recipeConfidence = high（IBA 官方 + Difford 专业，核心结构一致）
- [x] 三段 confidence：recipe=high、sensory=medium、recommendation=medium（均为合法 enum 值）
- [x] 因 reviewStatus≠"approved"，body=null（允许）不触发 approved 强制；difficulty=2（1–3）满足宽松准入

## 11. CHANGE CLASSIFICATION vs 当前 runtime（miniprogram/utils/drinks.js）
> 运行时参考：id=old-fashioned，moodTags[独处,放松]，recipe[波本威士忌60ml,糖块1块,苦精2滴,水1茶匙]，steps 同迁移稿，flavor{酸弱,甜中,苦中,烈强,清爽弱}，scenarios[在家,餐后]，collection=经典入门，quickFacts[4分钟,醇厚,慢饮]。

| 字段 | 分类 | 理由 |
|------|------|------|
| ingredients | PRESERVE | 成分（威士忌/糖块/苦精/水）与运行时一致，仅 ingredientId 规范化（波本威士忌→whiskey） |
| amount | PRESERVE | 各料用量（60ml/1块/2滴/1茶匙）与运行时相同 |
| steps | NORMALIZE | 步骤一致；按 sugar-cube 法补「用捣棒捣碎」动作以匹配 muddler（流程本质未改） |
| glass | PRESERVE | 运行时 rocks，IBA/Difford 均为 old fashioned = rocks ✓ |
| estimatedMinutes | PRESERVE | 4 分钟，与运行时 quickFacts「4 分钟」一致 |
| difficulty | NORMALIZE | 运行时无 difficulty 字段；迁移赋 2（需 muddle+stir，非纯免工具） |
| requiredTools | ENHANCE | 运行时/迁移稿 [bar_spoon]；研究补 muddler（糖块法需捣碎，IBA 明确 "Muddle until dissolved"） |
| body | NORMALIZE | 运行时/迁移稿为 null+needsReview；候选保持 null（body 为扩展维度，无客观来源） |
| sensoryProfile | PRESERVE | 运行时 flavor 弱/中/强（酸弱→2、甜中→3、苦中→3、烈强→4、清爽弱→2）与候选数值一致 |
| desiredStates | PRESERVE | 运行时[独处,放松]→[quiet,relax]，一致 |
| scenes | PRESERVE | 运行时[在家,餐后]→[home,after_meal]，一致 |

> 说明：所有与运行时不同之处（steps/requiredTools/difficulty/body）均已显式分类，未静默改写产品文案；变更仅进入候选 JSON 与本研究卡，未触碰 `miniprogram/`、`docs/`、`data/*.schema*`、`taxonomy.v1.json`、`catalog.migration-draft.v1.json`。
