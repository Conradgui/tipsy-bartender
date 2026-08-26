# 50 杯酒品 · 图像生成参考表 + 风格锁定提示词

> 用途：把下表 + 风格提示词一起发给 GPT Image 2，生成"扁平矢量图标风"的酒品图；生成后发回给 WorkBuddy，由我 1:1 复刻成 SVG。
> 全部 50 杯，颜色/装饰/冰依据配方与联网外观核实标注。

## 一、风格锁定提示词（直接复制，逐杯替换括号内容）

### 中文版
```
请生成一张扁平矢量插画风格的鸡尾酒图标。要求：
- 单个【杯型】玻璃杯，正面视角、垂直居中、比例一致；
- 杯中是【酒液颜色】的酒液，【冰块】；
- 杯口/杯内装饰：【装饰】；
- 纯色浅米色背景（#F6F4EF），无阴影、无渐变、无写实纹理、无透视、无反光、无高光噪点；
- 干净的扁平矢量色块风格，线条简洁，配色高级克制，参考现代 App 图标极简美学；
- 这是「【中文名】 / 【English name】」鸡尾酒，外观以经典真实形态为准。
```

### 英文版（图像模型对英文响应更稳）
```
Flat vector illustration icon of a cocktail, single 【glass type】 glass, front view, perfectly centered, consistent scale.
Liquid color: 【liquid color】. Ice: 【ice】. Garnish: 【garnish】.
Solid light cream background (#F6F4EF). No shadows, no gradients, no realistic textures, no perspective, no reflections, no noise.
Clean flat vector shapes, simple lines, refined minimal color palette, modern app-icon aesthetic.
This is a "【English name】" cocktail — keep its classic, authentic appearance.
```

## 二、50 杯参考表（复制进提示词的【】槽位）

| # | 中文名 | English | 杯型 | 酒液颜色 | 装饰 | 冰 |
|---|--------|---------|------|----------|------|----|
| 1 | 威士忌酸酒 | Whiskey Sour | 岩石杯 | 琥珀金·带蛋清泡沫 | 柠檬角+樱桃 | 大冰 |
| 2 | 金汤力 | Gin Tonic | 高球杯 | 清透微黄 | 青柠角 | 冰块 |
| 3 | 莫吉托 | Mojito | 高球杯 | 浑浊淡薄荷绿 | 薄荷枝+青柠角 | 碎冰 |
| 4 | 大都会 | Cosmopolitan | 碟形杯 | 蔓越莓粉红 | 橙皮卷 | 无(直饮) |
| 5 | 古典 | Old Fashioned | 岩石杯 | 深琥珀 | 橙皮+樱桃 | 大冰球 |
| 6 | 汤姆柯林斯 | Tom Collins | 柯林杯 | 淡金黄 | 柠檬轮+樱桃 | 冰块 |
| 7 | 威士忌高球 | Whisky Highball | 高球杯 | 浅琥珀 | 柠檬皮 | 冰块 |
| 8 | 清酒酸酒 | Sake Sour | 岩石杯 | 淡玉白 | 柠檬角 | 冰 |
| 9 | 玛格丽特 | Margarita | 碟形杯 | 淡黄绿 | 盐边+青柠轮 | 无(直饮) |
| 10 | 帕洛玛 | Paloma | 柯林杯 | 西柚粉橙 | 青柠角 | 冰块 |
| 11 | 内格罗尼 | Negroni | 岩石杯 | 深红橙 | 橙皮卷 | 大冰 |
| 12 | 曼哈顿 | Manhattan | 碟形杯 | 红棕琥珀 | 樱桃 | 无(直饮) |
| 13 | 戴吉利 | Daiquiri | 碟形杯 | 冰透淡青 | 青柠轮 | 无(直饮) |
| 14 | 莫斯科骡子 | Moscow Mule | 高球杯 | 淡金黄 | 青柠+薄荷 | 冰块 |
| 15 | 迈泰 | Mai Tai | 岩石杯 | 琥珀橙 | 薄荷+青柠 | 碎冰 |
| 16 | 清酒马天尼 | Saketini | 碟形杯 | 玉白 | 柠檬皮 | 无(直饮) |
| 17 | 伏特加马天尼 | Vodka Martini | 碟形杯 | 清透无色 | 橄榄/柠檬皮 | 无(直饮) |
| 18 | 边车 | Sidecar | 碟形杯 | 琥珀金 | 柠檬皮+糖边 | 无(直饮) |
| 19 | 白兰地亚历山大 | Brandy Alexander | 碟形杯 | 奶白棕 | 肉豆蔻粉 | 无(直饮) |
| 20 | 老广场 | Vieux Carré | 岩石杯 | 琥珀棕 | 柠檬皮 | 冰 |
| 21 | 航空 | Aviation | 碟形杯 | 淡紫罗兰 | 樱桃 | 无(直饮) |
| 22 | 法兰西75 | French 75 | 碟形杯 | 淡金黄 | 柠檬皮 | 无(直饮) |
| 23 | 林荫大道 | Boulevardier | 岩石杯 | 红橙 | 橙皮卷 | 冰 |
| 24 | 薄荷茱莉普 | Mint Julep | 高球杯 | 琥珀 | 薄荷束 | 碎冰 |
| 25 | 黑暗风暴 | Dark 'n' Stormy | 高球杯 | 深琥珀·姜汁分层 | 青柠角 | 冰块 |
| 26 | 椰林飘香 | Piña Colada | 高球杯 | 奶白淡黄 | 菠萝块+樱桃 | 碎冰 |
| 27 | 意式浓缩马天尼 | Espresso Martini | 碟形杯 | 深棕黑·浅棕泡沫 | 3粒咖啡豆 | 无 |
| 28 | 血腥玛丽 | Bloody Mary | 高球杯 | 番茄红 | 芹菜+柠檬+橄榄 | 冰块 |
| 29 | 龙舌兰日出 | Tequila Sunrise | 高球杯 | 橙→红渐变 | 橙片+樱桃 | 冰块 |
| 30 | 螺丝刀 | Screwdriver | 高球杯 | 橙色 | 橙片 | 冰块 |
| 31 | 金酒莱姆 | Gimlet | 碟形杯 | 淡青绿 | 青柠轮 | 无(直饮) |
| 32 | 最后之言 | Last Word | 碟形杯 | 查特酒黄绿 | 樱桃 | 无(直饮) |
| 33 | 金马天尼 | Gin Martini | 碟形杯 | 清透无色 | 橄榄/柠檬皮 | 无(直饮) |
| 34 | 萨泽拉克 | Sazerac | 岩石杯 | 琥珀 | 柠檬皮 | 冰 |
| 35 | 罗伯·罗伊 | Rob Roy | 碟形杯 | 红棕 | 樱桃 | 无(直饮) |
| 36 | 爱尔兰咖啡 | Irish Coffee | 高球杯 | 咖啡棕·奶油浮层 | 奶油顶 | 无 |
| 37 | 丛林鸟 | Jungle Bird | 岩石杯 | 红橙 | 菠萝块 | 冰 |
| 38 | 僵尸 | Zombie | 柯林杯 | 深琥珀 | 薄荷+水果 | 碎冰 |
| 39 | 飓风 | Hurricane | 柯林杯 | 橙红 | 橙片+樱桃 | 冰 |
| 40 | 止痛药 | Painkiller | 高球杯 | 淡橙奶 | 肉豆蔻粉 | 碎冰 |
| 41 | 海明威代基里 | Hemingway Daiquiri | 碟形杯 | 淡粉金 | 青柠轮 | 无(直饮) |
| 42 | 白俄 | White Russian | 岩石杯 | 深咖啡+奶白分层 | 无 | 大冰 |
| 43 | 黑俄 | Black Russian | 岩石杯 | 深咖啡棕 | 无 | 大冰 |
| 44 | 海微风 | Sea Breeze | 高球杯 | 粉红 | 青柠角 | 冰块 |
| 45 | 汤米玛格丽特 | Tommy's Margarita | 碟形杯 | 淡黄绿 | 青柠轮 | 无(直饮) |
| 46 | 巴坦加 | Batanga | 高球杯 | 可乐棕 | 青柠角 | 冰块 |
| 47 | 牧场水 | Ranch Water | 高球杯 | 清透淡 | 青柠角 | 冰块 |
| 48 | 白兰地脆皮 | Brandy Crusta | 碟形杯 | 琥珀 | 糖边+柠檬皮 | 无(直饮) |
| 49 | 斯汀格 | Stinger | 碟形杯 | 薄荷绿 | 无 | 无(直饮) |
| 50 | 皮斯科酸酒 | Pisco Sour | 碟形杯 | 淡金黄·蛋清泡沫 | 苦精滴 | 无(直饮) |

## 三、推荐工作流（别一次 50 张）

1. **先生成 2 张打样**（建议 Negroni 内格罗尼 + Piña Colada 椰林飘香——一个深色一个奶白，能验证风格两端）。
2. 发回给 WorkBuddy → 我 **1:1 复刻成 SVG** → 你看效果。
3. 满意 → 再批量生成其余 48 张，逐批复刻。

> 备注：杯型代号 = 岩石杯(rocks)/高球杯(highball)/柯林杯(collins)/碟形杯(coupe)。"无(直饮)"= served up，杯中不放冰。
