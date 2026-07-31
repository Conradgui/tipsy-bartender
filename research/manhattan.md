# Manhattan — 研究卡

## 基本信息
- **ID**: manhattan
- **中文名**: 曼哈顿
- **基酒**: whiskey（威士忌，IBA 用 Rye）
- **杯型**: coupe（IBA 标 chilled cocktail glass，映射 coupe）
- **类别**: 经典 / 搅拌鸡尾酒

## 配方（依据来源）
- **IBA 官方**（src-iba-manhattan）：
  - 50 ml Rye Whiskey
  - 20 ml Sweet Vermouth
  - 1 dash Angostura Bitters
  - 搅拌，滤入冰镇杯，马拉斯奇诺樱桃 + 橙皮。ABV ~16.7%。
- 采用：whiskey 50 / sweet-vermouth 20 / angostura-bitters 1 dash（dash 用量）。搅拌（bar_spoon），coupe。
- 注：控制批 old-fashioned 已用「whiskey」作基酒 ID（用户裁决波本/威士忌统一），此处沿用 whiskey 保持一致性。

## 来源
- src-iba-manhattan（official, high）
- src-cocktailfyi-manhattan（community, low）

## 来源冲突 / 待决
- **威士忌种类**：IBA 用 Rye，ingredient-catalog 仅有通用 whiskey → 用 whiskey（与控制批一致，不新增 rye 以控规模）。
- **ABV**：~16.7%，属浓烈（alcoholIntensity 4）。

## 覆盖贡献
- **strong（alcoholIntensity 4）新增**（与 Negroni / Vodka Martini 共 3 杯强酒）。
- difficulty 2（搅拌）。
- 场景/状态：relax / quiet，home / after_meal（**补充 after_meal / quiet**，调性沉稳）。
- sweet-vermouth 已在 Negroni 新增；angostura-bitters 已存在。
- collection：classic_entry。
