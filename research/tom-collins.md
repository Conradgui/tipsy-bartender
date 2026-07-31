<!--
Research Card — tom-collins · Catalog Research Pilot 01 (Existing 8 Control Batch)
reviewStatus：`review`（候选，待人工/AI Review；不得 approved）
创建人：research-subagent  ·  日期：2026-07-13  ·  来源注册：source-registry.v1.json（待中央登记）
-->

# Research Card · tom-collins

> reviewStatus：`review`
> 创建人：research-subagent · 日期：2026-07-13 · 来源注册：source-registry.v1.json

---

## 1. Identity
- **id（canonical, kebab-case）**：`tom-collins`
- **name（中文）**：汤姆柯林斯
- **enName**：Tom Collins

## 2. Classification
- **primaryBaseSpirit**：`gin`
- **baseSpirits**：[`gin`]
- **category**：经典鸡尾酒
- **glass**：`collins`（collins glass，柯林斯杯）

## 3. 客观事实（Objective Facts — 分级来源，见 source-policy §2）

| 事实项 | 值 | 来源(key) | 层级 |
|--------|-----|-----------|------|
| 起源 / 历史 | 1874 年纽约「Tom Collins 恶作剧」；杰瑞·托马斯(Jerry Thomas) 1876 年《The Bon Vivant's Companion》收录金酒+柠檬+糖+苏打配方。历史上 Tom Collins 用 Old Tom 金酒，John Collins 用伦敦干金酒（今常混用）。 | [src-iba-tom-collins][src-diffords-tom-collins][src-barsforkings-tom-collins] | 核心(历史) |
| 经典配方结构 | 金酒 + 鲜柠檬汁 + 糖浆 + 苏打水，摇和后滤入冰镇柯林斯杯、补满苏打、柠檬装饰。 | [src-iba-tom-collins][src-diffords-tom-collins] | 核心 |
| ABV | 约 10–12%（IBA 45/30/15/60ml 长饮稀释；Difford's 实测 12.18%）。各源区间 7.6%–15% 取决于金酒量与杯量，非单一权威值。 | [src-iba-tom-collins][src-diffords-tom-collins] | 核心(区间) |
| 侍酒温度 | 加冰冷饮（chilled, over ice），约 2–6°C。 | [src-iba-tom-collins][src-diffords-tom-collins] | 次要(数值为估算) |
| 杯量 | 柯林斯杯约 300–360 ml（常见 10–14 oz）。 | [src-baike-tom-collins] | 次要 |

> 量级说明：IBA 官方量为 45 ml 金酒 / 30 ml 柠檬 / 15 ml 糖浆 / 60 ml 苏打；Difford's 为 60/25/15/50（Old Tom 版）；社区源多在 45–50/25–30/15/60–90 之间浮动。核心结构一致，属可调和的小差异（source-policy §4）。

## 4. Recipe（结构化，Tier-1）
- **estimatedMinutes**：4（驱动 quick_5min<=5）
- **difficulty**：1（1=新手；仅摇和+补满，无需捶压/特殊技法）
- **requiredTools**：[`shaker`, `strainer`]
- **ingredients**：
```json
[
  { "ingredientId": "gin", "amount": { "quantityType": "exact", "value": 45, "unit": "ml" }, "optional": false },
  { "ingredientId": "lemon-juice", "amount": { "quantityType": "exact", "value": 30, "unit": "ml" }, "optional": false },
  { "ingredientId": "simple-syrup", "amount": { "quantityType": "exact", "value": 15, "unit": "ml" }, "optional": false },
  { "ingredientId": "soda-water", "amount": { "quantityType": "to_top_up", "value": null, "unit": null, "text": "补满" }, "optional": false }
]
```
- **steps**：
  1. 雪克杯中加入金酒、柠檬汁、糖浆与冰块，摇和约 10 秒。
  2. 滤入冰镇柯林斯杯（collins glass），杯中加满冰块。
  3. 补满冰镇苏打水，用吧勺轻搅几下。
  4. 柠檬片（可选红樱桃）装饰。

## 5. Sensory Profile（结构化编辑性标注 · 1–5 数值）
- alcoholIntensity：2（长饮、金酒被柠檬与苏打大幅稀释，酒感轻柔）
- sweetness：3（糖浆中和酸度，酸甜居中）
- sourness：4（鲜柠檬主导，偏酸）
- bitterness：2（无苦味来源，仅金酒植物感微苦）
- body：null（原 flavor 无对应维度；draft 置 null = needsReview，不参与 Soft Match）
- refreshment：4（气泡长饮，清爽度高）
- annotationMeta.methodVersion：`sensory-v1`
- annotationMeta.rationale：长饮气泡结构，金酒占比低且被苏打稀释→酒感轻柔(2)；鲜柠檬主导→偏酸(4)；糖浆补甜使酸甜居中(甜3)；配方无苦精/苦料→苦2；碳酸+冰镇→清爽(4)。数值由结构化配方推导。
- annotationMeta.confidence：`medium`（配方结构经 ≥2 源确认，但数值为编辑性估算，非仪器测定）

## 6. Recommendation Features（结构化编辑性标注 · 仅声明，不实现排序）
- desiredStates：[`happy`, `lively`]
- scenes：[`party`, `home`]
- annotationMeta.methodVersion：`reco-v1`
- annotationMeta.rationale：气泡长饮、酸香开胃、社交属性强，契合开心/热闹场景；在家或聚会慢饮皆宜。
- annotationMeta.confidence：`medium`（与 runtime 标签一致，结构佐证充分；为编辑性软标注）

## 7. 来源冲突比较（Source Conflict）

| 维度 | src-iba-tom-collins | src-diffords-tom-collins | 结论/取舍 |
|------|----|----|-----------|
| 基酒 | Gin（注：Tom Collins 用 Old Tom） | Old Tom Gin 60 ml | 一致为金酒家族；现代通用伦敦干亦可。沿用 gin。 |
| 金酒量 | 45 ml | 60 ml | 区间浮动 45–60；取 IBA 45 ml 作标准量（与 runtime 一致）。 |
| 柠檬量 | 30 ml | 25 ml | 25–30 均常见；取 30 ml。 |
| 糖浆 | 15 ml | 15 ml（rich 2:1） | 一致 15 ml；runtime 用 1:1 糖浆效价略低，但量相同，PRESERVE。 |
| 苏打 | 60 ml | 50 ml | 长饮补满即可；结构化用 to_top_up 表达，不固化数值。 |
| Tom vs John Collins | IBA 现以 John Collins 页列同配方并注 Old Tom=Tom | Tom=Old Tom / John=伦敦干 | 命名 historically 混用；核心结构共识，barNotes 注明。 |

## 8. Content
- summary：像一杯会微醺的柠檬苏打，夏天喝很开胃。
- reasons（≤3，带 rationale/confidence）：
```json
[
  { "text": "柠檬的酸被汽水托成气泡感，入口清爽。", "annotationRationale": "soda-water 碳酸 + lemon-juice 酸度(4)", "confidence": "medium" },
  { "text": "金酒藏在后面，度数友好，长杯慢饮不催。", "annotationRationale": "alcoholIntensity 2，长饮稀释", "confidence": "medium" },
  { "text": "雪克杯一摇、补满苏打，4 分钟搞定。", "annotationRationale": "estimatedMinutes 4，步骤简单", "confidence": "medium" }
]
```
- story：源自 1874 年纽约的「Tom Collins 恶作剧」——有人谎称一位叫 Tom Collins 的人在邻近酒吧说你坏话，引得满城找人；调酒师杰瑞·托马斯在 1876 年把金酒+柠檬+糖浆+苏打这杯酒收入酒谱，借恶作剧之名让它成了经典柯林斯家族的标杆。
- altText：把金酒换成威士忌，就是一杯 Whiskey Collins；若用伦敦干金酒则更接近 John Collins（Tom 历史原版用 Old Tom 金酒）。
- collectionIds：[`light_buzz`]
- barNotes：历史原版用微甜的 Old Tom 金酒；现代改用伦敦干金酒后常略增糖浆补偿甜度。糖量可按口味微调（source-policy §4：可变量在 barNotes 注明，不改写核心事实）。Tom/John Collins 命名各家混用，核心结构共识。

## 9. 候选 Canonical JSON
见 `catalog-batches/candidates/tom-collins.candidate.json`（不在此粘贴完整 JSON）。

## 10. Schema 校验结果（self-check）
- [x] JSON.parse 通过（仅语法）
- [x] 8 个必需分区齐全：identity / classification / recipe / sensoryProfile / recommendationFeatures / presentation / content / provenance
- [x] additionalProperties:false 合规——未写入任何 schema 外字段（无 constraints / flavorPreferenceDerived / canonical / sources 重复 sensory 等）
- [x] 无重复 drink id（单文件候选）
- [x] ingredientId 全部指向 ingredient-catalog.v1.json：gin / lemon-juice / simple-syrup / soda-water 均存在
- [x] sourceRef 指向待登记 keys：src-iba-tom-collins / src-diffords-tom-collins / src-barsforkings-tom-collins / src-baike-tom-collins
- [x] primaryBaseSpirit `gin` ∈ baseSpirits [`gin`]
- [x] taxonomy enum 检查：glass=collins ✓；baseSpirit=gin ✓；desiredStates∈{happy,lively} ✓；scenes∈{party,home} ✓；collectionIds∈{light_buzz} ✓
- [x] 派生字段一致性：未持久化 constraints / flavorPreferenceDerived
- [x] reviewStatus=`review`（非 approved，符合 Pilot 红线）
- [x] provenance.recipeConfidence=`high`，sources 非空（array）
- [x] presentation.quickFacts ≤ 3 且由结构化事实生成（4 分钟 / 气泡清爽 / 柠檬酸香）

## 11. CHANGE CLASSIFICATION vs current runtime（drinks.js · tom-collins）

| 字段 | 分类 | 一行理由 |
|------|------|----------|
| ingredients | PRESERVE | 仍是 金酒/柠檬汁/糖浆/苏打水，ingredientId 全部命中现有目录。 |
| amount | PRESERVE | 45/30/15 ml + 苏打补满，与 runtime 完全一致；亦对齐 IBA。 |
| steps | PRESERVE | 摇和→滤入冰杯→补满苏打→装饰，方法相同（仅将「高杯」显式写为「柯林斯杯」）。 |
| glass | PRESERVE | runtime 已为 collins，无变更。 |
| estimatedMinutes | PRESERVE | runtime quickFacts「4 分钟」对应 4，无变更。 |
| difficulty | ENHANCE | runtime 无结构化 difficulty（仅 quickFacts 隐含「新手友好」）；候选新增结构化 difficulty=1。 |
| requiredTools | ENHANCE | runtime 无结构化工具；候选新增 [`shaker`,`strainer`]，由步骤推导。 |
| body | NEEDS_REVIEW | runtime flavor 无 body 维度；候选置 null + needsReview（draft 允许，待补）。 |
| sensoryProfile | NORMALIZE | runtime 弱/中/强 三级 → 结构化 1–5 数值（酸强→4、甜中→3、苦弱→2、烈弱→2、清爽强→4），并补 annotationMeta。 |
| desiredStates | PRESERVE | 开心→happy、社交→lively，语义一致。 |
| scenes | PRESERVE | 聚会→party、在家→home，语义一致。 |
| story | CORRECT | runtime 误作「1870 年代伦敦」；据源更正为「1874 纽约恶作剧 / 1876 杰瑞·托马斯」。 |
| altText | CORRECT | runtime「换威士忌=John Collins」有误；John Collins 实为伦敦干金酒，威士忌版是 Whiskey Collins。 |
| collectionIds | PRESERVE | 微醺不醉→light_buzz，语义一致。 |
| reasons | NORMALIZE | runtime 为纯字符串；候选补 annotationRationale + confidence 结构化字段。 |

> 注：§11 枚举外，story / altText / reasons 亦已显式分类（CORRECT / CORRECT / NORMALIZE），未做任何静默改写。
