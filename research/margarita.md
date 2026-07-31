# Margarita — 研究卡

## 基本信息
- **ID**: margarita
- **中文名**: 玛格丽特
- **基酒**: tequila（龙舌兰）
- **杯型**: coupe（IBA 标 cocktail glass，按产品映射 coupe）
- **类别**: 经典 / 酸酒家族（Tequila Sour / Daisy）

## 配方（依据来源）
- **IBA Contemporary Classic**（src-iba-margarita / src-cocktailfyi-margarita）：
  - 50 ml 龙舌兰（100% agave）
  - 20 ml 白橙皮酒（triple sec）
  - 15 ml 新鲜青柠汁
  - 摇和，滤入冰镇杯；可选盐边（杯口外圈盐，非配料）
- **Difford's**（src-diffords-margarita, recipe 1254）：在 IBA 基础上加 5 ml 龙舌兰糖浆 + 可选苦味，用 coupe、盐边。ABV ~20.9%。
- 采用：tequila 50 / triple-sec 20 / lime-juice 15 / agave-syrup 5（可选）。盐边归为 prep，不入 ingredients。

## 来源
- src-iba-margarita（official, high）— IBA 官方
- src-diffords-margarita（professional, high）— Difford's Guide
- src-cocktailfyi-margarita（community, low）— CocktailFYI

## 来源冲突 / 待决
- **杯型**：IBA 写 cocktail glass，Difford's 用 coupe。→ 映射 coupe（与控制批一致）。
- **龙舌兰糖浆**：Difford's 加 agave syrup，IBA 不加。→ 标 optional，保留结构弹性。
- **盐边**：属杯口处理（prep），不计入 ingredient；文案在 barNotes 说明。
- **ABV 区间**：15.6%（CocktailFYI，无糖浆）~ 20.9%（Difford's，有糖浆）。标注 medium confidence。

## 覆盖贡献
- **tequila 基酒覆盖 0 → 1**（与 Paloma 共同激活 hidden baseSpirit）。
- difficulty 2（摇和+盐边，进阶但非高阶）。
- 场景/状态：happy / lively，party / outdoor（补充聚会与户外，避免向 relax/quiet 过度倾斜）。
