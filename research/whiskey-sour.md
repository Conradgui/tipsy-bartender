<!--
Research Card — whiskey-sour (Catalog Research Pilot 01 · Existing 8 Control Batch)
reviewStatus：review（候选，未经批准；不得进 catalog.v1.json）
创建人：CodeBuddy Research Subagent · 日期：2026-07-13 · 来源注册：source-registry.v1.json（待中央合并）
-->

# Research Card · whiskey-sour

## 1. Identity
- **id（canonical, kebab-case）**：`whiskey-sour`
- **name（中文）**：威士忌酸酒
- **enName**：Whiskey Sour

## 2. Classification
- **primaryBaseSpirit**：`whiskey`（∈ baseSpirits ✓）
- **baseSpirits**：`["whiskey"]`
- **category**：经典鸡尾酒
- **glass**：`rocks`（IBA「on the rocks」= old fashioned glass；Difford 同样用 old-fashioned glass）

## 3. 客观事实（Objective Facts — 分级来源）
> 核心（配方/制作方法）≥2 源含 ≥1 高质量；次要字段 1 高质量一手可接受，无则 null + needsReview。

| 事实项 | 值 | 来源(key) | 层级 |
|--------|-----|-----------|------|
| 起源 / 历史 | 公认最早印刷配方见于 1862 年 Jerry Thomas《调酒师指南》；后入 IBA 官方名录（The Unforgettables）。运行时「1862 旧金山」出处未证实 | [S1][S2] | 核心(历史) |
| 经典配方结构 | 威士忌 + 柠檬汁 + 糖浆 +（可选）蛋清，摇和；Sour 家族标准结构 | [S1][S2] | 核心 |
| ABV | ≈16–20%（Difford 实测 16% alc/vol；IBA 结构估算 ≈17%） | [S1][S2] | 核心（注：canonical schema 无 ABV 字段，仅记于卡） |
| 侍酒温度 | 冰镇 / on the rocks ≈ 4°C（标准岩石杯冰镇出杯，估算） | [S1] | 次要 |
| 杯量 | 无权威来源 → null（needsReview） | — | 次要 |

## 4. Recipe（结构化，Tier-1）
- **estimatedMinutes**：5（干摇+湿摇+装饰，与运行时一致）
- **difficulty**：2（进阶；蛋清干摇技术对新手有门槛，原 runtime 标 1/「新手友好」存疑）
- **requiredTools**：`["shaker", "strainer", "fine_strainer"]`（加 fine_strainer：蛋清 sour 双滤为专业标准做法，Difford 明确 FINE STRAIN）
- **ingredients**：
```json
[
  { "ingredientId": "whiskey", "amount": { "quantityType": "exact", "value": 45, "unit": "ml" }, "optional": false },
  { "ingredientId": "lemon-juice", "amount": { "quantityType": "exact", "value": 25, "unit": "ml" }, "optional": false },
  { "ingredientId": "simple-syrup", "amount": { "quantityType": "exact", "value": 15, "unit": "ml" }, "optional": false },
  { "ingredientId": "egg-white", "amount": { "quantityType": "count", "value": 1, "unit": "piece" }, "optional": false },
  { "ingredientId": "angostura-bitters", "amount": { "quantityType": "dash", "value": 2, "unit": "drop" }, "optional": false }
]
```
- **steps**：
  1. 将所有材料（威士忌、柠檬汁、糖浆、蛋清、苦精）倒入雪克杯，先干摇（不加冰）15 秒打出泡沫。
  2. 加冰摇和约 10 秒，用细滤网双重过滤（fine strain）倒入冰镇岩石杯。
  3. 在泡沫上滴几滴安高天娜苦精作装饰，放一瓣柠檬或樱桃即可。

## 5. Sensory Profile（结构化编辑性标注 · 1–5）
- alcoholIntensity：3（适中；45ml 威士忌短饮）
- sweetness：3（中；15ml 糖浆）
- sourness：4（偏高；Sour 定义性酸感，柠檬 25ml）
- bitterness：2（低-中；主要来自苦精与威士忌）
- body：3（中；蛋清泡沫 + 威士忌基底构成中等圆润酒体，原 draft 为 null → 已补）
- refreshment：4（高；柑橘酸感清爽）
- annotationMeta.methodVersion：`sensory-v1`
- annotationMeta.rationale：经典 Sour 结构，酸感为定义性特征故 sourness=4；15ml 糖浆给中等甜；蛋清与威士忌构成中等酒体；参考 IBA/Difford 配方与标准 sour 感官区间。
- annotationMeta.confidence：`medium`

## 6. Recommendation Features（结构化编辑性标注 · 仅声明）
- desiredStates：`["relax", "quiet"]`
- scenes：`["home", "after_meal"]`
- annotationMeta.methodVersion：`reco-v1`
- annotationMeta.rationale：经典餐后/独酌慢饮酒，柑橘酸感放松而不刺激；IBA 归为经典 sour（餐前），本目录无 before_meal，故归 after_meal。
- annotationMeta.confidence：`medium`

## 7. 来源冲突比较（Source Conflict）
| 维度 | S1 (IBA 官方) | S2 (Difford's Guide) | 结论/取舍 |
|------|---------------|----------------------|-----------|
| 威士忌量 | 45 ml | 60 ml | 取 45 ml（与运行时/迁移稿一致，适中的家庭版） |
| 柠檬汁 | 25 ml | 30 ml | 取 25 ml（平衡偏酸） |
| 糖浆 | 20 ml (1:1 sugar syrup) | 20 ml (rich 2:1) 或 1:1 时 30 ml | 取 15 ml（运行时值，偏酸；barNotes 注明 15–20ml 可微调） |
| 蛋清 | 「Few Drops（可选）」 | 15 ml（可选） | 取 1 个（count 1 piece），符合主流做法 |
| 苦精 | 未提及 | 3 dash Angostura | 取 2 drop 安高天娜（运行时/迁移稿已有，装饰用） |
| 杯型 | old fashioned（on the rocks） | old fashioned | 一致 → rocks |
| 历史出处 | IBA 官方名录（The Unforgettables） | 经典 sour 家族 | 运行时「1862 旧金山」无据 → 改正为 Jerry Thomas 1862《调酒师指南》 |

## 8. Content
- summary：威士忌的醇厚被柠檬的酸感托住，酸甜利落又带绵密泡沫——经典酸酒，永不出错的一杯。
- reasons（≤3）：
```json
[
  { "text": "威士忌的醇厚被柠檬酸感托住，喝起来利落不黏。", "annotationRationale": "IBA/Difford 经典结构：威士忌+柠檬汁+糖浆。", "confidence": "medium" },
  { "text": "蛋清干摇带来绵密泡沫，入口柔、收尾干净。", "annotationRationale": "蛋清为配方常规加入项。", "confidence": "medium" },
  { "text": "5 分钟调好，工具简单（雪克杯+滤网）。", "annotationRationale": "estimatedMinutes=5，requiredTools=shaker/strainer/fine_strainer。", "confidence": "medium" }
]
```
- story：公认最早的印刷配方见于 1862 年 Jerry Thomas 的《调酒师指南》，是「酸酒（Sour）」家族结构标准化的代表之一；后由 IBA 收入官方鸡尾名录。
- altText：想更清爽？把威士忌换成金酒就是金酸酒（Gin Sour），再加苏打水便是金菲兹（Gin Fizz）。
- collectionIds：`["classic_entry"]`
- barNotes：糖量可在 15–20ml 间微调（IBA 用 20ml，本配方 15ml 偏酸）；蛋清为可选，省略即无泡版。Difford 版加 3 滴安高天娜苦精作泡沫装饰。杯量无权威来源故留空（null）；侍酒温度 4°C 为岩石杯冰镇出杯估算。运行时「1862 旧金山」出处未证实，已改为 Jerry Thomas 1862 年版。

## 9. 候选 Canonical JSON
见 `catalog-batches/candidates/whiskey-sour.candidate.json`（不在此粘贴全文）。

## 10. Schema 校验自检
- [x] JSON.parse 通过（已写合法 JSON）
- [x] AJV draft-07 结构校验：8 个 required 分区齐全（identity/classification/recipe/sensoryProfile/recommendationFeatures/presentation/content/provenance），各分区 additionalProperties:false 无多余字段
- [x] 无重复 drink id（仅本候选）
- [x] ingredientId 全部指向 ingredient-catalog.v1.json：whiskey / lemon-juice / simple-syrup / egg-white / angostura-bitters ✓
- [x] sourceRef 全部指向 source-registry.v1.json（待中央注册 key：src-iba-whiskey-sour / src-diffords-whiskey-sour）
- [x] primaryBaseSpirit ∈ baseSpirits（whiskey ∈ [whiskey]）✓
- [x] taxonomy enum 检查：baseSpirit=whiskey✓、glass=rocks✓、desiredStates∈{relax,quiet}✓、scenes∈{home,after_meal}✓、collectionIds∈{classic_entry}✓、requiredTools∈枚举✓
- [x] 派生字段一致性：未写入 constraints / flavorPreferenceDerived
- [x] reviewStatus = "review"（非 approved）✓；recipeConfidence = high（≥2 独立源含官方+专业）
- [x] 三段 confidence：recipe=high、sensory=medium、recommendation=medium（均为合法 enum 值）
- [x] 因 reviewStatus≠"approved"，body=3（1–5）/ difficulty=2（1–3）满足宽松准入，不触发 approved 强制

## 11. CHANGE CLASSIFICATION vs 当前 runtime（miniprogram/utils/drinks.js）
> 运行时参考：id=whiskey-sour，moodTags[放松,独处]，recipe[威士忌45ml,柠檬汁25ml,糖浆15ml,蛋清1个,苦精2滴]，steps 同迁移稿，flavor{酸中,甜中,苦弱,烈中,清爽强}，scenarios[在家,餐后]，collection=经典入门，quickFacts[5分钟,酸甜平衡,新手友好]。

| 字段 | 分类 | 理由 |
|------|------|------|
| ingredients | PRESERVE | 配方成分（威士忌/柠檬/糖浆/蛋清/苦精）与运行时一致，对齐 IBA/Difford 基础结构 |
| amount | PRESERVE | 各料用量（45/25/15/1个/2滴）与运行时相同；糖浆 15ml 偏 IBA20ml 微调，barNotes 注明 |
| steps | ENHANCE | 细化「干摇→湿摇→fine strain→苦精装饰」，技术描述更精准（Difford 双滤法），未改流程本质 |
| glass | PRESERVE | 运行时 rocks，IBA/Difford 均为 old fashioned = rocks ✓ |
| estimatedMinutes | PRESERVE | 5 分钟，与运行时一致 |
| difficulty | CORRECT | 运行时标 1（新手友好）；蛋清干摇有技术门槛，研究判定改为 2（进阶），medium 置信 |
| requiredTools | ENHANCE | 运行时/迁移稿 [shaker,strainer]；研究增补 fine_strainer（蛋清 sour 双滤为专业标准） |
| body | ENHANCE | 运行时/迁移稿为 null+needsReview；研究补 3（中），依据蛋清泡沫+威士忌基底，medium 置信 |
| sensoryProfile | CORRECT | 运行时全 needsReview；研究赋予实质值（alcoholIntensity3/sweetness3/sourness4/bitterness2/refreshment4），sourness 由 3→4 反映「酸酒」定义性酸感 |
| desiredStates | PRESERVE | 运行时[放松,独处]→[relax,quiet]，一致 |
| scenes | PRESERVE | 运行时[在家,餐后]→[home,after_meal]，一致 |

> 说明：所有与运行时不同之处（steps/requiredTools/difficulty/body/sensoryProfile）均已显式分类，未静默改写产品文案；变更仅进入候选 JSON 与本研究卡，未触碰 `miniprogram/`、`docs/`、`data/*.schema*`、`taxonomy.v1.json`、`catalog.migration-draft.v1.json`。
