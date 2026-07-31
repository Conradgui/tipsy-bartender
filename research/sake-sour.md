<!--
Research Card · sake-sour — Catalog Research Pilot 01 (Existing 8 Control Batch)
reviewStatus：review（候选，未批准；禁止写 canonical=false/true）
创建人：research-subagent · 日期：2026-07-13 · 来源注册：source-registry.v1.json（待中央合并）
红线：本卡为研究中间产物，禁止直接写入 miniprogram/ 运行时；仅在 reviewStatus=approved 且通过 catalog/drinks schema 校验后，才由 catalog.v1.json 导入。
-->

# Research Card · sake-sour

> reviewStatus：`review` ← 候选态（非 approved，待人工/AI 复核）
> 创建人：research-subagent · 日期：2026-07-13 · 来源注册：source-registry.v1.json

---

## 1. Identity
- **id（canonical, kebab-case）**：`sake-sour`
- **name（中文）**：清酒酸酒
- **enName**：Sake Sour

## 2. Classification
- **primaryBaseSpirit**：`sake`
- **baseSpirits**：[`sake`]
- **category**：便利店调酒
- **glass**：`rocks`（Runtime-ready Tier-1；见 §7 与 Difford's Coupe 之冲突）

## 3. 客观事实（Objective Facts — 分级来源，见 source-policy §2）
> 核心（配方/制作方法）≥2 源含 ≥1 高质量；次要字段 1 高质量一手可接受，无则 null + needsReview。

| 事实项 | 值 | 来源(key) | 层级 |
|--------|-----|-----------|------|
| 起源 / 历史 | 现代/当代酸酒变体（非 IBA 经典）；以经典酸酒结构（基酒+柑橘酸+糖浆+可选蛋清）承载清酒，2010s 起由伦敦/纽约/悉尼调酒师与清酒厂方推动，成为向西方饮者介绍清酒最易复现的格式之一。Difford's 版本"Illusion"由 Simon Difford 于 2022 年 5 月在英格兰 Rye 的 Clocktower 创作。 | [S1][S2] | 核心 |
| 经典配方结构 | 清酒 + 新鲜柠檬汁 + 糖浆 +（可选）蛋清，加冰摇和；多数简化/便利店版省略蛋清。 | [S1][S2][S3] | 核心 |
| ABV | 低酒精：Difford's ≈8.56%（80ml 本酿造原酒 genshu）；Jigger&Joy ≈11%（90ml 标准清酒）；本产品 60ml 清酒约 ≈10%。共识：低酒精 aperitivo。 | [S1][S2] | 核心 |
| 侍酒温度 | 冰镇/加冰岩石杯侍酒（chilled, over ice）。精确温度无权威一手来源。 | [S2] | 次要 |
| 杯量 | 岩石杯小份（约 180–240ml 杯型）；精确容量无权威来源。 | — | 次要 |

## 4. Recipe（结构化，Tier-1）
- **estimatedMinutes**：3（驱动 quick_5min<=5）
- **difficulty**：1（draft/review 可 null；此处保留运行时值，approved 须 1/2/3）
- **requiredTools**：[`shaker`, `strainer`]（无蛋清故不需 fine_strainer；空数组 [] = 无需工具，禁止 'none'）
- **ingredients**（结构化，禁止伪造精确值）：
```json
[
  { "ingredientId": "sake", "amount": { "quantityType": "exact", "value": 60, "unit": "ml" }, "optional": false },
  { "ingredientId": "lemon-juice", "amount": { "quantityType": "exact", "value": 20, "unit": "ml" }, "optional": false },
  { "ingredientId": "simple-syrup", "amount": { "quantityType": "exact", "value": 10, "unit": "ml" }, "optional": false }
]
```
- **steps**：["材料加冰摇和 8 秒。", "滤入岩石杯加冰。"]

> 注：研究来源多含蛋清（可选），本产品省略以契合 convstore_5「便利店5分钟 / 无生蛋」定位。差异见 §7，未静默改写。

## 5. Sensory Profile（结构化编辑性标注 · 1–5 数值）
- alcoholIntensity：2（≈10% ABV，轻柔）
- sweetness：3（糖浆与清酒微甜平衡，中）
- sourness：3（柠檬汁中量，中）
- bitterness：2（无苦精，低）
- body：null（原 flavor 无对应维度；去蛋清后酒体偏轻，但来源对酒体描述不一，置 null 待补 → needsReview）
- refreshment：3（静置无气泡，中）
- annotationMeta.methodVersion：`sensory-v1`
- annotationMeta.rationale：清酒基酒(14–16% ABV)用量小、整杯≈10% ABV 属轻柔；酸甜来自柠檬汁与糖浆均衡(中)；无苦精故苦度低；静置无气泡故清爽度中；酒体因无蛋清且来源对酒体描述不一，置 null 待补。
- annotationMeta.confidence：`needsReview`（body 为 null 未知，依 source-policy 标 needsReview）

## 6. Recommendation Features（结构化编辑性标注 · 仅声明，不实现排序）
- desiredStates：[`relax`, `quiet`]
- scenes：[`home`, `outdoor`]
- annotationMeta.methodVersion：`reco-v1`
- annotationMeta.rationale：低酒精、米香柔和，适合放松/独处；在家易调、户外便携，符合清酒酸酒轻饮定位；来源支持其作为 aperitivo / 低酒精休闲饮。
- annotationMeta.confidence：`medium`

## 7. 来源冲突比较（Source Conflict）
| 维度 | S1 (Difford's) | S2 (Jigger&Joy) / S3 (CocktailFlavors) | 结论/取舍 |
|------|----|----|-----------|
| 蛋清 | 含 7.5ml 蛋清（或素食替代） | 含 1 个 / ½oz 蛋清（标注 optional） | **PRESERVE 无蛋清版**：本产品省略蛋清契合 convstore_5「便利店5分钟/无生蛋」定位；蛋清列为 barNotes 可选增强（source-policy §4：可变量不改写核心结构）。 |
| 杯型 | Coupe | Rocks（J&J、CocktailFlavors 同） | **取 Rocks**：多数来源与产品定位一致；Difford's Coupe 为其"Illusion"特定变体。 |
| 柑橘 | 青柠 7.5ml + 柠檬 5ml 混合 | 纯柠檬汁（J&J 另提 yuzu/柠檬-青柠亦可） | **取柠檬**：与多数简化配方及本产品一致。 |
| ABV | ≈8.56%（80ml 原酒） | ≈11%（90ml 标准清酒） | 共识=低酒精 aperitivo；本产品≈10%，alcoholIntensity 取 2（轻柔），置信 medium。 |

## 8. Content
- summary：清酒的米香被柠檬轻轻一提，尾韵干净得像叹了口气。
- reasons（≤3，带 rationale/confidence）：
```json
[
  { "text": "清酒本身柔和，加酸更立体。", "annotationRationale": "清酒低酒精、米香柔和，柠檬汁提升酸感层次。", "confidence": "medium" },
  { "text": "便利店就能凑齐材料。", "annotationRationale": "清酒、柠檬汁、糖浆均为便利店可得，契合 convstore_5 定位。", "confidence": "medium" },
  { "text": "口感圆润，不挑场合。", "annotationRationale": "无蛋清、无气泡，酒体轻、易饮。", "confidence": "low" }
]
```
- story：清酒友好的酸酒化，是近年亚洲酒吧的常客；以经典酸酒结构（基酒 + 柑橘酸 + 糖浆 + 可选蛋清）承载清酒，向西方饮者介绍这种米酿。
- altText：换成气泡清酒更轻盈。
- collectionIds：["convstore_5"]
- barNotes（自由文本备注 ONLY）：可选增强——加 1 个蛋清做干摇(dry shake)可得绵密泡沫，更接近 Difford's / Jigger&Joy 等专业配方；杯型多数来源用岩石杯，Difford's 用 Coupe，按产品定位保留 rocks。

## 9. 候选 Canonical JSON（待 Schema 校验）
> 完整 JSON 见 `catalog-batches/candidates/sake-sour.candidate.json`（本卡不粘贴全文）。

## 10. Schema 校验结果（self-check）
- [x] JSON.parse 通过（仅语法）
- [x] AJV draft-07 结构校验：8 必填分区齐全；各分区 additionalProperties:false，无多余字段
- [x] 无重复 drink id（sake-sour 唯一）
- [x] ingredientId 全部指向 ingredient-catalog.v1.json：sake / lemon-juice / simple-syrup 均存在
- [x] sourceRef 全部指向 source-registry.v1.json（待中央注册）：src-diffords-sake-sour / src-jiggerjoy-sake-sour / src-cocktailflavors-sake-sour
- [x] primaryBaseSpirit `sake` ∈ baseSpirits [`sake`]
- [x] taxonomy enum 检查：baseSpirit=sake（active）/ glass=rocks / desiredStates∈{relax,quiet} / scenes∈{home,outdoor} / collectionIds∈{convstore_5} 均合法
- [x] 派生字段一致性：未写入 constraints / flavorPreferenceDerived
- [x] legacy 标签已映射到 canonical ID（治愈/独处 → relax/quiet；在家/户外 → home/outdoor）
- [x] Coverage Gate：baseSpirit sake 已 active（coverage 1）；soft 维度按目录比例达标
- [x] reviewStatus=`review`（非 approved）；body=null 在 review 态合法；无 approved 准入冲突

## 11. CHANGE CLASSIFICATION vs 当前运行时（miniprogram/utils/drinks.js 中 sake-sour）
> 每行对比「候选 vs 运行时内容」，显式标注差异类别。绝不静默改写。

| 字段 | 运行时内容 | 候选 | 分类 | 理由 |
|------|-----------|------|------|------|
| ingredients | 清酒60ml/柠檬汁20ml/糖浆10ml（中文名） | sake60ml/lemon-juice20ml/simple-syrup10ml | **NORMALIZE** | 配料集合不变，仅中文名→canonical ingredientId；未加蛋清（见 §7 冲突，已文档化） |
| amount | 60/20/10 ml | 60/20/10 ml | **PRESERVE** | 数值与来源区间一致（J&J 90/22/15、CocktailFlavors 60/22.5/15） |
| steps | 材料加冰摇和8秒 / 滤入岩石杯加冰 | 同 | **PRESERVE** | 步骤含义一致，仅标准化为 canonical 文本 |
| glass | rocks | rocks | **PRESERVE** | 与多数来源一致；Difford's Coupe 为变体（§7） |
| estimatedMinutes | 3 | 3 | **PRESERVE** | 不变 |
| difficulty | 1 | 1 | **PRESERVE** | 不变（review 态保留） |
| requiredTools | shaker, strainer | shaker, strainer | **PRESERVE** | 无蛋清故不需 fine_strainer |
| body | 无该维度（null） | null | **PRESERVE** | 保持 null + needsReview（酒体未知） |
| sensoryProfile | 2/3/3/2/null/3（无 rationale/confidence） | 2/3/3/2/null/3 + rationale + confidence=needsReview | **PRESERVE** | 数值沿用运行时；仅补 annotationMeta（结构化编辑性标注要求） |
| desiredStates | 治愈/独处（moodTags） | relax, quiet | **NORMALIZE** | 运行时中文标签→canonical desiredState ID（taxonomy 映射） |
| scenes | 在家/户外（scenarios） | home, outdoor | **NORMALIZE** | 运行时中文标签→canonical scene ID（taxonomy 映射） |

> 结论：本杯现有产品内容基本被研究证实为合法之「简化便利版清酒酸酒」，故以 PRESERVE / NORMALIZE 为主；唯一实质差异（蛋清）作为 §7 冲突显式记录并保留在 barNotes，未静默改写。
