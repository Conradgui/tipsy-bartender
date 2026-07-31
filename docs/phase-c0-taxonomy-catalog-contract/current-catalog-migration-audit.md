# Current Catalog Migration Audit — 8 Drinks → Canonical Contract (Phase C.0-R2 Final Consistency Patch)

> 目的：逐杯核对当前 `drinks.ts` 8 杯，相对 **R2 修订后** `taxonomy.v1.proposed.json` + `drinks.schema.proposed.json`（模块化 Canonical Contract）的差距。
> 关键立场（C.0-R §6 / C.0-R2）：Canonical 是目标契约；当前运行时字段由 **Runtime Adapter** 从 Canonical 生成，不让 Canonical 迁就当前页面。迁移 = 把 8 杯抽成 Canonical Drink section（draft 状态）+ 写 Adapter 还原当前 UI 行为。
> 结论摘要：8 杯 Canonical **Tier-1 结构缺口集中在 recipe 结构化字段**（estimatedMinutes/difficulty/requiredTools/结构化 ingredients）与 **sensoryProfile 数值化** 与 **三段 confidence（唯一事实源：recipeConfidence∈provenance，sensory/recommendation∈各自 annotationMeta）**；desiredState/scene/flavor 经 legacy 映射可无损迁移（除 heal→relax、微醺丢弃）。body 迁移置 null+needsReview（不进 Soft Match，P-1）；difficulty 初值仅作 Research Card 候选（P-2）。

## 1. 逐杯 · Canonical 映射与缺口

图例：✅=可直接映射 · ⚙️=需结构化补齐 · ⚠️=需人工判定

| # | id | baseSpirits (canonical) | desiredStates (legacy→canonical) | alcoholIntensity 弱中强→1-5 | recipe 结构化缺口 | 备注 |
|---|----|------------------------|----------------------------------|------------------------------|--------------------|------|
| 1 | whiskey-sour | [whiskey] ✅ | 放松→relax, 独处→quiet ✅ | 中→3 (适中) | ⚙️ estimatedMinutes(5)/difficulty(1?)/requiredTools([shaker,strainer])/ingredients 结构化 | 蛋清『1个』→count；苦精『2滴』→dash |
| 2 | gin-tonic | [gin] ✅ | 社交→lively, 开心→happy ✅ | 中→3 | ⚙️ minutes(3)/difficulty(1)/requiredTools([])/ingredients | 汤力水『150ml』exact；青柠『1角』count/wedge |
| 3 | mojito | [rum] ✅ | 开心→happy, 社交→lively ✅ | 弱→2 (轻柔) | ⚙️ minutes(5)/difficulty(2)/tools([muddler])/ingredients | 苏打水『补满』→to_top_up；薄荷『8片』count/leaf |
| 4 | cosmopolitan | [vodka] ✅ | 社交→lively, 开心→happy ✅ | 中→3 | ⚙️ minutes(4)/difficulty(2)/tools([shaker,strainer])/ingredients | 柑橘伏特加→ingredientId 需入 ingredient-catalog |
| 5 | old-fashioned | [whiskey] ✅ | 独处→quiet, 放松→relax ✅ | 强→4 (浓烈) | ⚙️ minutes(4)/difficulty(2)/tools([bar_spoon])/ingredients | 糖块『1块』count/cube；水『1茶匙』tsp |
| 6 | tom-collins | [gin] ✅ | 开心→happy, 社交→lively ✅ | 弱→2 | ⚙️ minutes(4)/difficulty(1)/tools([shaker,strainer])/ingredients | 苏打水『补满』to_top_up |
| 7 | whiskey-highball | [whiskey] ✅ | 放松→relax, **微醺→(丢弃)** ⚠️ | 中→3 | ⚙️ minutes(2)/difficulty(1)/requiredTools([])/ingredients | **微醺不进 desiredState**；仍由 relax 覆盖，不丢可见性 |
| 8 | sake-sour | [sake] ✅ **(修复孤儿)** | **治愈→relax** ⚠️, 独处→quiet | 弱→2 | ⚙️ minutes(3)/difficulty(1)/tools([shaker,strainer])/ingredients | 基酒 sake 激活；治愈并入 relax |

> 表内 minutes/difficulty/tools 数值为**迁移建议初值（P-2）**：仅作 Research Card 候选值，**不得未经 Review 直接作为 approved Canonical 数据**；draft/review 阶段 difficulty 可 null，approved 必须为 1/2/3 且 beginner Hard Constraint 仅在已审核 difficulty 上生效。

## 2. 维度级差距汇总

### A. baseSpirit（Hard）
- **孤儿修复**：`sake-sour` → `classification.baseSpirits=[sake]`，taxonomy `sake` status=active。Adapter 生成的当前单值 `baseSpirit='清酒'`，`BASE_SPIRITS` UI 列表须含「清酒」。
- **tequila**：0 覆盖 → taxonomy status=`inactive_hidden`，**不在 Filter UI 呈现可点击项**；保留 Registry 待未来激活。

### B. desiredState（Soft）— legacy 映射
- 放松→relax、开心→happy、社交→lively、独处→quiet：无损。
- **治愈→relax**（heal 不再公开）；**微醺丢弃**（tipsy 不属 desiredState；whiskey-highball 仍由 relax 覆盖，覆盖不减）。
- **历史事件不迁移**；behaviorStore 旧标签由 Adapter 容忍读取。

### C. alcoholIntensity（Soft）— 数值化 + 文案
- flavor.烈 弱/中/强 → sensoryProfile.alcoholIntensity 2/3/4 → UI 轻柔/适中/浓烈。
- **禁止**酒感『平衡』文案；medium 用「适中」。

### D. flavorPreference（Soft）— 数值派生
- flavor.酸/甜 弱中强 → sourness/sweetness 2/3/4；Adapter 派生 偏酸/酸甜均衡/偏甜（规则见 taxonomy）。文案用「酸甜均衡」。

### E. scene（Soft，C.0-R 降级）
- scenarios 直接映射 home/party/outdoor/after_meal；**不再作 Hard 排除**，改 Soft Match Tier 降级。

### F. productionConstraints（Hard，multi_AND）— 结构化化
- `quick_5min`：estimatedMinutes<=5；8 杯全命中 → `inactive_redundant`（不擅改 <=3）。
- `beginner`：改由 `recipe.difficulty==1` 判定，不再读 quickFacts『新手友好』。当前仅 whiskey-sour 显式标注 → 迁移需为每杯定 difficulty（⚠️ Review）。
- `convenience`：目标由 `ingredientAvailability`（recipe.ingredients × ingredient-catalog）计算；**P-3**：MVP 过渡 Runtime Adapter 可暂用 `collection==convstore_5` 作 `legacy_collection_proxy` 判定，但须标记 `source=legacy_collection_proxy`、不写成 Canonical ingredientAvailability 事实、不作为最终 Schema 数据，待 ingredient-catalog 完整后删除该 fallback。
- `no_tools`：无结构化 requiredTools → `suspended_unsupported`，暂不显示；补齐 requiredTools 后重算。

### G. sensoryProfile — 新增 body 维度（P-1）
- 原 flavor 五维（酸/甜/苦/烈/清爽）→ sourness/sweetness/bitterness/alcoholIntensity/refreshment；**新增 body**（酒体）当前无源 → **P-1：迁移阶段 `body = null`、`sensoryProfile.annotationMeta.confidence = needsReview`，且不参与任何 Soft Match**，直至扩展批次补齐。approved 状态 body 必须为 1–5。

### H. recipe.ingredients — 结构化 + ingredient-catalog
- 现自由文本（『45 ml』『补满』『1角』『2滴』『1个』『半个』『8片』『1块』『1茶匙』）→ 结构化 amount：
  - 精确量→exact(value+unit ml)；补满→to_top_up(text)；角/块/个/片→count(unit wedge/cube/piece/leaf)；滴→dash(unit drop)；茶匙→exact(unit tsp)；适量/半个→count 或 text fallback。
- 需建 `ingredient-catalog.v1.json`（如 lime-juice / soda-water / whiskey / gin / white-rum / mint-leaf / simple-syrup / cranberry-juice / cointreau / sake …）。

### I. provenance — 三段 confidence（唯一事实源，C.0-R2 §3）
- 现无。迁移建议：recipe 标 `provenance.recipeConfidence`（多为 `medium`）；sensory/recommendation 标各自 `annotationMeta.confidence`（多为 `medium`，body 因无源标 `needsReview`）。缺失次要字段置 null + 相应 confidence=`needsReview`；扩展批次补来源升级。禁止在 provenance 内重复保存 sensory/recommendation confidence。

### J. content
- summary/story/altText 直迁；reasons 由字符串数组 → `Reason` 对象（text + 可选 rationale/confidence）；**collection（单值中文）→ `collectionIds[]`（canonical ID 数组，classic_entry/light_buzz/convstore_5）；现有 8 杯单一值，未来可多值**；quickFacts 归入 `presentation`（Presentation Content，Adapter 生成，不作事实源）。

## 3. 迁移动作清单（供 Phase C.1A 执行，本轮不实施）

1. 建 `catalog.v1.json`（envelope: schemaVersion/catalogVersion/drinks[8]）+ `ingredient-catalog.v1.json` + `source-registry.v1.json`。
2. 8 杯抽成 Canonical Drink section（结构化 recipe / 数值 sensory / canonical 特征 / 三段 confidence）。
3. 写 **Runtime Adapter**：Canonical → 当前 `Drink`（moodTags/quickFacts/flavor 词/scenarios/单值 baseSpirit(由 primaryBaseSpirit 显示)/自由文本 amount/glass→Mini Drink Visual）——保持 UI 行为尽量不变；`presentation.liquid` 缺失时须定义确定性 fallback 渲染。
4. 处理 heal→relax、微醺丢弃、社交→lively、独处→quiet；MOODS 映射 canonical。
5. `BASE_SPIRITS` 加「清酒」、隐藏「龙舌兰」（inactive_hidden）。
6. 全库过 `catalog.v1 / drinks.schema.v1` 校验后，运行时改读 catalog + Adapter（Decision B）。

> **P-5 扩展里程碑**：C.1A 完成 8 杯 draft 迁移 + Adapter 后，进入 Catalog Research Pilot（见 source-policy §7）。**首里程碑 = 30 杯**；达 30 后必须做 Coverage Audit，再决定是否扩至 40 或 50；不得仅因数量达 30 自动通过。Pilot 首批 5–8 杯，通过后每批 8–12 杯。

## 4. Storage / Event 兼容（零迁移）
- `recommendationContext` / `filterState` = session 单例（无 wx storage）→ 改标签/结构无需 Storage 迁移。
- `behaviorStore` 事件**只读、容忍 legacy 标签**（社交/独处/治愈/微醺 历史值）；不重写历史。
- `favorites` key 不变（收藏单一事实源）。
