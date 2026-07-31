# Expansion Batch 03 Review Report — 30 → 50 杯

**日期**: 2026-07-21
**目标**: 应 Conrad 决策「扩充至 50 中,调法/信息来源须权威、叫法普遍、不出现较大出入」。
**状态**: ✅ 已落库、校验通过、独立审阅通过、可封板。

## 1. 流程与产物
- 先跑 **Coverage Audit**(全维度缺口分析),确认扩杯方向优先补 rum/tequila/brandy/sake。
- 起草 20 杯权威候选 → Conrad 复核指出「高球已有」→ 把 #20 清酒高球(Sake Highball)换成 **皮斯科酸酒 Pisco Sour**(皮斯科属白兰地系、非高球、IBA 权威、名称零撞车)。
- `scripts/batch-03-merge.js` 幂等合并:新增 20 杯 + 10 配料(总数 54)+ 38 来源(总数 107),`catalogVersion` 升 `2026-07-21`。
- `validate-catalog.js` → **OK (50 drinks, 13 项全过)**。
- `sync:catalog` → 生成 `miniprogram/data/catalog.js`(50 杯,.js 模块规避 require .json 坑)。
- CRI 测试硬编码计数同步更新(30→50、collection 10/12/8→18/20/12),复跑 **27/27 绿**;behavior **16/16 绿**。

## 2. 覆盖结果(50 杯)
**基酒分布**(primary): whiskey 9 / gin 9 / rum 10 / vodka 9 / tequila 6 / brandy 6 / sake 1。
- 注:sake=1 是因 Batch 02 将「清酒马天尼」定为 gin-led 变体(primary=gin, baseSpirits 含 sake),**非本批次回归**;sake 实际在 baseSpirits 维度计为 2 杯(清酒酸酒+清酒马天尼)。
**精选集**(collectionIds): classic_must 18 / light_fresh 20 / flavor_explore 12。
**杯型**: highball / rocks / coupe / collins 均有覆盖。
**时长**: 多数 ≤5 分钟;Sazerac(6)/Zombie(8)/Brandy Crusta(7) 等 >5 分钟,恢复 quick_5min 区分度。

## 3. 新增 20 杯清单
| # | 中文 | EN | 基酒 | 家族 | 杯型 | 来源层级 |
|---|---|---|---|---|---|---|
|1|金酒莱姆|Gimlet|gin|酸酒|coupe|IBA+Difford's|
|2|最后之言|Last Word|gin|现代经典|coupe|Difford's+Punch|
|3|金马天尼|Gin Martini|gin|马天尼|coupe|IBA+Difford's|
|4|萨泽拉克|Sazerac|whiskey|搅拌|rocks|IBA+Difford's|
|5|罗伯·罗伊|Rob Roy|whiskey|搅拌|coupe|IBA+Difford's|
|6|爱尔兰咖啡|Irish Coffee|whiskey|热饮|highball|IBA+Difford's|
|7|丛林鸟|Jungle Bird|rum|Tiki|rocks|Difford's+Punch|
|8|僵尸|Zombie|rum|Tiki|collins|Difford's+Punch|
|9|飓风|Hurricane|rum|Tiki|collins|Difford's|
|10|止痛药|Painkiller|rum|Tiki|highball|Difford's+Punch|
|11|海明威代基里|Hemingway Daiquiri|rum|酸酒|coupe|IBA+Difford's|
|12|白俄|White Russian|vodka|奶油|rocks|IBA+Difford's|
|13|黑俄|Black Russian|vodka|奶油|rocks|IBA+Difford's|
|14|海微风|Sea Breeze|vodka|长饮|highball|Difford's+Punch|
|15|汤米玛格丽特|Tommy's Margarita|tequila|酸酒|coupe|Difford's|
|16|巴坦加|Batanga|tequila|长饮|highball|Difford's+Punch|
|17|牧场水|Ranch Water|tequila|长饮|highball|Difford's+Punch|
|18|白兰地脆皮|Brandy Crusta|brandy|搅拌|coupe|Difford's+Punch|
|19|斯汀格|Stinger|brandy|搅拌|coupe|IBA+Difford's|
|20|皮斯科酸酒|Pisco Sour|brandy|酸酒|coupe|IBA+Difford's|

注:#11 海明威代基里≈戴吉利变体(加西柚+马拉斯奇诺)、#15 汤米玛格丽特≈玛格丽特变体(龙舌兰糖浆代 triple sec),均为配方不同的独立鸡尾酒,非重复。

## 4. 独立审阅结论(收尾前双 Agent 并行)
- **准确性 Agent**:20 杯基酒/杯型/核心配料/用量/英文名/IBA 身份全部正确,**无较大出入**;仅 irish-coffee 用 espresso 代热咖啡、杯型取 highball(schema 唯一合法长杯枚举)属轻微生活化偏差,不影响权威性。
- **契约 Agent**:9 项全过 —— catalog.js 同步 50 杯一致、ingredient/source 引用全解析、collectionIds/LIQUID 键/primary∈baseSpirits 全部合规、无运行时回归。

## 5. 已知轻微项(可选优化,不影响交付)
- irish-coffee:IBA 用 120ml 热咖啡 + 爱尔兰咖啡专用带柄热杯;schema 杯型枚举无专用杯,highball 为最接近合法值;espresso 为现代常见替代。若后续放宽杯型枚举可再精修。
- 下次若继续扩 60/70,需注意 CRI 测试硬编码计数需再次同步更新。

## 6. 验证命令(可复跑)
```
node scripts/validate-catalog.js data/catalog.v1.json   # OK 50 drinks
npm run sync:catalog                                    # 生成 catalog.js
npm run test:cri                                         # 27/27
npm run test:behavior                                    # 16/16
```
