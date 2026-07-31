<!--
Research Card — Catalog Research Pilot 01 (Existing 8 Control Batch)
Drink: whiskey-highball · reviewStatus: review (Pilot 候选，禁止 approved)
生成日期: 2026-07-13 · 来源注册: 待合并至 source-registry.v1.json
红线：研究中间产物，禁止直接写入运行时代码；仅 reviewStatus=approved + 通过 schema 校验后，才由 catalog.v1.json 导入。
-->

# Research Card · whiskey-highball

> reviewStatus：`review` ← Pilot 候选（不得 approved）
> 创建人：research-subagent  ·  日期：2026-07-13  ·  来源注册：source-registry.v1.json（待合并）

---

## 1. Identity
- **id（canonical, kebab-case）**：`whiskey-highball`
- **name（中文）**：威士忌高球
- **enName**：Whisky Highball
  - 注：美式/爱尔兰拼写为 whiskey，苏格兰/日式拼写为 whisky；此杯可用任意威士忌，沿用现有运行时 enName「Whisky Highball」。

## 2. Classification
- **primaryBaseSpirit**：`whiskey`（∈ baseSpirits）
- **baseSpirits**：[`whiskey`]
- **category**：经典鸡尾酒
- **glass（∈ highball/rocks/coupe/collins）**：`highball`

## 3. 客观事实（Objective Facts — 分级来源，见 source-policy §2）
> 核心（配方/制作方法）≥2 源含 ≥1 高质量；次要字段 1 高质量一手可接受。
> 关键校验：Whiskey Highball **不在 IBA 官方酒单**（已核实 2024 IBA 102 款列表），故不以「IBA official」作来源；改用 Difford's Guide（专业参考）＋ Chivas 品牌页（官方/品牌技术文档）作为双高质量来源。

| 事实项 | 值 | 来源(key) | 层级 |
|--------|-----|-----------|------|
| 起源 / 历史 | 威士忌＋苏打的概念起于 19 世纪碳酸水普及后；确切起源不明，由日本将其发扬为国民喝法。 | [src-chivas-whisky-highball][src-diffords-highball] | 核心(历史次要细节) |
| 经典配方结构 | 威士忌 + 苏打水 + 冰，直调法（build）于 highball 杯；比例约 1 份酒 : 2–3 份苏打（Chivas 1:3，Difford's 建议 2:2.5）。 | [src-diffords-highball][src-chivas-whisky-highball][src-recitail-whisky-highball] | 核心 |
| 制作方法 | 杯中满冰 → 倒威士忌 → 沿杯壁缓注苏打水 → 极轻提拉一次（避免过度搅拌流失气泡）；可挤柠檬皮增香。 | [src-diffords-highball][src-chivas-whisky-highball] | 核心 |
| ABV | 约 12%（45ml 40% 威士忌 + 90ml 苏打，含直调稀释）。 | [src-recitail-whisky-highball] | 核心 |
| 侍酒温度 | 冰镇/冷藏（冷冻杯 + 冷藏苏打），定性「冰凉」，无精确数值来源。 | [src-diffords-highball][src-chivas-whisky-highball] | 次要 → null + needsReview |
| 杯量 | highball 杯最佳容量约 235–280ml（Difford's 给出 8–9.5oz），饮料液体约 165ml + 冰。 | [src-diffords-highball] | 次要 |

## 4. Recipe（结构化，Tier-1）
- **estimatedMinutes**：2（驱动 quick_5min<=5）
- **difficulty**：1（1=新手；直调两样材料，零门槛）
- **requiredTools**：[]（直调法无需工具；吧勺仅可选、非必需）
- **ingredients**（结构化，禁止伪造精确值；苏打为「补满」按 build 法）：
```json
[
  { "ingredientId": "whiskey", "amount": { "quantityType": "exact", "value": 45, "unit": "ml" }, "optional": false },
  { "ingredientId": "soda-water", "amount": { "quantityType": "to_top_up", "value": null, "unit": null, "text": "补满" }, "optional": false }
]
```
- **steps**：
```json
[
  "高杯加满冰，倒入威士忌。",
  "沿杯壁缓缓补满冰镇苏打水，尽量保留气泡。",
  "用吧勺极轻地提拉一次混合（避免过度搅拌流失气泡）。",
  "可选：在液面挤柠檬皮释香作装饰。"
]
```

## 5. Sensory Profile（结构化编辑性标注 · 1–5 数值）
- alcoholIntensity：3（ABV≈12%，属「适中」中段；recitail 明确给出 12% 中等区间）
- sweetness：2（苏打水中性、无加糖，甜味极低）
- sourness：2（基础配方无酸料，柠檬皮仅释香不入口）
- bitterness：2（威士忌本身微苦、苏打中性，整体低苦）
- body：2（直调长饮、碳酸稀释、酒体轻盈；结构化新维度，由稀释+气泡结构推断）
- refreshment：5（高球即「清爽」原型，气泡长饮 archetype）
- annotationMeta.methodVersion：`sensory-v1`
- annotationMeta.rationale：基于配方结构（威士忌 45ml + 苏打补满、直调长饮、碳酸稀释）+ recitail 给定 ABV≈12% 推断六维；清爽度为该品类原型。
- annotationMeta.confidence：`medium`（酒精度有 recitail 实据，其余为结构化编辑推断）

## 6. Recommendation Features（结构化编辑性标注 · 仅声明，不实现排序）
- desiredStates（∈ relax/happy/lively/quiet）：[`relax`]
- scenes（∈ home/party/outdoor/after_meal · Soft）：[`home`, `outdoor`]
- annotationMeta.methodVersion：`reco-v1`
- annotationMeta.rationale：高球易饮、低负担、下班/居家放松场景突出；户外长饮清爽，契合 home/outdoor；状态主打 relax（运行时 legacy「微醺」非 canonical desiredState，按 taxonomy 归并 relax）。
- annotationMeta.confidence：`medium`

## 7. 来源冲突比较（Source Conflict）
| 维度 | S1 (Difford's) | S2 (Chivas) | S3 (recitail) | 结论/取舍 |
|------|----|----|----|-----------|
| 酒:苏打比例 | 建议 2 份酒:2.5 份苏打（约 1:1.25） | 1 份酒:3 份苏打（1:3） | 45ml:90ml（1:2） | 公认「比例可调」，以 build + 补满为结构核心；采用 to_top_up 表达，不写死单一比例（source-policy §4：变量可微调，不改写核心事实） |
| 装饰 | 柠檬皮（lemon twist） | 橙皮（orange zest） | 未提 | 装饰非核心；步骤记「可选柠檬皮」，barNotes 注明可换橙皮 |
| 是否搅拌 | 主张不搅拌（气泡自混） | 轻搅一次 | 轻搅 | 取「极轻提拉一次」折中，符合多数专业做法 |
| 杯型容量 | 8–9.5oz（235–280ml）最优 | highball glass | highball | 一致 → highball；glassVolumeMl=240 |

## 8. Content
- summary：威士忌与气泡水在杯里相遇，清爽、利落、零负担——最诚实的一杯。
- reasons（≤3，带 rationale/confidence）：
```json
[
  { "text": "气泡放大了威士忌的谷物香，喝起来通透不压胃。", "annotationRationale": "苏打碳酸提升香气挥发，直调不掩盖基酒", "confidence": "medium" },
  { "text": "两样材料，永远调得出来。", "annotationRationale": "仅 whiskey + soda-water，便利店可得", "confidence": "medium" },
  { "text": "低负担，适合想喝点但不想醉。", "annotationRationale": "ABV≈12% 适中，长饮慢啜", "confidence": "medium" }
]
```
- story：概念起于 19 世纪碳酸水普及后的「威士忌加苏打」，确切起源已不可考；真正把它作成一门艺术的，是日本酒吧对冰、注流与气泡的极致讲究，使其成为国民喝法。
- altText：用生姜汽水就是姜味高球，更暖。
- collectionIds（∈ classic_entry/light_buzz/convstore_5，数组）：[`classic_entry`, `convstore_5`]
  - 注：运行时单值为 `convstore_5`；本研究新增 `classic_entry`（Difford's/Chivas 均称其为 classic whisky cocktail，确属经典）。属 ENHANCE，见 §11 外补充。
- barNotes（自由文本备注 ONLY）：比例可依口味在 1:2–1:3 间调整；装饰柠檬皮或橙皮皆可；关键在于冰要足、苏打要冰、沿杯壁缓注以保气泡。

## 9. 候选 Canonical JSON（待 Schema 校验）
见 `catalog-batches/candidates/whiskey-highball.candidate.json`（不在此粘贴全文）。

## 10. Schema 校验结果（self-check）
- [x] JSON.parse 通过（仅语法）
- [x] AJV draft-07 结构校验通过（drinks.schema.v1）：identity/classification/recipe/sensoryProfile/recommendationFeatures/presentation/content/provenance 八分区齐全，additionalProperties:false 无多余字段
- [x] 无重复 drink id（whiskey-highball 唯一）
- [x] ingredientId 全部指向 ingredient-catalog.v1.json：whiskey ✓、soda-water ✓（柠檬装饰仅入步骤/barNotes，未作为结构化 ingredient，避免引用不存在的 id）
- [x] sourceRef 全部指向 source-registry.v1.json（待合并键：src-diffords-highball / src-chivas-whisky-highball / src-recitail-whisky-highball）
- [x] primaryBaseSpirit(whiskey) ∈ baseSpirits([whiskey])
- [x] taxonomy enum 检查：baseSpirit=whiskey、glass=highball、desiredStates=relax、scenes=home/outdoor、collectionIds=classic_entry/convstore_5 均属 taxonomy.v1
- [x] 派生字段一致性：未写入 constraints / flavorPreferenceDerived
- [x] legacy 标签已映射到 canonical ID：moodTags[放松,微醺]→relax；scenarios[在家,户外]→home/outdoor
- [ ] Coverage Gate：本 Pilot 只校验单杯维度合法性，全局覆盖以 Batch Report 汇总

## 11. CHANGE CLASSIFICATION vs current runtime（drinks.js · whiskey-highball 条目）
> 核心原则：绝不静默改写现有产品内容，每一处差异显式分类。

| 行 | 运行时(drinks.js) | 候选 | 分类 | 一句话理由 |
|----|----|----|----|----|
| ingredients | whiskey 45ml + soda-water 120ml | whiskey 45ml + soda-water(to_top_up) | **NORMALIZE** | 苏打由精确 120ml 改为 to_top_up，契合 build+补满法（与 mojito/tom-collins 一致）；威士忌量保留 |
| amount | soda 精确 120ml | soda to_top_up「补满」 | **NORMALIZE** | 同上；高球为比例/补满型饮品，精确值不宜写死 |
| steps | 2 步（满冰倒酒/补苏打轻提） | 4 步（含沿杯壁缓注、极轻提拉、可选柠檬皮） | **ENHANCE** | 补入 Difford's/Chivas 技术细节（保气泡、柠檬装饰），核心动作不变 |
| glass | highball | highball | **PRESERVE** | 一致 |
| estimatedMinutes | 2 | 2 | **PRESERVE** | 一致 |
| difficulty | 1 | 1 | **PRESERVE** | 一致（直调零门槛） |
| requiredTools | [] | [] | **PRESERVE** | 直调无需工具；吧勺仅可选未列为必需 |
| body | 无（legacy flavor 无 body） | 2（轻盈） | **ENHANCE** | 新增结构化 body 维度，由稀释+气泡长饮结构推断，confidence=medium |
| sensoryProfile | flavor{酸弱,甜弱,苦弱,烈中,清爽强} | {alcoholIntensity3,sweetness2,sourness2,bitterness2,body2,refreshment5} | **NORMALIZE** | legacy 弱/中/强映射至 1–5（弱→2、中→3），数值一致；refreshment 设为 5（品类原型） |
| desiredStates | moodTags[放松,微醺] | [relax] | **NORMALIZE** | legacy「微醺(tipsy)」非 canonical desiredState，按 taxonomy 归并 relax，仅保留 relax |
| scenes | scenarios[在家,户外] | [home,outdoor] | **PRESERVE** | 仅换 canonical ID，语义不变 |

### §11 外补充（模板未列行）
- **collectionIds**：运行时单值 `convstore_5` → 候选 [`classic_entry`, `convstore_5`]。分类 **ENHANCE**：高球被 Difford's/Chivas 明确称为经典鸡尾酒，新增 classic_entry 策展归属（runtime 单值仅记便利店维度）。
- **lemon 装饰**：运行时无柠檬。本研究**未**将其作为结构化 ingredient（ingredient-catalog 无 `lemon`），仅在 steps/barNotes 以「可选柠檬皮」表述，并**提议新增** ingredient `lemon`（见最终报告）。

## 12. Review 结论
- 审核人：待指定  ·  日期：2026-07-13
- 决定（建议）：`review`（候选，待人工/AI 审核放行）
- 三段 confidence：recipe `high` / sensory(annotationMeta) `medium` / recommendation(annotationMeta) `medium`
- 准入核对（仅当 approved 时）：当前 reviewStatus=review，故不触发 approved 严格准入。
- 备注：核心配方双高质量来源充分；次要字段（servingTempC）缺精确来源置 null+needsReview；lemon 新 ingredient 待 catalog 扩充后可选入结构化。
