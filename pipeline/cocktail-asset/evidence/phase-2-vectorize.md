# Phase 2 · S2 矢量化执行记录

**状态**：✅ 完成  
**日期**：2026-08-13  
**脚本**：`pipeline/cocktail-asset/scripts/vectorize.js`（单图）+ `vectorize-batch.js`（批量）+ `compare.js`（质量校验）

---

## 一、目标

把 S1 的 50 张单杯 PNG 矢量化成 50 个 SVG，按 README §37 命名 `cocktail_{两位ID}_{slug}.svg`，并优化到体积可控。

---

## 二、工具选型

| 候选 | 版本/维护 | 结论 |
|---|---|---|
| `vtracer`（vessp） | 1.0.8，2022-06 停更 | ❌ 官方但老旧 |
| `vtracer-wasm` | 0.1.0，2025-07 | △ 可备选 |
| **`@neplex/vectorizer`** | 0.1.0，2026-05 最新 | ✅ 选定：NAPI-RS 原生绑定（Rust），Node 直接 `require`，有 TS 类型，自带 `optimize`（SVGO） |

- 底层基于 **vtracer**（visioncortex），NAPI-RS 原生二进制，macOS arm64 有 prebuilt。
- 另装 `@resvg/resvg-js`（NAPI）用于「SVG→PNG」转回，配合 `pixelmatch`（复用 automation）做像素级质量校验。
- **安装位置**：sandbox managed workspace `/Users/conrad/.workbuddy/binaries/node/workspace/node_modules/`（不污染项目，符合"零新增 npm 到项目"红线）。

---

## 三、最终参数（Conrad 2026-08-13 拍板：prec=4 全量跑）

```js
{
  colorMode: ColorMode.Color,
  colorPrecision: 4,      // 16 色量化（关键参数，体积主控）
  filterSpeckle: 4,
  spliceThreshold: 45,
  cornerThreshold: 60,
  hierarchical: Hierarchical.Stacked,
  mode: PathSimplifyMode.Spline,
  layerDifference: 5,     // 层合并阈值
  lengthThreshold: 5,
  maxIterations: 2,
  pathPrecision: 5,
}
// + optimize({ preset: OptimizePreset.Default, multipass: true, multipassIterations: 5 })
```

### 参数决策回溯（单图 Negroni 扫描）

| colorPrecision | 层数 | 原始 | optimize 后 | 像素差异 |
|---|---|---|---|---|
| 6（64 色） | 282 | 116 KB | 52.2 KB | 2.92% |
| 5（32 色） | 145 | 61 KB | 28.1 KB | 3.59% |
| **4（16 色）** | **40** | 26 KB | **13.3 KB** | **4.07%** |
| 3（8 色） | 20 | 16 KB | 7.6 KB | 8.50% |

**结论**：precision=4 是甜点区——4% 差异换 4.5 倍体积下降；precision=3 质量损失翻倍（8.5%）但体积几乎不再省。

---

## 四、数据结果（50 张全量）

- **总体积：0.71 MB**
- **平均：14.5 KB/张**
- **平均层数：54 层**
- 耗时：3 秒（NAPI 原生绑定）

### 体积分布

| 档位 | 数量 | 代表 |
|---|---|---|
| 极简（<8 KB） | ~10 张 | Irish Coffee 5.0KB(10层)、French 75 5.1KB、Last Word 5.2KB |
| 中等（8-20 KB） | ~30 张 | Negroni 13.3KB(40层)、Daiquiri 8.3KB、Cosmopolitan 15.6KB |
| 复杂（>20 KB） | ~8 张 | Mai Tai 44.9KB(170层)、Mint Julep 36.4KB(150层)、Tommy's Margarita 27.8KB(113层) |

### 质量抽查（像素差异%）

| 酒 | 层数 | 差异% |
|---|---|---|
| Irish Coffee（最简） | 10 | 2.55% |
| Negroni（中等） | 40 | 4.07% |
| Whiskey Sour | 91 | 7.01% |
| Mai Tai（最复杂） | 170 | 7.87% |

**结论**：质量 2.5%~8% 区间，复杂酒差异偏高是 prec=4 的正常代价。最复杂的 ~8 张（Mai Tai/Mint Julep/Tommy's Margarita 等）若 Conrad 后续不满意，可单独用 prec=6 重做（局部精修策略）。

---

## 五、命名规范验证

全部 50 张严格匹配 README §37：
```
cocktail_{两位Catalog ID}_{英文slug}.svg
```
例：`cocktail_07_negroni.svg`、`cocktail_11_mai_tai.svg`、`cocktail_48_white_russian.svg`

---

## 六、产物清单

```
pipeline/cocktail-asset/
├── scripts/
│   ├── slice-batch.js          # S1 切分（jimp）
│   ├── vectorize.js            # S2 矢量化单图（@neplex/vectorizer）
│   ├── vectorize-batch.js      # S2 批量（crops → svg，命名转换）
│   └── compare.js              # S2 质量校验（resvg + pixelmatch）
├── output/
│   ├── crops/                  # 50 张单杯 PNG（S1 产物，9 MB）
│   └── svg/                    # 50 个 SVG（S2 产物，0.71 MB）
│       ├── cocktail_07_negroni.svg
│       ├── ... (50 files)
│       └── cocktail_36_pisco_sour.svg
└── evidence/
    ├── phase-1-slice.md
    └── phase-2-vectorize.md    # 本文件
```

---

## 七、下一步（S3 嵌入 JSON）

- 把 50 个 SVG 内联进 `data/catalog.v1.json` 每杯的 `presentation.visual.svg`（Conrad 已拍板内联）
- 字段设计：`visual = { svg, sourceBatch, sourceSlot, generatedAt, vectorizer, params }`（含来源追溯）
- 同步改 `drinks.schema.proposed.json`（`Presentation` 加 `visual` 字段，`additionalProperties:false` 会拦）
- 同步改 `catalog-adapter`、`validate-catalog.js`
- 体积预警：catalog 200 KB + 0.71 MB SVG ≈ 0.91 MB，走分包/云函数

### 待验证风险
1. `mini-drink-visual` 组件加 SVG 渲染分支（visual 存在则用 SVG，否则回落 liquid 渐变）
2. 双事实源：`visual.svg` 主 + `liquid` 兜底，规则"visual 优先"