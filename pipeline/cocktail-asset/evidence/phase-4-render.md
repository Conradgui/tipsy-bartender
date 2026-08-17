# Phase 4 · S4 落小程序执行记录

**状态**：✅ 第一步完成（数据→界面显示链路打通），待真机验证 + 包体评估  
**日期**：2026-08-13

---

## 一、关键技术事实（WebSearch 查证）

微信小程序 WXML **不是 HTML，不支持内联 `<svg>` 标签**，只能用 `<image>` 组件。`<image>` 显示 SVG 三方式：

| 方式 | 稳定性 |
|---|---|
| 本地 `.svg` 文件 | ✅ 官方支持、稳定 |
| base64 data URI | ❌ 版本碎片化（iOS 微信 8.0.45 可见、Android 8.0.52 不渲染，未文档化私有行为） |
| 网络 URL | ❌ 需后端（零后端不可行） |

**纠正 Conrad 误解**：「打包发版 → 文件路径不现实 → 走内联」推理链是反的——小程序**就是**打包本地文件发版的，本地路径引用是官方标准做法；内联 base64 才是绕过打包的非常规做法。

## 二、最终方案（Conrad 拍板）

1. **数据层**：`catalog.v1.json` 每杯 `presentation.visual.assetPath` 存**包内相对路径**（`/assets/cocktails/cocktail_07_negroni.svg`），不做内联字符串——「嵌入连接」。
2. **资产层**：SVG 抽成 `miniprogram/assets/cocktails/*.svg` 本地文件（50 个）。
3. **渲染层**：全量替换——detail Hero + library/favorites 小图标都用 `<image>` 渲染 SVG。
4. **背景**：去背景透明底（删除浅米背景矩形 path）。

## 三、去背景（S2.5）

- 背景 path 特征：`<path fill="#fbf7ef" d="M0 0h{W}v{H}H0Z">`（覆盖全画布矩形，尺寸随 batch：512/443/362×543）。
- 脚本 `remove-bg.js`：精确删除这类背景矩形，保留杯子内部高光（path 2/3 浅米色坐标在画布中央）。
- 验证：3 张抽查 resvg 转 PNG，四角 alpha=0（透明）、中心 alpha=255（杯子保留）。

## 四、改动清单

### 数据层
| 文件 | 改动 |
|---|---|
| `data/catalog.v1.json` | visual 内联 svg → `assetPath` 路径引用，catalogVersion 2026-08-13 |
| `data/drinks.schema.v1.json` | Presentation.visual：`required:["svg"]` → `["assetPath"]` |
| `miniprogram/assets/cocktails/` | 50 个透明底 SVG 文件 |

### 渲染层（双文件纪律 .ts+.js）
| 文件 | 改动 |
|---|---|
| `utils/catalog-adapter.ts/.js` | adaptDrink 透传 `visual`（pres.visual.assetPath） |
| `utils/drinks.ts` | Drink 接口加 `visual: string` |
| `pages/library/*.ts/.js/.wxml` | drinkVM 透传 visual + 组件传 assetPath |
| `pages/favorites/*.ts/.js/.wxml` | 同上 |
| `pages/detail/*.ts/.js/.wxml/.wxss` | Hero 加 `<image wx:if="{{visual}}">` 分支 + `.hero__svg` 样式 |
| `components/mini-drink-visual/*` | 加 assetPath property + wxml image 分支 + `.mdv__svg` 样式 |

## 五、验证结果

| 项 | 结果 |
|---|---|
| sync-catalog | ✅ 50 杯同步到 catalog.js |
| node --check（5 个 .js） | ✅ 全通过 |
| validate-catalog | ✅ valid (50 drinks) |
| 端到端 adapter | ✅ 50/50 有 visual；negroni → `/assets/cocktails/cocktail_07_negroni.svg` |
| 别名 | ✅ hemingway → `cocktail_30_hemingway_special.svg` |
| 资产文件 | ✅ assets/cocktails 50 个 SVG |

## 六、下一步（S4 第二步 + 待办）

1. **真机/DevTools 验证**（需 Conrad）：在微信开发者工具里看 detail Hero 和 library/favorites 小图标是否正常显示透明底 SVG。
2. **包体评估**：0.71 MB SVG 文件 + catalog.js 207 KB，需 DevTools 查看主包是否逼近/超 2 MB；若超则走分包。
3. **小图标尺寸调优**：`.mdv__svg` 当前 72rpx，真机看效果后可能微调。

## 七、产物清单

```
pipeline/cocktail-asset/
├── scripts/
│   ├── slice-batch.js / vectorize.js / vectorize-batch.js / compare.js
│   ├── remove-bg.js              # S2.5 去背景
│   └── embed-svg.js              # S3/S4 拷贝资产 + assetPath 引用
├── backup/catalog.v1.json.bak-20260813
├── output/{crops,svg}/
└── evidence/phase-{1..4}.md

miniprogram/
├── assets/cocktails/*.svg        # 50 个透明底 SVG
└── data/catalog.js               # 同步副本（含 visual.assetPath）
```