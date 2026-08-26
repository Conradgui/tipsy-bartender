# 50 杯酒品 · 官方外观审计 Master Table（已完成）

> 目的：为图像生成提供**有据可依**的杯型/冰/装饰/颜色，杜绝"把经典惯例误写成官方标准"。
> 策略（Conrad 2026-08-12 拍板，方案 2）：**IBA 做骨架，允许"打标惯例装饰"**；来源逐杯标注。
> 审计方式：4 个并行子代理联网核查——A 类查 iba-world.com 当前官方页（逐字引用），B 类查 Difford's Guide。
> 审计日期：2026-08-12。来源标注：A=IBA 官网 / B=Difford's Guide。

## 关键结论（先看这个）

1. **A/B 拆分**：36 杯 IBA 官方 / 14 杯非 IBA。
2. **杯型库需扩容**：权威规格出现了我们现有 5 种杯型之外的形状——**笛形杯(French 75)、飓风杯(Piña Colada/Hurricane)、茱莉普钢杯(Mint Julep)、铜骡杯(Moscow Mule)、爱尔兰咖啡杯(Irish Coffee)、goblet(Pisco Sour)**。SVG 复刻需要这些新杯型。
3. **9 处杯型与我们 catalog 不一致**（见下表"需改"列加粗者），另有 1 处装饰错误（Last Word 多写樱桃）。
4. **Garnish 事实修正**：Margarita 官方仅盐边（青柠轮=惯例）、Last Word 官方无装饰、French 75 官方无装饰、Negroni 官方=半片橙（非橙皮卷）、Piña Colada 官方=large glass（非 Hurricane）。

---

## A 类 · IBA 官方（36 杯）

| # | 中文名 | English | 官方杯型 | 冰 | 官方装饰 | 惯例装饰* | 颜色 | 需改(vs catalog) |
|---|--------|---------|----------|----|----------|-----------|------|------------------|
| 1 | 威士忌酸酒 | Whiskey Sour | cobbler（on rocks=old fashioned） | 摇和/加冰 | 半片橙+马拉斯奇诺樱桃 | — | 琥珀金·蛋清泡沫 | 杯型≈rocks，ok |
| 2 | 莫吉托 | Mojito | 长饮杯 | 满杯冰 | 薄荷枝+青柠片 | — | 浑浊淡薄荷绿 | ok |
| 3 | 大都会 | Cosmopolitan | large cocktail glass | 摇和(up) | 柠檬皮卷 | — | 蔓越莓粉红 | ok |
| 4 | 古典 | Old Fashioned | old fashioned glass | 满杯冰 | 橙片/橙皮+鸡尾酒樱桃 | — | 深琥珀 | ok |
| 5 | 玛格丽特 | Margarita | chilled cocktail glass | 摇和(up) | **半圈盐边(可选)** | 青柠轮* | 淡黄绿 | ok |
| 6 | 帕洛玛 | Paloma | highball glass | 加冰+盐 | 青柠片 | — | 西柚粉橙 | 杯型 highball（我们 collins，微调） |
| 7 | 内格罗尼 | Negroni | chilled old fashioned glass | 满杯冰 | **半片橙** | — | 深红橙 | 装饰改：半片橙（非橙皮卷） |
| 8 | 曼哈顿 | Manhattan | chilled cocktail glass | 搅拌(up) | 鸡尾酒樱桃 | — | 红棕琥珀 | ok |
| 9 | 戴吉利 | Daiquiri | chilled cocktail glass | 摇和(up) | N/A | 青柠轮* | 冰透淡青 | ok |
| 10 | 莫斯科骡子 | Moscow Mule | **Mule Cup 或 rocks** | — | 青柠片 | — | 淡金黄 | **杯型：铜骡杯（我们 highball）** |
| 11 | 迈泰 | Mai Tai | double rocks 或 highball | 摇和 | 菠萝矛+薄荷叶+青柠皮 | — | 琥珀橙 | ok |
| 12 | 边车 | Sidecar | chilled cocktail glass | 摇和(up) | N/A | 柠檬皮卷+糖边* | 琥珀金 | ok |
| 13 | 白兰地亚历山大 | Alexander | chilled cocktail glass | 摇和(up) | 现磨肉豆蔻粉 | — | 奶白棕 | ok |
| 14 | 老广场 | Vieux Carré | chilled cocktail glass | 搅拌(up) | 橙皮+马拉斯奇诺樱桃 | — | 琥珀棕 | **杯型：coupe（我们 rocks）** |
| 15 | 航空 | Aviation | chilled cocktail glass | 碎冰摇和(up) | 可选马拉斯奇诺樱桃 | — | 淡紫罗兰 | ok |
| 16 | 法兰西75 | French 75 | **Champagne flute** | 摇和后注香槟 | N/A | 柠檬皮卷* | 淡金黄 | **杯型：笛形杯（我们 coupe）** |
| 17 | 林荫大道 | Boulevardier | chilled cocktail glass | 搅拌(up) | 橙皮(可选柠檬皮) | — | 红橙 | **杯型：coupe（我们 rocks；rocks 亦常见变体）** |
| 18 | 薄荷茱莉普 | Mint Julep | **Julep 不锈钢杯** | 碎冰 | 薄荷枝 | — | 琥珀 | **杯型：茱莉普钢杯（我们 highball）** |
| 19 | 黑暗风暴 | Dark 'n' Stormy | highball glass | 满杯冰 | 青柠角/片 | — | 深琥珀·姜汁分层 | ok |
| 20 | 椰林飘香 | Piña Colada | **large glass** | 加冰搅打 | 菠萝片+鸡尾酒樱桃 | — | 奶白象牙黄 blended | 杯型写 large glass（不写死 hurricane） |
| 21 | 意式浓缩马天尼 | Espresso Martini | chilled cocktail glass | 摇和(up) | 3 粒咖啡豆 | — | 深棕黑·浅棕泡沫 | ok |
| 22 | 血腥玛丽 | Bloody Mary | rocks（加冰则 highball） | 搅拌 | 芹菜+柠檬角(可选) | — | 番茄红 | ok（我们 highball=加冰变体） |
| 23 | 龙舌兰日出 | Tequila Sunrise | highball glass | 满杯冰 | 半片橙或橙皮 | — | 橙→红渐变 | ok |
| 24 | 最后之言 | Last Word | chilled cocktail glass | 摇和(up) | **N/A** | —（保持裸杯） | 查特酒黄绿 | **装饰改：去掉樱桃** |
| 25 | 金马天尼 | Gin Martini | chilled martini glass | 搅拌(up) | 柠檬皮喷油 或 绿橄榄(如需) | 橄榄* | 清透无色 | ok |
| 26 | 萨泽拉克 | Sazerac | chilled old fashioned glass | 苦艾涮杯·搅拌 | 柠檬皮 | — | 琥珀 | ok |
| 27 | 爱尔兰咖啡 | Irish Coffee | **预热爱尔兰咖啡杯** | 热饮·奶油浮层 | N/A | — | 咖啡棕·奶油顶 | **杯型：爱尔兰咖啡杯（我们 highball）** |
| 28 | 丛林鸟 | Jungle Bird | rocks glass | 满杯冰 | 菠萝角 | — | 红橙 | ok |
| 29 | 僵尸 | Zombie | tall tumbler glass | 碎冰搅打 | 薄荷叶 | 菠萝角/樱桃*(tiki) | 深琥珀 | ok |
| 30 | 海明威代基里 | Hemingway Special | large cocktail glass | 摇和(up) | N/A | 青柠轮* | 淡粉金 | ok |
| 31 | 黑俄 | Black Russian | old fashioned glass | 满杯冰 | N/A | —（裸杯） | 深咖啡棕 | ok |
| 32 | 海微风 | Sea Breeze | highball glass | 满杯冰 | 橙皮+樱桃 | — | 粉红 | ok |
| 33 | 汤米玛格丽特 | Tommy's Margarita | **chilled rocks glass** | 摇和后加冰 | 青柠片 | — | 淡黄绿 | **杯型：rocks（我们 coupe）** |
| 34 | 白兰地脆皮 | Brandy Crusta | slim cocktail glass（糖边+果皮卷内壁） | 搅拌(up) | 糖边+橙/柠檬皮卷 | — | 琥珀 | ok |
| 35 | 斯汀格 | Stinger | chilled martini glass | 搅拌(up) | 可选薄荷叶 | — | 薄荷绿 | ok |
| 36 | 皮斯科酸酒 | Pisco Sour | **chilled goblet glass** | 摇和(up) | 几滴苦精 | — | 淡金黄·蛋清泡沫 | 杯型 goblet（≈coupe，微调） |

## B 类 · 非 IBA（14 杯，来源 Difford's Guide）

| # | 中文名 | English | 权威杯型 | 冰 | 权威装饰 | 惯例装饰* | 颜色 | 需改(vs catalog) |
|---|--------|---------|----------|----|----------|-----------|------|------------------|
| 37 | 金汤力 | Gin Tonic | Collins glass | 满杯冰 | 青柠角 | — | 清透微黄 | 杯型 collins（我们 highball，微调） |
| 38 | 汤姆柯林斯 | Tom Collins | Collins glass | 滤入冰杯 | 橙片+樱桃签(sail) | — | 淡金黄 | ok |
| 39 | 威士忌高球 | Whisky Highball | Highball | 满杯冰 | 柠檬圆片 | — | 浅琥珀 | ok |
| 40 | 清酒酸酒 | Sake Sour | Coupe glass | 摇和(up) | 青柠皮卷 | — | 淡玉白 | **杯型：coupe（我们 rocks）** |
| 41 | 清酒马天尼 | Saketini | Martini glass | 搅拌(up) | 薄黄瓜片 | — | 玉白 | ok（martini≈coupe） |
| 42 | 伏特加马天尼 | Vodka Martini | Martini glass | 搅拌/摇和(up) | 柠檬皮卷 和/或 冰绿橄榄 | 橄榄* | 清透无色 | ok |
| 43 | 螺丝刀 | Screwdriver | Highball | 滤入冰杯 | 橙片 | — | 橙色 | ok |
| 44 | 金酒莱姆 | Gimlet | Coupe glass | 摇和(up) | 青柠角(杯口) | — | 淡青绿 | ok |
| 45 | 罗伯·罗伊 | Rob Roy | Martini glass | 搅拌(up) | 柠檬皮卷(弃)+Luxardo樱桃 | — | 红棕 | ok |
| 46 | 飓风 | Hurricane | **Hurricane glass** | 碎冰满杯 | 菠萝角+Luxardo樱桃 | — | 橙红 | **杯型：飓风杯（我们 collins）** |
| 47 | 止痛药 | Painkiller | Tiki mug 或 Collins | 满杯冰 | 现磨肉豆蔻粉+菠萝角 | — | 淡橙奶 | ok |
| 48 | 白俄 | White Russian | old fashioned glass | 满杯冰·奶油浮层 | 现磨肉豆蔻粉 | — | 深咖啡+奶白分层 | ok |
| 49 | 巴坦加 | Batanga | Collins glass（**盐边**） | 加冰 | 盐边即装饰 | — | 可乐棕 | 注意盐边 |
| 50 | 牧场水 | Ranch Water | Collins glass | 满杯冰 | 青柠角/片 | — | 清透淡 | ok |

> \* **惯例装饰**：为辨识度保留的近 universal 装饰，非官方规定，已打标"惯例"。这是与 GPT"严格 IBA 主义"的区别——诚实性靠来源标注保证，不靠禁用。

---

## 待 Conrad 决策：杯型不一致的处理

9 处杯型我们 catalog 与权威规格不一致（加粗者）。两个层面要分开：

- **图像生成**：用权威杯型（本表）——这个直接采纳，无争议。
- **catalog.v1.json 的 glass 字段**：是否同步改？注意 `glass` 影响筛选/推荐/程序化视觉，改动有连锁影响。**建议：图像先按权威杯型生成；catalog 是否对齐单独评估，不在本轮图像任务里动。**

## 下一步
1. Conrad 确认本 master table（尤其 9 处杯型不一致 + Last Word 去樱桃）。
2. 3 张 archetype 打样：Negroni（矮杯/透明/冰）、Piña Colada（大杯/blended/复杂装饰）、Margarita（高脚杯/盐边）。
3. 锁定视觉语法 → 分批生成 → SVG 复刻。
