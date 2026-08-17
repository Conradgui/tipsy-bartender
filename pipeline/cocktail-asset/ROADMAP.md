# Cocktail Asset Pipeline · 管线全景

> **状态**：✅ 已跑通（2026-08-13 首次全量上线 50 杯）
> **标准化手册**：[`SOP.md`](./SOP.md)（新增酒单时按此跑）
> **执行证据**：`evidence/phase-{1..4}.md`

---

## 一、背景与决策

- **上游已跑完**：酒单调研 → delta 差异清单 → IBA 等权威资料的特征提取 → Prompt 工程 → GPT Image 批量出图
- **本管线职责**：Batch 图 → 切分 → 矢量化 → 去背景 → 归一化 → 嵌入酒单 JSON → 落小程序渲染
- **首跑素材**：`~/Downloads/tonights_bartender_50_cocktails_final_batches/`（7 张 PASS 图 + README，覆盖 50 杯）

## 二、最终落地的方案（与初期设想的差异）

| 决策点 | 初期设想 | **最终落地** | 改动原因 |
|---|---|---|---|
| 嵌入方式 | SVG 内联字符串进 JSON | **assetPath 包内路径引用** | 微信小程序 base64 SVG 有版本碎片化（Android 不渲染） |
| 渲染层 | 内联 `<svg>` 标签 | **`<image src="/assets/...">`** | WXML 不是 HTML，不支持内联 `<svg>` |
| 背景 | 保留浅米底 | **去背景透明底** | 深色主题下浅米底突兀 |
| 大小一致 | 重新出图 | **normalize.js 统一 viewBox** | 不废资产，归一化调整 |
| Schema | docs/drinks.schema.proposed.json | **data/drinks.schema.v1.json** | validate-catalog 实际读的是后者 |

## 三、四阶段管线（已落地）

| 阶段 | 输入 | 输出 | 脚本 | 状态 |
|---|---|---|---|---|
| **S1 切分** | 7 张 Batch PNG + README | 50 张单杯 PNG | `slice-batch.js` | ✅ |
| **S2 矢量化** | 50 张单杯 PNG | 50 个 SVG（prec=4 + optimize） | `vectorize-batch.js` | ✅ |
| **S2.5 去背景** | 50 个 SVG | 50 个透明底 SVG | `remove-bg.js` | ✅ |
| **S2.6 归一化** | 50 个 SVG | 50 个统一 viewBox SVG | `normalize.js` | ✅ |
| **S3 嵌入 JSON** | 50 SVG + catalog.v1.json | catalog 每杯 `presentation.visual.assetPath` | `embed-svg.js` | ✅ |
| **S4 落小程序** | catalog + adapter + 组件 | detail Hero + library/favorites 小图标渲染 SVG | （手动改 adapter/组件） | ✅ |

## 四、关键技术选型（已定型）

| 决策 | 选型 | 理由 |
|---|---|---|
| 切分 | jimp 0.6.8（复用 automation/node_modules） | 零新增依赖、纯 JS、跨平台 |
| 矢量化 | @neplex/vectorizer（vtracer NAPI-RS 绑定） | 多色位图矢量化最佳，原生绑定性能好 |
| 矢量化参数 | colorPrecision=4 + layerDiff=5 + optimize | 体积-质量甜点区（13.3 KB/张，4% 像素差异） |
| 去背景 | 纯 JS 删背景矩形 path | 精确删除 `M0 0h{W}v{H}H0Z`，保留杯子内部高光 |
| 归一化 | 纯 JS 解析 path 坐标算 bbox | 避开 resvg native OOM（Rust 内存不归 V8 GC） |
| 嵌入 | `presentation.visual.assetPath` 包内路径 | 微信小程序本地文件是官方标准做法 |
| Schema | `data/drinks.schema.v1.json` 加 visual 字段 | `additionalProperties:false` 必须声明 |
| Adapter | mini-drink-visual 加 assetPath property + image 分支 | 双事实源：visual 主 + liquid 兜底 |
| 渲染 | `<image src="/assets/cocktails/*.svg">` | 微信小程序 SVG 渲染唯一稳定方式 |

## 五、产物清单

```
pipeline/cocktail-asset/
├── SOP.md                       # ⭐ 标准化操作手册（新增酒单时按此跑）
├── ROADMAP.md                   # 本文件（管线全景）
├── scripts/                     # 7 个脚本（slice/vectorize/compare/remove-bg/normalize/embed）
├── input/{date}/                # 用户给的 .zip 解压产物
├── output/{crops,svg}/          # 中间产物
├── backup/                      # catalog.v1.json 改动前备份
└── evidence/phase-{1..4}.md     # 首跑执行证据

miniprogram/
├── assets/cocktails/*.svg       # 50 个最终透明底归一化 SVG
└── data/
    ├── catalog.v1.json          # 源数据（含 visual.assetPath）
    ├── catalog.js               # sync-catalog 同步副本
    └── drinks.schema.v1.json    # schema（Presentation.visual 已声明）
```

## 六、下次新增酒单的流程

1. 用户按 `SOP.md §A` 写 GPT 生图 prompt + 打包 .zip
2. 用户把 .zip 发给 AI
3. AI 按 `SOP.md §B` Step 1~8 跑一遍
4. 按 `SOP.md §D` 验收清单逐项打勾
5. 真机验证 → 上线
