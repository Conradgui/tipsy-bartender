# Moscow Mule — 研究卡

## 基本信息
- **ID**: moscow-mule
- **中文名**: 莫斯科骡子
- **基酒**: vodka（伏特加）
- **杯型**: highball（铜杯 ~ highball；我们映射 highball）
- **类别**: 经典 / 长饮（Buck 家族）

## 配方（依据来源）
- **IBA Contemporary Classics**（src-iba-moscow-mule，wilk 镜像引用 iba-world.com/moscow-mule/）：
  - 45 ml Vodka
  - 120 ml Ginger Beer
  - 10 ml Lime Juice
  - 铜杯/高球杯加冰，轻搅。ABV ~10%。
- **Difford's**（src-diffords-moscow-mule, recipe 3402）：加 ginger liqueur + bitters 并摇和；为变体，非经典。
- 采用：vodka 45 / lime-juice 15 / ginger-beer 补满（to_top_up，约 120 ml）。直接 build + 轻搅（**requiredTools = []**，无雪克壶）。

## 来源
- src-iba-moscow-mule（official, high）
- src-diffords-moscow-mule（professional, high）

## 来源冲突 / 待决
- **手法**：IBA 为 build & stir；Difford's 变体 shake。→ 采用 IBA build（更贴近「无需工具」定位，且补充 requiredTools=[] 多样性）。
- **杯型**：铜杯（传统），映射 highball（产品仅 4 杯型）。barNotes 注明铜杯传统。
- **ABV**：~10%，alcoholIntensity 2。

## 覆盖贡献
- **vodka 覆盖 1 → 2**（与 Vodka Martini 共同）。
- **requiredTools = [] 补充 1 杯**（原仅 gin-tonic / whiskey-highball），满足「包含无工具酒款」。
- difficulty 1（直调，新手）。
- 场景/状态：happy / lively，outdoor / party / home（派对、户外向）。
- 新增配料：ginger-beer。
- collection：light_buzz（易做、长饮、低酒精）。
