# Phase 1 · S1 切分执行记录

**状态**：✅ 完成  
**日期**：2026-08-13  
**脚本**：`pipeline/cocktail-asset/scripts/slice-batch.js`

---

## 一、目标

把 7 张 Batch PNG（位于 `~/Downloads/tonights_bartender_50_cocktails_final_batches/source-batches/`）按 README 坐标映射切成 50 张单杯 PNG，按命名规范 `b{XX}_r{Y}c{Z}__{两位ID}_{slug}.png` 保存到 `pipeline/cocktail-asset/output/crops/`。

---

## 二、输入

| 来源 | 内容 |
|---|---|
| README.md | 50 杯坐标→酒名映射事实源，含 7 个 batch 标题（`## Batch NN · ... · M×N`）和 slot 表 |
| `source-batches/batch01_archetypes_PASS.png` | 1536×1024 RGBA（3 列 × 2 行 archetype 6 杯） |
| `batch02_stemware_a_PASS.png` | 1774×887 RGBA（4 列 × 2 行 8 杯） |
| `batch03_stemware_b_PASS.png` | 1774×887 RGBA（4 列 × 2 行 8 杯） |
| `batch04_rocks_short_PASS.png` | 1448×1086 RGBA（4 列 × 2 行 8 杯） |
| `batch05_highball_a_PASS.png` | 1536×1024 RGBA（3 列 × 2 行 6 杯） |
| `batch06_tall_glass_b_PASS.png` | 1448×1086 RGBA（4 列 × 2 行 8 杯） |
| `batch07_specialty_PASS.png` | 1536×1024 RGBA（3 列 × 2 行 6 杯） |

---

## 三、依赖

- **jimp 0.6.8**（CommonJS 入口 `dist/index.js`）—— 复用 `automation/node_modules/jimp`，**零新增 npm**
- API：`Jimp.read(path)` + `image.clone().crop(x, y, w, h)` + `writeAsync(path)`

---

## 四、关键 bug 与修复

### Bug：cols/rows 解析顺序反了（README 标题格式是 `cols × rows`）

**现象**：
- 第一次跑 batch01，每格算成 768×341（按 `3×2` = 3 行 × 2 列解读）
- R1C1 Negroni crop 实际是 Negroni 左半 + Piña Colada 左半混在一起
- R1C3 Margarita crop 因 x=(3-1)*768=1536 越界，jimp 静默 clamp，输出与 R1C1 同图

**根因**：
README 标题里的 `3×2` 是 **cols × rows** 格式（看 slot 编排：`R1C1, R1C2, R1C3` 横向 3 个 col → 3 列；`R2C1, R2C2, R2C3` 纵向 2 个 row → 2 行），不是 rows × cols。

**Fix**（`slice-batch.js`）：
```js
// 旧（错）
const rows = parseInt(headerMatch[2], 10);
const cols = parseInt(headerMatch[3], 10);
// 新（对）
const cols = parseInt(headerMatch[2], 10);  // README "M×N" = cols × rows
const rows = parseInt(headerMatch[3], 10);
```

**复验**：第二次跑 batch01，每格正确为 512×512（1536÷3=512，1024÷2=512），Negroni/Moscow Mule/Piña Colada 抽样目视对位。

---

## 五、输出

### 5.1 目录与文件

- **路径**：`pipeline/cocktail-asset/output/crops/`
- **文件数**：50 张 PNG（与 README 50 杯一一对应）
- **总大小**：9.0 MB（平均 ~180 KB/张）

### 5.2 命名规范遵循

所有文件名严格按 README §21 命名：
```
b{批次}_r{行}c{列}__{两位Catalog ID}_{英文slug}.png
```
例：`b04_r2c3__48_white_russian.png`、`b07_r2c2__46_hurricane.png`

### 5.3 Slug 转换

README §51 slug 规则已实现并验证：
- 全小写 → ✓
- 重音去除（`Piña Colada` → `pina_colada`）→ ✓（`normalize('NFD')` + combining mark 剥离）
- 撇号去除（`Tommy's Margarita` → `tommys_margarita`）→ ✓
- 空格 → `_` → ✓
- 无中文残留 → ✓

---

## 六、验证证据

### 6.1 抽样目视（已确认对位）

| 文件 | 预期 | 实际（目视） |
|---|---|---|
| `b01_r1c1__07_negroni.png` | Negroni：矮杯 + 橙片 + 大方冰 | ✅ 完全对位 |
| `b01_r2c1__10_moscow_mule.png` | Moscow Mule：铜马克杯 + 青柠片 | ✅ 完全对位 |
| `b01_r1c2__20_pina_colada.png` | Piña Colada：hurricane + 樱桃 + 菠萝 | ✅ 完全对位 |
| `b04_r1c1__01_whiskey_sour.png` | Whiskey Sour：rocks 矮杯 + 橙片 + 樱桃 | ✅ 完全对位 |
| `b07_r2c2__46_hurricane.png` | Hurricane：hurricane + 樱桃 + 菠萝 | ✅ 完全对位 |
| `b06_r1c3__39_whisky_highball.png` | Whisky Highball：高瘦 highball + 柠檬 | ✅ 完全对位 |

### 6.2 自动校验

- README 解析：7 batches × {6,8,8,8,6,8,6} slots = 50 ✓
- 每个 batch 文件数与 README 对应行数一致 ✓
- 文件命名严格匹配 `^b\d{2}_r\d+c\d+__\d{2}_[a-z0-9_]+\.png$` ✓

---

## 七、产物清单

```
pipeline/cocktail-asset/
├── ROADMAP.md
├── scripts/
│   └── slice-batch.js               # S1 切分脚本（jimp）
├── output/
│   └── crops/                       # 50 张单杯 PNG
│       ├── b01_r1c1__07_negroni.png
│       ├── b01_r1c2__20_pina_colada.png
│       ├── ... (50 files total)
│       └── b07_r2c3__36_pisco_sour.png
└── evidence/
    └── phase-1-slice.md             # 本文件
```

---

## 八、下一步

进入 **S2 矢量化**：
- 工具选型：**vtracer**（Rust 写的多色位图矢量化工具；macOS 可装 CLI 或用 wasm 包）
- 安装位置：managed workspace（`/Users/conrad/.workbuddy/binaries/node/workspace/node_modules/`）—— 不污染项目，sandbox 标准用法
- 输入：50 张单杯 PNG
- 输出：50 个 SVG，按 README §37 命名 `cocktail_{两位ID}_{slug}.svg`
- 关键参数：颜色层数、斑点过滤、路径简化阈值（需批量化调参）

**S2 验证指标**：
1. 单张（Negroni）端到端跑通，目视 SVG 与 PNG 视觉对齐
2. SVG 体积在合理范围（预估 10-100 KB/张，受渐变层数影响）
3. 路径可控（无 base64 内嵌位图退路）