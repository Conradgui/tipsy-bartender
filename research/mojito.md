<!--
Research Card — Catalog Research Pilot 01 (Existing 8 Control Batch)
Drink: mojito · reviewStatus: review · 创建人: research-subagent · 日期: 2026-07-13
来源注册: source-registry.v1.json（key 见 §Final Report）
-->

# Research Card · mojito

> reviewStatus：`review`（候选，待人工/AI 审核放行；Schema 无 canonical 属性，禁止写 canonical=false/true）
> 创建人：research-subagent · 日期：2026-07-13 · 来源注册：source-registry.v1.json

---

## 1. Identity
- **id（canonical, kebab-case）**：`mojito`
- **name（中文）**：莫吉托
- **enName**：Mojito

## 2. Classification
- **primaryBaseSpirit**：`rum`
- **baseSpirits**：[`rum`]
- **category**：经典鸡尾酒
- **glass**：`highball`（IBA 标注 highball/collins 均可；保留迁移草稿 highball）

## 3. 客观事实（Objective Facts — 分级来源，见 source-policy §2）

| 事实项 | 值 | 来源(key) | 层级 |
|--------|-----|-----------|------|
| 起源 / 历史 | 古巴哈瓦那；1930s Sloppy Joe's 酒谱首以 Mojito 记载；海明威在 La Bodeguita del Medio 偏爱使其闻名 | [src-iba-mojito][src-wiki-mojito][src-diffords-mojito] | 核心(历史) |
| 经典配方结构 | 白朗姆 + 青柠 + 薄荷 + 糖/糖浆 + 苏打水（捣压法 highball） | [src-iba-mojito][src-diffords-mojito] | 核心 |
| ABV | 约 10%（IBA/百科一致） | [src-iba-mojito][src-wiki-mojito] | 核心 |
| 侍酒温度 | 冰镇 over ice（数值无单一权威 → null） | — | 次要 |
| 杯量 | 高杯 ~240–360ml（无单一权威 → null） | — | 次要 |

## 4. Recipe（结构化，Tier-1）
- **estimatedMinutes**：5
- **difficulty**：2（捣压 + 酸甜平衡，进阶）
- **requiredTools**：[`muddler`]
- **ingredients**：
```json
[
  { "ingredientId": "rum", "amount": { "quantityType": "exact", "value": 45, "unit": "ml" }, "optional": false },
  { "ingredientId": "lime", "amount": { "quantityType": "count", "value": 0.5, "unit": "piece" }, "optional": false },
  { "ingredientId": "mint-leaf", "amount": { "quantityType": "count", "value": 8, "unit": "leaf" }, "optional": false },
  { "ingredientId": "simple-syrup", "amount": { "quantityType": "exact", "value": 20, "unit": "ml" }, "optional": false },
  { "ingredientId": "soda-water", "amount": { "quantityType": "to_top_up", "value": null, "unit": null, "text": "补满" }, "optional": false }
]
```
- **steps**：
  1. 青柠和薄荷加糖浆轻压出香（勿捣碎，仅释出精油）。
  2. 加冰倒朗姆，补满苏打水。
  3. 轻搅，薄荷枝装饰。

## 5. Sensory Profile（结构化编辑性标注 · 1–5 数值）
- alcoholIntensity：2（约 10% ABV = 轻柔）
- sweetness：3（中）
- sourness：3（中）
- bitterness：2（弱，薄荷几乎无苦）
- body：2（长杯加苏打稀释，酒体偏轻）
- refreshment：4（气泡+薄荷，清爽度高）
- annotationMeta.methodVersion：`sensory-v1`
- annotationMeta.rationale：IBA 经典配方约 10% ABV 属轻柔（烈=弱→2）；糖浆+青柠构成中甜中酸；薄荷几乎无苦（弱→2）；长杯加苏打稀释、酒体偏轻（2）；气泡+薄荷清爽度高（4）。
- annotationMeta.confidence：`medium`（编辑性标注，基于公认配方结构共识）

## 6. Recommendation Features（结构化编辑性标注 · 仅声明，不实现排序）
- desiredStates：`[happy, lively]`
- scenes：`[party, home]`
- annotationMeta.methodVersion：`reco-v1`
- annotationMeta.rationale：低酒精、清爽气泡、薄荷凉感与社交属性，契合开心/热闹状态与聚会/居家场景；与运行时 moodTags(开心/社交)及 scenarios(聚会/在家)一致。
- annotationMeta.confidence：`medium`

## 7. 来源冲突比较（Source Conflict）

| 维度 | src-iba-mojito (official) | src-wiki-mojito / others | 结论/取舍 |
|------|----|----|-----------|
| 朗姆量 | 45 ml | 百科 40ml；thenextcocktail/baike 60ml | 取 IBA 45ml（官方且最常见） |
| 糖/糖浆 | 2 茶匙糖 或 2cl 糖浆 | 多源用糖浆 | 取 simple-syrup 20ml（≈2cl，符合） |
| 青柠 | 20ml 青柠汁 | 运行时/草稿用 0.5 个青柠捣压 | 保留「0.5 个青柠捣压」——更贴合捣压法制备，非冲突 |
| 薄荷 | 6 根枝（≈6–8 叶） | 草稿 8 片叶 | 保留 8 片叶 |
| 杯型 | highball / collins | 草稿 highball | 保留 highball |
| 杯量/温度 | 未给具体数值 | — | 无可靠单源 → null + 次要字段待补 |

> 取舍优先级：官方 IBA > 数量多 > 共识度。核心结构（白朗姆+青柠+薄荷+糖+苏打，捣压 highball）各源一致，无实质冲突。

## 8. Content
- summary：薄荷和青柠在气泡里打转，第一口就降温了。
- reasons（≤3）：
```json
[
  { "text": "薄荷的凉感让整杯酒很「呼吸」。", "annotationRationale": "薄荷叶轻压释出精油，带来标志性清凉感。", "confidence": "medium" },
  { "text": "青柠平衡了朗姆的甜，不腻。", "annotationRationale": "青柠酸度中和糖浆甜，形成酸甜均衡。", "confidence": "medium" },
  { "text": "视觉清爽，适合拍照也适合慢慢喝。", "annotationRationale": "长杯气泡+绿意呈现，适饮节奏舒缓。", "confidence": "medium" }
]
```
- story：诞生于古巴哈瓦那，是当地国民级 highball；1930 年代 Sloppy Joe's 酒吧酒谱首次以 Mojito 之名记载，海明威在 La Bodeguita del Medio 的偏爱让它声名远播。
- altText：不要酒精？去掉朗姆，就是一杯 Virgin Mojito。
- collectionIds：`[light_buzz]`
- barNotes：糖量/糖浆可按口味微调；部分酒吧加 1 滴安高天娜苦精提味，但非经典原版（La Bodeguita del Medio 风格）。

## 9. 候选 Canonical JSON
见 `catalog-batches/candidates/mojito.candidate.json`（不在此粘贴全文）。

## 10. Schema 校验自检
- [x] JSON.parse 通过（已生成合法 JSON）
- [x] AJV draft-07 结构校验：8 必需分区齐全；additionalProperties:false 下无多余字段
- [x] 无重复 drink id（单文件候选）
- [x] ingredientId 全部指向 ingredient-catalog.v1.json：rum / lime / mint-leaf / simple-syrup / soda-water ✓
- [x] sourceRef 全部指向待注册 source-registry：src-iba-mojito / src-diffords-mojito / src-wiki-mojito（将由中央注册）
- [x] primaryBaseSpirit `rum` ∈ baseSpirits [`rum`]
- [x] taxonomy enum 检查：baseSpirit=rum、glass=highball、desiredStates/scenes、collectionIds 均属 taxonomy.v1
- [x] 派生字段一致性：未写入 constraints / flavorPreferenceDerived
- [x] Amount 合法：exact(45ml/20ml) / count(0.5 piece/8 leaf) / to_top_up(text 补满)
- [x] reviewStatus=`review`（非 approved，符合 Pilot 约束）
- [x] reason 数量=3（≤3），collectionIds minItems=1，quickFacts=3（≤3）

## 11. CHANGE CLASSIFICATION vs 当前运行时 (miniprogram/utils/drinks.js · mojito)

| 维度 | 分类 | 理由 |
|------|------|------|
| ingredients | PRESERVE | 同 5 项（白朗姆→rum、青柠、薄荷叶、糖浆、苏打水），canonical ID 映射一致 |
| amount | CORRECT | 朗姆 50ml→45ml 对齐 IBA 官方；青柠 0.5 个/薄荷 8 片/糖浆 20ml/苏打补满 均保留 |
| steps | PRESERVE | 三步捣压结构与原运行时一致，仅措辞微修（强调勿捣碎） |
| glass | PRESERVE | 均为 highball |
| estimatedMinutes | ENHANCE | 运行时无该字段，依配方复杂度结构化补 5 分钟 |
| difficulty | ENHANCE | 运行时无该字段，依捣压+平衡定为 2 |
| requiredTools | ENHANCE | 运行时无该字段，依 IBA 捣压法补 [muddler] |
| body | ENHANCE | 运行时风味无酒体维度；编辑性判为 2（长杯稀释、酒体偏轻），confidence=medium |
| sensoryProfile | NORMALIZE | 中文风味(弱/中/强) 按 taxonomy 映射为 1–5 数值(2/3/3/2/4)，并补 annotationMeta(rationale/confidence) |
| desiredStates | PRESERVE | 开心/社交 → happy/lively，集合不变 |
| scenes | PRESERVE | 聚会/在家 → party/home，集合不变 |

> 所有差异均已显式分类，未静默改写运行时内容。无任何字段被改写为 approved；reviewStatus 保持 review。
