# Cocktail Asset Pipeline · 标准化操作手册（SOP）

> **文档定位**：本手册是「新增酒单时复用此管线」的标准操作流程。
> - **上游**（用户操作）：产出 `.zip`（PNG + README）
> - **下游**（AI 执行）：解压 → 切分 → 矢量化 → 归一化 → 去背景 → 嵌入 JSON → 同步 → 验证
> - **每次新增 N 杯酒**，按本手册跑一遍即可。
>
> **首次跑通**：2026-08-13，50 杯全量落小程序；2026-08-17 收口提交（详见 `evidence/phase-{1..4}.md`）。

---

## 0. 整体链路图

```
┌────────────────────────── 上游（用户）──────────────────────────┐
│                                                                │
│  ① 新增酒单需求                                                │
│       ↓                                                        │
│  ② 查 IBA / 权威资料，提取每杯特征（杯型/液色/装饰/冰块）       │
│       ↓                                                        │
│  ③ 按 §A Spec 写 GPT 生图 prompt（画风锁定 + 命名规范）         │
│       ↓                                                        │
│  ④ GPT 批量出图（6~8 杯/张 Batch）+ 自动产出 README            │
│       ↓                                                        │
│  ⑤ 打包 .zip：README.md + source-batches/*.png                 │
│                                                                │
└──────────────────────────┬─────────────────────────────────────┘
                           │  用户把 .zip 发给 AI
                           ↓
┌────────────────────────── 下游（AI）───────────────────────────┐
│                                                                │
│  Step 1  解压 + 读 README + 与 catalog 比对（ID 桥接 + 别名）   │
│  Step 2  切分（slice-batch.js）→ output/crops/                 │
│  Step 3  矢量化（vectorize-batch.js, prec=4）→ output/svg/      │
│  Step 4  去背景（remove-bg.js）                                 │
│  Step 5  归一化（normalize.js，统一 viewBox + 居中 + 大小）     │
│  Step 6  嵌入 JSON（embed-svg.js，拷贝 SVG + 写 assetPath）     │
│  Step 7  Schema + Adapter + 页面同步                            │
│  Step 8  sync-catalog + validate-catalog + 端到端验证           │
│                                                                │
└────────────────────────────────────────────────────────────────┘
```

---

## Part A · 上游 Spec（用户视角）

### A1. GPT 生图 Prompt 规则（强制）

#### 画风锁定（不可破）

| 维度 | 要求 | 反例（禁止） |
|---|---|---|
| **整体风格** | 扁平矢量插画风 + 清晰描边轮廓 | 写实照片风、3D 渲染、水彩/油画 |
| **颜色** | 大色块 + **有限渐变**（每元素 ≤ 1 个渐变） | 复杂颜色场、写实折射、半透明叠加 |
| **背景** | **纯浅米色 `#fbf7ef`**（统一背景色，便于下游去背景） | 透明、深色、渐变背景、场景道具 |
| **杯子位置** | **居中** + 杯底贴画布底部 1/8 处 | 偏左/偏右、悬浮、俯视角度 |
| **装饰** | 简化符号化（橙片=圆片+三角切口、薄荷=几片叶子） | 写实橙皮卷、复杂花束 |
| **冰块** | 扁平几何方块（≤ 3 块） | 写实碎冰、半透明折射 |
| **光源** | 单一方向（左上 45°）+ 简单高光 | 多光源、复杂阴影 |

#### 为什么这么锁

1. **便于矢量化**：扁平 + 有限渐变 → vtracer 产出层数可控（prec=4 下 40~170 层）
2. **便于去背景**：纯浅米色 `#fbf7ef` 是下游 `remove-bg.js` 识别背景矩形的特征色
3. **便于归一化**：杯子居中 + 杯底贴底 → `normalize.js` 算 bbox 时视觉中心一致
4. **体积可控**：50 张 SVG 总体 ~0.71 MB，可走主包或分包

#### Prompt 模板（每杯一段）

```text
Cocktail: {英文名} (Catalog ID: {两位数字})
Glass: {highball|rocks|coupe|collins|mug|hurricane|...}
Liquid color: {描述，如 "amber gradient from #D98B2B to #6B3A0E"}
Garnish: {描述，如 "orange wheel, 3 cubes of ice"}
Style: flat vector illustration, clean outline, limited gradient (≤1 per element),
       single light source from top-left, simplified garnish symbols.
Background: solid #fbf7ef (do NOT use transparent or dark background).
Composition: glass centered, base at 1/8 from bottom, leave generous whitespace.
NO text, NO labels, NO scene props.
```

### A2. Batch 图组织

| 项 | 要求 |
|---|---|
| **每张 Batch 杯数** | 6~8 杯（按杯型分组，同杯型放一张便于画风统一） |
| **网格** | 3×2（6 杯）或 4×2（8 杯），**横向为列、纵向为行** |
| **留白** | 杯子之间充足白色间隔（切分容差 ≥ 20px） |
| **尺寸** | 单张 Batch 1024×1024 或 1536×1024（保证单杯 ≥ 512×512） |
| **命名** | `batch{XX}_{theme}_PASS.png`（如 `batch01_archetypes_PASS.png`） |

### A3. README 格式（强制，下游靠它做 ID 桥接）

```markdown
# Tonight's Bartender · {N} 杯鸡尾酒最终通过批次素材包

本压缩包包含 **{K} 张最终通过（PASS）的批次源图**，覆盖 {N} 杯鸡尾酒。

## 目录
[树状图：README.md + source-batches/*.png]

## 切图命名规范
中间切图：b{批次}_r{行}c{列}__{两位Catalog ID}_{英文slug}.png
最终 SVG：cocktail_{两位Catalog ID}_{英文slug}.svg

Slug 规则：全小写；空格改为 `_`；去除撇号与重音符号；不使用中文或空格。

## Batch 01 · {主题} · {cols}×{rows}
源文件：`source-batches/batch01_xxx_PASS.png`

| Slot | ID | Cocktail | Crop filename | Final SVG |
|---|---:|---|---|---|
| R1C1 | 07 | Negroni | `b01_r1c1__07_negroni.png` | `cocktail_07_negroni.svg` |
| ... | ... | ... | ... | ... |

## 使用约束
1. 后续切图只使用 `source-batches/` 中的 PASS 图。
2. `crops/` 阶段保留 Batch 与格位信息，以便追溯。
3. SVG 进入产品代码后只使用稳定的 Catalog ID + slug，不再依赖 Batch/格位。
4. 如果某杯以后单独重做，只替换对应最终 asset，不改变其 Catalog ID。
```

**关键字段**：
- `ID` = catalog.v1.json 里的「两位数字编号」（不是 slug id）
- `Cocktail` = 英文名（enName，下游 ID 桥接的主桥）
- `cols × rows` 必须明确（**注意：`3×2` = 3 列 × 2 行**，看 Slot 编排 R1C1, R1C2, R1C3 横向 3 个 → 3 列）

---

## Part B · 下游执行流程（AI 视角）

### Step 1 · 接收 .zip + 复核

```bash
# 1. 解压到 pipeline/cocktail-asset/input/{date}/
mkdir -p pipeline/cocktail-asset/input/$(date +%Y-%m-%d)
unzip {用户给的.zip} -d pipeline/cocktail-asset/input/$(date +%Y-%m-%d)/

# 2. 读 README，解析每个 Batch 的 cols×rows + Slot/ID/Cocktail 表
# 3. 与 data/catalog.v1.json 比对：
#    - 主桥：README 的 Cocktail(英文名) → catalog.identity.enName
#    - 别名兜底：aliasMap（如 Hemingway Special → Hemingway Daiquiri）
# 4. 输出复核报告：N/N 命中，哪些需要别名兜底
```

**复核报告示例**：
```
README 数字ID 数: 50
catalog enName 数: 50
enName 匹配: 49/50
不匹配: 30:Hemingway Special（alias → hemingway-daiquiri）
```

### Step 2 · 切分（slice-batch.js）

```bash
cd /Users/conrad/WorkBuddy/调酒灵感小程序
/Users/conrad/.workbuddy/binaries/node/versions/22.22.2/bin/node \
  pipeline/cocktail-asset/scripts/slice-batch.js
```

- **输入**：`input/{date}/source-batches/*.png` + README
- **输出**：`output/crops/b{XX}_r{R}c{C}__{ID}_{slug}.png`
- **关键 bug 已修**：`3×2` 解析为 cols=3, rows=2（不是 rows=3, cols=2）
- **抽样验证**：3 张 crop 目视对位（如 Negroni/Moscow Mule/Piña Colada）

### Step 3 · 矢量化（vectorize-batch.js）

```bash
/Users/conrad/.workbuddy/binaries/node/versions/22.22.2/bin/node \
  pipeline/cocktail-asset/scripts/vectorize-batch.js
```

- **工具**：`@neplex/vectorizer`（vtracer 的 NAPI-RS 绑定，装在 `/Users/conrad/.workbuddy/binaries/node/workspace/`）
- **参数（已固化）**：
  ```js
  {
    colorPrecision: 4,      // 16 色，体积-质量甜点区
    layerDifference: 5,     // 层合并阈值
    pathPrecision: 8,       // 路径坐标精度
    mode: "spline",         // 平滑曲线
    cornerThreshold: 0.8,
    lengthThreshold: 4,
    spliceThreshold: 45,
    optimize: true,         // SVGO optimize
  }
  ```
- **输出**：`output/svg/cocktail_{ID}_{slug}.svg`
- **体积预算**：~14.5 KB/张（平均），50 张 ≈ 0.71 MB
- **质量抽查**：用 `compare.js` 算像素差异（预期 2.5%~8%，复杂酒偏高正常）

### Step 4 · 去背景（remove-bg.js）

```bash
/Users/conrad/.workbuddy/binaries/node/versions/22.22.2/bin/node \
  pipeline/cocktail-asset/scripts/remove-bg.js
```

- **算法**：删除 `<path fill="#fbf7ef" d="M0 0h{W}v{H}H0Z">` 全画布矩形（背景特征）
- **保留**：杯子内部高光（坐标在画布中央的浅色 path，**不能误删**）
- **验证**：3 张抽查 resvg 转 PNG，四角 alpha=0（透明）、中心 alpha=255（杯子保留）

### Step 5 · 归一化（normalize.js）⭐ 大小一致的关键

```bash
/Users/conrad/.workbuddy/binaries/node/versions/22.22.2/bin/node \
  pipeline/cocktail-asset/scripts/normalize.js
```

- **算法**：纯 JS 解析 SVG path 坐标算 bbox（**避开 resvg native OOM**——Rust 内存不归 V8 GC，批量渲染 50 个会被 SIGKILL）
- **归一化规则**：
  - 内容最大维度占画布 80%
  - viewBox 设为内容中心正方形
  - `preserveAspectRatio="xMidYMid meet"`
  - width/height 统一 512
- **结果**：50 杯缩放因子集中在 0.9~1.27（大小一致）
- **不强制覆写**：宽高比 < 0.55 的 13 个是正常竖长杯（highball/collins/笛形杯），窄高是杯型本身特征

### Step 6 · 嵌入 JSON（embed-svg.js）

```bash
/Users/conrad/.workbuddy/binaries/node/versions/22.22.2/bin/node \
  pipeline/cocktail-asset/scripts/embed-svg.js
```

- **拷贝**：`output/svg/*.svg` → `miniprogram/assets/cocktails/*.svg`
- **写 JSON**：catalog.v1.json 每杯 `presentation.visual`：
  ```json
  "visual": {
    "assetPath": "/assets/cocktails/cocktail_{ID}_{slug}.svg",
    "sourceBatch": "01",
    "sourceSlot": "r1c1",
    "generatedAt": "2026-08-13"
  }
  ```
- **catalogVersion** bump 到当天日期（如 `2026-08-13`）
- **schemaVersion** 保持 1（visual 是向后兼容 Tier-2 可选字段）

### Step 7 · Schema + Adapter + 页面同步

| 文件 | 改动 |
|---|---|
| `data/drinks.schema.v1.json` | Presentation.visual.required = `["assetPath"]`（`additionalProperties:false` 必须声明） |
| `miniprogram/utils/catalog-adapter.ts/.js` | adaptDrink 透传 `visual`（pres.visual.assetPath） |
| `miniprogram/utils/drinks.ts` | Drink 接口加 `visual: string` |
| `miniprogram/pages/library/*.ts/.js/.wxml` | drinkVM 透传 visual + 组件传 assetPath |
| `miniprogram/pages/favorites/*.ts/.js/.wxml` | 同上 |
| `miniprogram/pages/detail/*.ts/.js/.wxml/.wxss` | Hero `<image wx:if="{{visual}}">` 分支 + `.hero__svg` 样式 |
| `miniprogram/components/mini-drink-visual/*` | 加 assetPath property + wxml image 分支 + `.mdv__svg` 样式 |

**双文件纪律**：`.ts` + `.js` 必须同步，DevTools 只跑 `.js`，`.ts` 是文档源。

### Step 8 · 同步 + 验证

```bash
# 1. sync-catalog（catalog.v1.json → catalog.js）
/Users/conrad/.workbuddy/binaries/node/versions/22.22.2/bin/node scripts/sync-catalog.js

# 2. validate-catalog（AJV 校验）
/Users/conrad/.workbuddy/binaries/node/versions/22.22.2/bin/node scripts/validate-catalog.js data/catalog.v1.json

# 3. node --check 所有改过的 .js
for f in miniprogram/utils/catalog-adapter.js miniprogram/pages/library/library.js \
         miniprogram/pages/favorites/favorites.js miniprogram/pages/detail/detail.js \
         miniprogram/components/mini-drink-visual/mini-drink-visual.js; do
  /Users/conrad/.workbuddy/binaries/node/versions/22.22.2/bin/node --check "$f"
done

# 4. 端到端 adapter 透传验证
/Users/conrad/.workbuddy/binaries/node/versions/22.22.2/bin/node -e "
const { buildDrinks } = require('./miniprogram/utils/catalog-adapter.js');
const catalog = require('./miniprogram/data/catalog.js');
const drinks = buildDrinks(catalog);
const withVisual = drinks.filter(d => d.visual).length;
console.log('有 visual 的:', withVisual + '/' + drinks.length);
"
```

---

## Part C · 关键决策点与红线

### C1. vtracer 参数（不可调）

| 参数 | 值 | 理由 |
|---|---|---|
| `colorPrecision` | **4** | 16 色，体积-质量甜点区（25.9 KB → optimize 后 13.3 KB，4% 像素差异） |
| `layerDifference` | 5 | 层合并阈值 |
| `optimize` | true（SVGO Default + multipass 5） | 再压 50% 体积 |

**红线**：
- ❌ 不允许 `colorPrecision > 6`（体积爆炸到 116 KB/张）
- ❌ 不允许 `colorPrecision < 3`（质量崩坏，8.5% 像素差异）
- ✅ 复杂酒（Mai Tai/Mint Julep 等 8 张）若不满意可**单独** prec=6 精修，不影响其余

### C2. ID 桥接

- **主桥**：`enName`（README 的 Cocktail 英文名 → catalog.identity.enName）
- **别名兜底**：`aliasMap`（在 `embed-svg.js` 里硬编码）
  ```js
  const ALIAS = {
    'Hemingway Special': 'Hemingway Daiquiri',
    // 新增别名在这里补
  };
  ```
- **预期**：49/50 直接命中是正常，1 个别名需要手动补

### C3. 双事实源（visual + liquid）

- **visual.assetPath** 是主（存在则用 SVG 渲染）
- **presentation.liquid** 是兜底（SVG 加载失败时回落 CSS 渐变）
- **schema 描述写明这条降级链**（`drinks.schema.v1.json` 的 Presentation.visual.description）
- **adapter 实现**：`<image wx:if="{{visual}}">` + `<view wx:else class="hero__glass">`

### C4. 命名规范（不可变）

| 阶段 | 命名 |
|---|---|
| Batch 源图 | `batch{XX}_{theme}_PASS.png` |
| 切图中间产物 | `b{XX}_r{R}c{C}__{ID}_{slug}.png` |
| 最终 SVG | `cocktail_{ID}_{slug}.svg` |
| JSON assetPath | `/assets/cocktails/cocktail_{ID}_{slug}.svg` |

**Slug 规则**：全小写、空格→`_`、去撇号重音、不用中文。

### C5. 微信小程序 SVG 渲染红线

- ❌ **不用 base64 data URI**（Android 微信 8.0.52 不渲染，版本碎片化）
- ❌ **不内联 `<svg>` 标签**（WXML 不是 HTML）
- ✅ **用本地 `.svg` 文件 + `<image src="/assets/...">`**（官方标准做法，发版零障碍）

### C6. 归一化算法红线

- ✅ **纯 JS 解析 path 坐标**（避开 resvg native OOM）
- ✅ **内容最大维度占画布 80%**（视觉一致 + 留呼吸感）
- ✅ **viewBox 设内容中心正方形**（统一取景框）
- ❌ **不强制覆写**杯型特征（竖长杯窄高是正常的）

---

## Part D · 验收清单

每次新增酒单跑完后，逐项打勾：

- [ ] **切分**：N 张 crop 全部对位（抽样 6 张目视）
- [ ] **矢量化**：N 个 SVG 产出，总体积 < 1 MB（50 张预算 0.71 MB）
- [ ] **去背景**：3 张抽查四角 alpha=0、中心 alpha=255
- [ ] **归一化**：viewBox 统一为内容中心正方形，缩放因子 0.9~1.27
- [ ] **嵌入 JSON**：catalog.v1.json N/N 有 visual.assetPath
- [ ] **schema**：drinks.schema.v1.json 的 Presentation.visual 定义存在
- [ ] **validate-catalog**：`valid (N drinks)`
- [ ] **sync-catalog**：catalog.js 同步成功
- [ ] **node --check**：所有改过的 .js 通过
- [ ] **端到端 adapter**：`buildDrinks(catalog)` 返回 N/N 有 visual
- [ ] **别名兜底**：aliasMap 里的别名全部命中
- [ ] **真机/DevTools**：detail Hero + library/favorites 小图标 SVG 显示正常
- [ ] **归一化效果**：列表小图标大小一致、居中、无飘移

---

## Part E · 产物目录结构

```
pipeline/cocktail-asset/
├── SOP.md                       # 本文件（标准化操作手册）
├── ROADMAP.md                   # 管线全景（背景/四阶段/选型/节奏）
├── scripts/
│   ├── slice-batch.js           # Step 2 切分
│   ├── vectorize.js             # Step 3 单图矢量化（调试用）
│   ├── vectorize-batch.js       # Step 3 批量矢量化
│   ├── compare.js               # Step 3 像素差异对比
│   ├── remove-bg.js             # Step 4 去背景
│   ├── normalize.js             # Step 5 归一化
│   └── embed-svg.js             # Step 6 嵌入 JSON + 拷贝资产
├── input/{date}/                # 用户给的 .zip 解压产物
│   ├── README.md
│   └── source-batches/*.png
├── output/
│   ├── crops/                   # Step 2 产物（单杯 PNG）
│   └── svg/                     # Step 3-5 产物（归一化 SVG）
├── backup/                      # catalog.v1.json 改动前备份
└── evidence/                    # 每次执行的证据
    ├── phase-1-slice.md
    ├── phase-2-vectorize.md
    ├── phase-3-embed.md
    └── phase-4-render.md

miniprogram/
├── assets/cocktails/*.svg       # Step 6 拷贝过来的最终资产
└── data/
    ├── catalog.v1.json          # 源数据（含 visual.assetPath）
    └── catalog.js               # sync-catalog 同步副本
```

---

## Part F · 脚本一览

| 脚本 | 阶段 | 输入 | 输出 | 关键参数 |
|---|---|---|---|---|
| `slice-batch.js` | Step 2 | `input/{date}/source-batches/*.png` + README | `output/crops/b{XX}_r{R}c{C}__{ID}_{slug}.png` | cols×rows 解析（README `3×2` = 3 列 × 2 行） |
| `vectorize-batch.js` | Step 3 | `output/crops/*.png` | `output/svg/cocktail_{ID}_{slug}.svg` | colorPrecision=4, layerDiff=5, optimize=true |
| `compare.js` | Step 3 | 源 PNG + SVG | 像素差异 % | resvg 渲染 + jimp 像素对比 |
| `remove-bg.js` | Step 4 | `output/svg/*.svg` | 覆盖原文件 | 删 `M0 0h{W}v{H}H0Z` 全画布矩形 |
| `normalize.js` | Step 5 | `output/svg/*.svg` | 覆盖原文件 | 内容最大维度占画布 80%，viewBox 内容中心正方形 |
| `embed-svg.js` | Step 6 | `output/svg/*.svg` + `data/catalog.v1.json` | 拷贝 SVG 到 `miniprogram/assets/cocktails/` + 写 visual.assetPath | aliasMap 别名兜底 |

---

## Part G · 历史复盘（首跑经验）

### 2026-08-13 首次跑通 50 杯

**关键 bug 与解法**：

| Bug | 根因 | 解法 |
|---|---|---|
| 切图混杯 | `3×2` 解析为 rows=3, cols=2（实际是 cols=3, rows=2） | 看 Slot 编排 R1C1, R1C2, R1C3 横排 → 3 列；修正解析 |
| resvg native OOM（Exit 137） | Rust 内存不归 V8 GC，批量渲染 50 个累积不释放 | 改纯 JS 解析 path 坐标算 bbox，彻底避开 native |
| 内联 SVG 体积爆 | prec=6 单张 116 KB，50 张 2.6 MB | prec=4 + optimize，50 张 0.71 MB |
| Android 微信不渲染 base64 SVG | 版本碎片化（未文档化私有行为） | 改本地 `.svg` 文件 + `<image src="/assets/...">` |
| 深色主题按钮边界糊 | `--white` 是 `#2C3136` 不是真白，次按钮「白底+弱描边」跟底色同色 | 三重定义：背景色差 + 2rpx 加粗描边 + box-shadow |
| iOS bounce 黑底断层 | `overscroll-behavior` 真机支持不全 | body 加 `background-color: var(--cream)` + cta-spacer 加大到 240rpx |
| 小图标位置不齐 | AI 生图杯子位置随机 | normalize.js 统一 viewBox 居中 |

**核心认知**（已教学给 Conrad）：
- 「精致」=「统一」，不是「单个图逼真」
- 竞品靠花钱买统一规格，我们用代码写死规则零成本获得
- AI 生图能做一张好图、做不了统一图标（归一化是必须的）
