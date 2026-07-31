<!--
Research Card — Catalog Research Pilot 01 · Cosmopolitan
红线：研究中间产物，禁止直接写入运行时代码；仅在 reviewStatus=approved 且通过 drinks.schema.v1 校验后，才由 catalog.v1.json 导入。
reviewStatus 本 Pilot 强制 = "review"（绝不为 approved）。未知字段 = null / needsReview。
-->

# Research Card · cosmopolitan

> reviewStatus：`review`（Pilot 强制；绝不为 approved）  ·  创建人：research-subagent  ·  日期：2026-07-13  ·  来源注册：source-registry.v1.json（待合并）

---

## 1. Identity
- **id（canonical, kebab-case）**：`cosmopolitan`
- **name（中文）**：大都会
- **enName**：Cosmopolitan

## 2. Classification
- **primaryBaseSpirit**：`vodka`
- **baseSpirits**：[`vodka`]
- **category**：经典鸡尾酒（IBA 归类为 "Contemporary Classics / 当代经典"；沿用现有中文标签）
- **glass**：`coupe`（IBA 称 "large cocktail glass / martini glass"，schema 仅有 coupe 适配「直饮优雅杯」）

## 3. 客观事实（Objective Facts — 分级来源，见 source-policy §2）
> 核心（配方/制作方法）≥2 源含 ≥1 高质量官方（IBA）；次要字段 1 高质量一手可接受，无则 null + needsReview。

| 事实项 | 值 | 来源(key) | 层级 |
|--------|-----|-----------|------|
| 起源 / 历史 | 1970s–80s 有多地前身（Ohio / Provincetown / Minneapolis / San Francisco）；1990s 由 Dale DeGroff 在纽约推广出「标准配方」，因《欲望都市》成为都市符号；IBA 列为 Contemporary Classics | [S1][S2] | 核心 |
| 经典配方结构 | 柑橘伏特加 + 君度(Cointreau) + 新鲜青柠汁(lime) + 蔓越莓汁，摇和滤入直饮杯 | [S1][S2] | 核心 |
| ABV | 约 20–24%（45ml 伏特加 40% + 15ml 君度 40%，总量 ~105ml，无气泡稀释） | [S1][S2] | 核心 |
| 侍酒温度 | 直饮(straight up)、冰镇杯；精确温度无来源明确给出 | — | 次要（null + needsReview） |
| 杯量 | 直饮杯容量约 150ml；成品约 105ml，无来源给精确值 | — | 次要（null + needsReview） |

## 4. Recipe（结构化，Tier-1）
- **estimatedMinutes**：4（驱动 quick_5min<=5）
- **difficulty**：2（1=新手 / 2=进阶 / 3=高阶；摇和+过滤+装饰，需基本手法）
- **requiredTools**：[`shaker`, `strainer`]（IBA 仅说 strain；现代做法常 fine strain，见 barNotes）
- **ingredients（结构化，禁止伪造精确值）**：
```json
[
  { "ingredientId": "vodka",          "amount": { "quantityType": "exact", "value": 45, "unit": "ml" }, "optional": false },
  { "ingredientId": "cranberry-juice", "amount": { "quantityType": "exact", "value": 30, "unit": "ml" }, "optional": false },
  { "ingredientId": "lime-juice",      "amount": { "quantityType": "exact", "value": 15, "unit": "ml" }, "optional": false },
  { "ingredientId": "cointreau",       "amount": { "quantityType": "exact", "value": 15, "unit": "ml" }, "optional": false }
]
```
> 注：`lime-juice` 为本次**新提议** ingredientId（ingredient-catalog 现有 `lime`=青柠整果，无青柠汁）。建议新增 `lime-juice`（name "青柠汁", category "citrus"）。经典配方用青柠汁(lime)，非柠檬汁(lemon)，故替代迁移草稿中的 `lemon-juice`。
- **steps**：
  1. 雪克杯加冰，倒入全部材料。
  2. 摇和 10 秒至杯壁结霜。
  3. 滤入冰镇马天尼杯（coupe）。
  4. 橙皮卷一下，挤出精油后装饰（或以青柠片装饰）。

## 5. Sensory Profile（结构化编辑性标注 · 1–5 数值）
- alcoholIntensity：3（≈23% ABV，直饮无稀释，适中偏上）
- sweetness：3（蔓越莓汁常用加糖版 + 君度甜，适中偏甜）
- sourness：3（15ml 青柠汁，适中酸）
- bitterness：2（橙皮/君度微苦，低苦）
- body：3（果汁+摇和带来轻盈中等酒体；由结构推断，非来源直给）
- refreshment：3（冷、果香、柑橘，但无气泡，清爽中等）
- annotationMeta.methodVersion：`sensory-v1`
- annotationMeta.rationale：配方结构推导——伏特加+君度决定酒精强度适中(3)；蔓越莓甜+君度甜→甜(3)；青柠汁→酸(3)；橙皮微苦→苦(2)；果汁摇和→中等酒体(3)；冷藏果饮无气泡→清爽(3)。各维度有双源佐证；body 为编辑推断。
- annotationMeta.confidence：`medium`（核心维度有据，body 为推断，故整体 medium 而非 high）

## 6. Recommendation Features（结构化编辑性标注 · 仅声明，不实现排序）
- desiredStates（∈ relax/happy/lively/quiet）：[`lively`, `happy`]
- scenes（∈ home/party/outdoor/after_meal · Soft）：[`party`, `home`]
- annotationMeta.methodVersion：`reco-v1`
- annotationMeta.rationale：Cosmopolitan 是社交/派对符号（《欲望都市》意象），颜色与甜味适合开心、热闹场合；家庭调酒也常见，故含 home。
- annotationMeta.confidence：`medium`（编辑性判断，双源支持其「派对/社交」定位）

## 7. 来源冲突比较（Source Conflict）
| 维度 | S1 (IBA 官方) | S2 (Difford's / DeGroff) | 结论/取舍 |
|------|----|----|-----------|
| 基酒 | 40ml Vodka Citron（柑橘伏特加） | 45ml Ketel One Citroen（柑橘伏特加）；亦接受普通伏特加 | 共识：柑橘伏特加最佳。候选用 `vodka`（catalog 无 citrus-vodka，规范化；建议新增 citrus-vodka）。量取 45ml（家庭友好）。 |
| 橙酒 | 15ml Cointreau | 15ml Triple Sec（DeGroff）/ 22.5ml（Difford 标准版） | 取 15ml Cointreau（IBA 一致）。修正迁移草稿 10ml→15ml。 |
| 青柠汁 | 15ml Fresh Lime Juice | 7.5ml（DeGroff ¼oz）/ 15ml（Difford 标准版） | 取 15ml lime juice。改用 `lime-juice` 替代迁移草稿的 `lemon-juice`。 |
| 蔓越莓汁 | 30ml Cranberry Juice | 30ml Cranberry Juice | 一致，30ml。 |
| 杯型/装饰 | large cocktail glass；柠檬 twist | coupe；flamed orange peel | 杯型映射 coupe；装饰取橙皮卷（与迁移草稿一致）。 |

## 8. Content
- summary：粉色的酒，酸得很克制，尾韵一点点橙香。
- reasons（≤3，带 rationale/confidence）：
```json
[
  { "text": "蔓越莓和青柠让酸感干净不冲。", "annotationRationale": "cranberry+lime 结构推导", "confidence": "medium" },
  { "text": "君度带来橙皮香，层次比想象丰富。", "annotationRationale": "Cointreau 橙皮风味", "confidence": "medium" },
  { "text": "马天尼杯一端的优雅，适合认真喝一杯。", "annotationRationale": "coupe 直饮呈现", "confidence": "medium" }
]
```
- story：1970 年代起有多地前身，1990 年代由调酒师 Dale DeGroff 在纽约推广出公认标准配方，并因《欲望都市》成为都市鸡尾酒的符号；现为 IBA「当代经典」之一。
- altText：想更酸？把蔓越莓汁减半，青柠汁加倍。
- collectionIds（∈ classic_entry/light_buzz/convstore_5，数组）：[`light_buzz`]
- barNotes（自由文本备注 ONLY）：经典配方用柑橘风味伏特加（citrus vodka），可用普通伏特加替代；现代做法常 fine strain 使口感更顺。注意：本配方以青柠汁（lime-juice）为准，区别于常见误用的柠檬汁（lemon）。建议后续在 ingredient-catalog 新增 `citrus-vodka`（柑橘伏特加, spirit）以更精确表达经典基酒。

## 9. 候选 Canonical JSON（待 Schema 校验）
见 `catalog-batches/candidates/cosmopolitan.candidate.json`（不在此粘贴全文）。

## 10. Schema 校验自测
- [x] JSON.parse 通过（仅语法）——候选文件单独校验
- [x] 8 个 required partition 齐全：identity / classification / recipe / sensoryProfile / recommendationFeatures / presentation / content / provenance
- [x] additionalProperties:false ——未引入 schema 外字段
- [x] ingredientId 引用：`vodka` `cranberry-juice` `lime-juice`(新提议) `cointreau` 均存在于/拟加入 ingredient-catalog
- [ ] sourceRef：`src-iba-cosmopolitan` `src-diffords-cosmopolitan` 待合并入 source-registry.v1.json（Pilot 由中央注册）
- [x] primaryBaseSpirit `vodka` ∈ baseSpirits [`vodka`]
- [x] taxonomy enum：glass=`coupe` / desiredStates∈{lively,happy} / scenes∈{party,home} / collectionIds∈{light_buzz} 均合法
- [x] 无 'none' 枚举：requiredTools 用 [`shaker`,`strainer`]，非遗留 none
- [x] provenance.reviewStatus = `review`（非 approved）
- [x] 派生字段未持久化：无 constraints / flavorPreferenceDerived
- [ ] AJV 正式运行级校验由 C.1A validator 执行（本子代理做结构自测）

## 11. CHANGE CLASSIFICATION vs current runtime（miniprogram/utils/drinks.js · cosmopolitan）
> 当前运行时 recipe：柑橘伏特加 45 / 蔓越莓汁 30 / 青柠汁 15 / 君度 10；装饰橙皮；玻璃=马天尼杯；moodTags[社交,开心]；scenarios[聚会,在家]；flavor{酸中,甜中,苦弱,烈中,清爽中}。

| 字段 | 分类 | 理由（一句话） |
|------|------|----------------|
| ingredients | NORMALIZE + PRESERVE | 青柠汁→lime-juice（一致，仅 canonical id 化）；蔓越莓汁/君度→一致；柑橘伏特加因 catalog 无 citrus-vodka 规范化为 `vodka`（提议新增 citrus-vodka） |
| amount | CORRECT | 君度 10ml→15ml 对齐 IBA；其余（45/30/15）与运行时一致 |
| steps | PRESERVE | 摇和→滤入马天尼杯→橙皮装饰，与运行时一致 |
| glass | PRESERVE | 运行时「马天尼杯」映射 schema `coupe`（直饮优雅杯） |
| estimatedMinutes | PRESERVE | 运行时 quickFacts 即「4 分钟」，一致 |
| difficulty | ENHANCE | 运行时无结构化 difficulty；候选新增 =2 |
| requiredTools | ENHANCE | 运行时无结构化工具；候选新增 [shaker, strainer] |
| body | ENHANCE | 运行时无 body；候选由结构推断填 =3（medium） |
| sensoryProfile | PRESERVE（数值）/ ENHANCE（元数据） | 数值与运行时 3 级映射一致（烈中/甜中/酸中/苦弱/清爽中 → 3/3/3/2/3）；annotationMeta 由 needsReview 升级为 medium+rationale |
| desiredStates | PRESERVE | 运行时 moodTags[社交,开心] → [lively, happy]，一致 |
| scenes | PRESERVE | 运行时 scenarios[聚会,在家] → [party, home]，一致 |

> 附加：provenance.recipeConfidence 由运行时隐含缺失 → 候选 `medium`（双源佐证，量有可调和差异）；reviewStatus 由未声明 → 候选 `review`（Pilot 强制）。
