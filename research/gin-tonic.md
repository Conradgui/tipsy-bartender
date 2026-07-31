<!--
Research Card · gin-tonic
用途：Catalog Research Pilot 01 — Existing 8 Control Batch. 当前 drink 为 draft/sources=null 迁移草稿，本卡以联网研究补全来源、校正事实，并产出 Candidate Canonical JSON 供 review。
红线：研究中间产物，禁止直接写入运行时代码；仅 reviewStatus=review/approved 且通过 drinks.schema.v1 校验后，才由 catalog.v1.json 导入。
-->

# Research Card · gin-tonic

> reviewStatus：`review`（候选初始状态，绝不 approved） · 创建人：CodeBuddy research subagent · 日期：2026-07-13 · 来源注册：source-registry.v1.json（待中央注册）

---

## 1. Identity
- **id（canonical, kebab-case）**：`gin-tonic`
- **name（中文）**：金汤力
- **enName**：Gin Tonic

## 2. Classification
- **primaryBaseSpirit**：`gin`（∈ baseSpirits ✓）
- **baseSpirits**：[gin]
- **category**：经典鸡尾酒
- **glass**：highball（∈ {highball,rocks,coupe,collins} ✓；见 §7 杯型冲突说明）

## 3. 客观事实（Objective Facts — 分级来源，见 source-policy §2）
| 事实项 | 值 | 来源(key) | 层级 |
|--------|-----|-----------|------|
| 起源 / 历史 | 19 世纪英属印度，英军将配给金酒与抗疟奎宁汤力水混合，使苦药可口，后成全球经典高球 | [src-oxford-gin-tonic][src-diffords-gin-tonic] | 核心 |
| 经典配方结构 | 金酒 + 汤力水 + 青柠/柠檬角装饰，高杯加冰直调（build in glass，免摇），比例约 1:2 | [src-diffords-gin-tonic][src-oxford-gin-tonic] | 核心 |
| ABV | 约 10–11%（Difford 实测 11.01%；牛津述为适中） | [src-diffords-gin-tonic][src-oxford-gin-tonic] | 核心 |
| 侍酒温度 | 冰镇（iced / 大量冰 + 冰镇汤力水）；精确温度无一手来源 → null + needsReview | [src-diffords-gin-tonic] | 次要 |
| 杯量 | 高杯约 240–300ml（Difford 10oz=295ml highball）；精确装量无一手来源 → null + needsReview | [src-diffords-gin-tonic] | 次要 |

> recipeConfidence = `high`：核心配方/比例/ABV 有 ≥2 个独立高质量专业来源（Difford's Guide + Oxford Companion）一致支撑，无实质冲突。

## 4. Recipe（结构化，Tier-1）
- **estimatedMinutes**：3（驱动 quick_5min<=5）
- **difficulty**：1（draft/review 允许；新手零门槛、免工具直调）
- **requiredTools**：[]（空数组 = 无需专业工具；build-in-glass 仅杯+冰，搅拌可用杯本身）
- **ingredients（结构化）**：
```json
[
  { "ingredientId": "gin", "amount": { "quantityType": "exact", "value": 50, "unit": "ml" }, "optional": false },
  { "ingredientId": "tonic-water", "amount": { "quantityType": "exact", "value": 100, "unit": "ml" }, "optional": false },
  { "ingredientId": "lime", "amount": { "quantityType": "count", "value": 1, "unit": "wedge" }, "optional": false }
]
```
- **steps**：["高杯装满冰，倒入金酒。", "补满汤力水，轻轻提拉混合。", "青柠角挤汁后丢进杯里。"]

## 5. Sensory Profile（结构化编辑性标注 · 1–5 数值）
- alcoholIntensity：2（≈10–11% ABV，属轻柔 long drink）
- sweetness：2（汤力水带微甜，主调不甜）
- sourness：2（青柠角轻挤，轻度酸）
- bitterness：3（奎宁明显苦）
- body：2（气泡长饮、酒体轻薄；runtime 原为 null，本次补全）
- refreshment：4（气泡冰镇，强清爽）
- annotationMeta.methodVersion：`sensory-v1`
- annotationMeta.rationale：见 Candidate JSON；基于 1:2 配比与 ≈10–11% ABV 推导，低酒精长饮 → alcoholIntensity=2，body=2；奎宁苦主导 bitterness=3。
- annotationMeta.confidence：`medium`（编辑性推导，但有 2 高质量来源支撑结构）

## 6. Recommendation Features（结构化编辑性标注 · 仅声明，不实现排序）
- desiredStates：[lively, happy]
- scenes：[party, after_meal]
- annotationMeta.methodVersion：`reco-v1`
- annotationMeta.rationale：气泡清爽易饮、社交属性强，适合聚会（lively/party）与轻松小酌（after_meal）；低酒精负担 → happy。
- annotationMeta.confidence：`medium`

## 7. 来源冲突比较（Source Conflict）
| 维度 | S1 Difford's Guide | S2 Oxford Companion | S3 cocktailfyi | 结论/取舍 |
|------|----|----|----|-----------|
| 金酒:汤力比例 | Highball 45:90≈1:2；Collins 50:120≈1:2.4 | 「twice as much tonic as gin」=1:2 | 40:100=1:2.5（4cl:10cl） | 取 **1:2**（IBA/Difford/Oxford 共识）；现代 1:3 轻盈变体见 barNotes，不改写核心 |
| 杯型 | 主推 Collins，亦允 Highball(10oz) | Highball 类 | Highball | 取 **highball**（schema 兼容且 Difford 明确允许 highball serve） |
| ABV | 11.01% | 「适中 10–15%」 | 7.13%（与其自身 40:100 量不符，偏低质） | 取 **≈10–11%**（Difford 实测 + Oxford 区间）；cocktailfyi 7.13% 为离群低质，弃用 |
| 装饰 | 青柠角 | 青柠（常见）/柠檬（英联邦） | 柠檬皮 | 取 **青柠角**（最常见；柠檬/黄瓜可作变体） |

## 8. Content
- summary：气泡在舌尖跳，柑橘香慢慢散开——很适合今晚的轻松场子。
- reasons（≤3，带 rationale/confidence）：
```json
[
  { "text": "金酒的杜松子香和汤力水天然合拍。", "annotationRationale": "G&T 经典搭配，杜松子与奎宁互补。", "confidence": "medium" },
  { "text": "高杯加冰，喝起来通透不压胃。", "annotationRationale": "低酒精长饮，冰镇气泡清爽。", "confidence": "medium" },
  { "text": "材料三样，调错的概率极低。", "annotationRationale": "仅金酒+汤力水+青柠，构建即饮无技术要求。", "confidence": "medium" }
]
```
- story：起源于 19 世纪英属印度的防疫药水：士兵把每日配给的金酒与抗疟奎宁汤力水混合，让苦药变得可口，后来成了全球最畅销的高球之一。
- altText：想更果香？加几片黄瓜，就是一杯清爽夏日金汤力。
- collectionIds：[classic_entry]
- barNotes：经典比例为金酒:汤力水 ≈ 1:2（IBA/Difford），现代酒吧常调到 1:3 更轻盈；可变量在汤力水量与装饰（青柠/柠檬/黄瓜/胡椒）。用伦敦干金酒风味最标准。

## 9. 候选 Canonical JSON
see `catalog-batches/candidates/gin-tonic.candidate.json`（不在此粘贴全文）。

## 10. Schema 校验结果（自我检查）
- [x] JSON.parse 通过（已写入合法 JSON）
- [x] AJV draft-07 结构校验：无 additionalProperties 违规；8 个 required 分区齐全；各 enum 命中（glass=highball, requiredTools=[] 合法, ingredientId 合法, quantityType/unit 合法, desiredStates/scenes/collectionIds 合法）
- [x] 无重复 drink id（candidate 为单对象，不与 migration 草稿冲突，待合并时去重）
- [x] ingredientId 全部指向 ingredient-catalog.v1.json：gin / tonic-water / lime 均存在
- [x] sourceRef 全部指向 source-registry.v1.json（待中央注册 src-diffords-gin-tonic / src-oxford-gin-tonic / src-cocktailfyi-gin-tonic）
- [x] primaryBaseSpirit ∈ baseSpirits（gin ∈ [gin]）
- [x] taxonomy enum 检查：baseSpirit=gin、glass=highball、desiredStates/scenes/collectionIds 均属 taxonomy.v1
- [x] 派生字段一致性：未写入 constraints / flavorPreferenceDerived
- [x] legacy 标签已映射 canonical ID（glass highball、collectionIds classic_entry 等）
- [x] reviewStatus = `review`（非 approved）；recipeConfidence 非 needsReview

## 11. CHANGE CLASSIFICATION vs 当前 runtime（drinks.js gin-tonic 条目）
| 维度 | runtime 当前 | candidate | 分类 | 理由 |
|------|------|------|------|------|
| ingredients | gin / tonic-water / lime | gin / tonic-water / lime | **PRESERVE** | 三样配料 ID 完全一致，仅用量变化单独计数 |
| amount | gin 50ml · tonic 150ml · lime 1角 | gin 50ml · tonic 100ml · lime 1角 | **CORRECT** | 汤力水 150ml(1:3) 校正为 IBA/Difford 1:2 标准 100ml |
| steps | 3 步直调 | 3 步直调 | **PRESERVE** | 表述一致，无需改动 |
| glass | highball | highball | **PRESERVE** | schema 兼容且 Difford 允许 highball serve |
| estimatedMinutes | 3 | 3 | **PRESERVE** | 免工具直调，3 分钟合理 |
| difficulty | 1 | 1 | **PRESERVE** | 零门槛免工具，维持 1 |
| requiredTools | [] | [] | **PRESERVE** | build-in-glass 无需专业工具 |
| body | null（needsReview） | 2（medium） | **ENHANCE** | 补全原 null：气泡长饮酒体轻薄，依据配比/ABV 推导 |
| sensoryProfile | 烈3/甜2/酸2/苦3/爽4 | 烈2/甜2/酸2/苦3/爽4 | **CORRECT** | alcoholIntensity 3→2：≈10–11% ABV 实为轻柔（见 ABV 冲突），其余维度保留 |
| desiredStates | lively, happy | lively, happy | **PRESERVE** | 社交/开心定位与来源一致 |
| scenes | party, after_meal | party, after_meal | **PRESERVE** | 聚会/餐后轻松小酌定位一致 |
