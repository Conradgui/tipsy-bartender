<!--
Research Card Template — Phase C.0-R2 Final Consistency Patch / Decision C
用途：AI 检索(search)后生成的结构化研究卡，是「客观事实 → 候选 Canonical JSON → Schema 校验 → 人工/AI Review → Canonical 数据集 → Adapter → 运行时」链条的第一手产物。
红线：研究中间产物，禁止直接写入运行时代码；仅在 reviewStatus=approved 且通过 catalog/drinks schema 校验后，才由 catalog.v1.json 导入。
内容三分区：客观事实(带分级来源) / 结构化编辑性标注(带 method+rationale+confidence) / 自由备注(barNotes)。
一律使用 canonical ID，不用中文 UI Label 作为数据枚举。
R2：confidence 唯一事实源 = provenance.recipeConfidence + 各自 annotationMeta.confidence（删 provenance 内 sensory/recommendation 重复）；移除 constraints/flavorPreferenceDerived 持久字段；requiredTools 仅 [] 表无需工具；classification 含 primaryBaseSpirit(∈baseSpirits)；content.collection → collectionIds[]；body/difficulty 在 draft 可 null。
所有新候选初始必须：reviewStatus=draft（Schema 无 canonical 属性，禁止写 canonical=false/true；approved 即代表可进 catalog）、未知字段=null/needsReview。
-->

# Research Card · {{drink_id}}

> reviewStatus：`draft` ← **新候选默认** | `review` | `approved`（approved = 可进 catalog.v1.json；Schema 无 canonical 属性）
> 创建人：{{author}}  ·  日期：{{YYYY-MM-DD}}  ·  来源注册：source-registry.v1.json

---

## 1. Identity
- **id（canonical, kebab-case）**：`{{drink_id}}`
- **name（中文）**：{{name}}
- **enName**：{{enName}}

## 2. Classification
- **primaryBaseSpirit（∈ gin/whiskey/rum/vodka/tequila/sake，须 ∈ baseSpirits）**：`{{primary}}`
- **baseSpirits（canonical ID 数组，∈ gin/whiskey/rum/vodka/tequila/sake）**：[{{...}}]
- **category**：{{category}}
- **glass（∈ highball/rocks/coupe/collins · Runtime-ready Tier-1）**：{{glass}}

## 3. 客观事实（Objective Facts — 分级来源，见 source-policy §2）
> 核心（配方/制作方法）≥2 源含 ≥1 高质量；次要字段 1 高质量一手可接受，无则 null + needsReview。禁止为次要字段凑低质量双源。

| 事实项 | 值 | 来源(key) | 层级 |
|--------|-----|-----------|------|
| 起源 / 历史 | {{fact}} | [S1][S2] | 核心/次要 |
| 经典配方结构 | {{fact}} | [S1][S2] | 核心 |
| ABV | {{abv}}% | [S1] | 核心 |
| 侍酒温度 | {{servingTempC or null}} | [S1] | 次要 |
| 杯量 | {{glassVolumeMl or null}} | [S1] | 次要 |

## 4. Recipe（结构化，Tier-1）
- **estimatedMinutes**：{{int}}（驱动 quick_5min<=5）
- **difficulty（1/2/3；draft 可 null，初值仅作候选，approved 必须 1/2/3）**：{{int or null}}
- **requiredTools（∈ shaker/strainer/muddler/bar_spoon/jigger/hawthorne/fine_strainer；空数组 [] = 无需工具，禁止 'none'）**：[{{...}}]
- **ingredients（结构化，禁止伪造精确值）**：
```json
[
  { "ingredientId": "{{id}}", "amount": { "quantityType": "exact", "value": 20, "unit": "ml" }, "optional": false },
  { "ingredientId": "soda-water", "amount": { "quantityType": "to_top_up", "value": null, "unit": null, "text": "补满" }, "optional": false }
]
```
- **steps**：[{{...}}]

## 5. Sensory Profile（结构化编辑性标注 · 1–5 数值）
> UI 词由 Adapter 生成：alcoholIntensity 1-2→轻柔/3→适中/4-5→浓烈；酸甜派生 偏酸/酸甜均衡/偏甜。当前 3 级迁移映射 弱→2/中→3/强→4。
> confidence 唯一事实源 = annotationMeta.confidence（=sensoryConfidence）。
- alcoholIntensity：{{1-5}}
- sweetness：{{1-5}}
- sourness：{{1-5}}
- bitterness：{{1-5}}
- body：{{1-5 or null/needsReview}}（原 flavor 无对应；draft 可 null，不参与 Soft Match；approved 须 1-5）
- refreshment：{{1-5}}
- annotationMeta.methodVersion：`sensory-v1`
- annotationMeta.rationale：{{依据}}
- annotationMeta.confidence：`high|medium|low|needsReview`

## 6. Recommendation Features（结构化编辑性标注 · 仅声明，不实现排序）
> confidence 唯一事实源 = annotationMeta.confidence（=recommendationConfidence）。
> **不持久化 constraints / flavorPreferenceDerived**：它们分别由 recipe+ingredient-catalog 与 sensoryProfile 动态派生（Validator 校验、Adapter 输出，但非第二事实源）。
- desiredStates（∈ relax/happy/lively/quiet）：[{{...}}]
- scenes（∈ home/party/outdoor/after_meal · Soft）：[{{...}}]
- annotationMeta.methodVersion：`reco-v1`
- annotationMeta.rationale：{{为何打这些状态/场景}}
- annotationMeta.confidence：`high|medium|low|needsReview`

## 7. 来源冲突比较（Source Conflict）
| 维度 | S1 | S2 | 结论/取舍 |
|------|----|----|-----------|
| {{dim}} | {{s1}} | {{s2}} | {{resolution}} |

## 8. Content
- summary：{{}}
- reasons（≤3，可带 rationale/confidence）：
```json
[ { "text": "{{}}", "annotationRationale": "{{}}", "confidence": "medium" } ]
```
- story：{{}}  ·  altText：{{}}  ·  collectionIds（∈ classic_entry/light_buzz/convstore_5，数组）：[{{}}]
- barNotes（自由文本备注 ONLY）：{{可选}}

## 9. 候选 Canonical JSON（待 Schema 校验）
```json
{
  "identity": { "id": "{{drink_id}}", "name": "{{}}", "enName": "{{}}" },
  "classification": { "primaryBaseSpirit": "{{}}", "baseSpirits": [{{}}], "category": "{{}}", "glass": "{{}}" },
  "recipe": {
    "ingredients": [{{}}],
    "steps": [{{}}],
    "estimatedMinutes": {{int}},
    "difficulty": {{1|2|3|null}},
    "requiredTools": [{{}}]
  },
  "sensoryProfile": {
    "alcoholIntensity": {{}}, "sweetness": {{}}, "sourness": {{}},
    "bitterness": {{}}, "body": {{1-5|null}}, "refreshment": {{}},
    "annotationMeta": { "methodVersion": "sensory-v1", "rationale": "{{}}", "confidence": "{{}}" }
  },
  "recommendationFeatures": {
    "desiredStates": [{{}}], "scenes": [{{}}],
    "annotationMeta": { "methodVersion": "reco-v1", "rationale": "{{}}", "confidence": "{{}}" }
  },
  "presentation": { "liquid": "{{}}", "colorHex": null, "quickFacts": [{{生成项}}], "servingTempC": null, "glassVolumeMl": null },
  "content": { "summary": "{{}}", "reasons": [{{}}], "story": "{{}}", "altText": "{{}}", "collectionIds": ["{{}}"], "barNotes": null },
  "provenance": {
    "recipeConfidence": "{{}}",
    "sources": [{{keys}}],
    "reviewStatus": "draft"
  }
}
```

## 10. Schema 校验结果
- [ ] JSON.parse 通过（仅语法）
- [ ] AJV draft-07 结构校验通过（drinks.schema.v1）
- [ ] 无重复 drink id
- [ ] ingredientId 全部指向 ingredient-catalog.v1.json
- [ ] sourceRef 全部指向 source-registry.v1.json
- [ ] primaryBaseSpirit ∈ baseSpirits
- [ ] taxonomy enum 检查（所有 canonical ID 属于 taxonomy.v1）
- [ ] 派生字段一致性（constraints/flavorPreferenceDerived 未作为持久字段写入）
- [ ] legacy 标签已映射到 canonical ID（taxonomy.v1）
- [ ] Coverage Gate 按维度满足（baseSpirit>=1；soft 按比例；production 按结构化）

## 11. Review 结论
- 审核人：{{reviewer}}  ·  日期：{{YYYY-MM-DD}}
- 决定：`approved`（进 catalog.v1.json） | `rejected` | `needs-revision`
- 三段 confidence 达标核对：recipe {{}} / sensory(annotationMeta) {{}} / recommendation(annotationMeta) {{}}
- approved 准入核对：Tier-1 非空 · body 1-5 · difficulty 1-3 · requiredTools 结构化 · sources 非空 · recipeConfidence≠needsReview
- 备注：{{}}
