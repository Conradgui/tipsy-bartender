# Phase 3 · S3 嵌入 JSON 执行记录

**状态**：✅ 完成  
**日期**：2026-08-13  
**脚本**：`pipeline/cocktail-asset/scripts/embed-svg.js`

---

## 一、目标

把 S2 的 50 个 SVG 内联进 `data/catalog.v1.json` 每杯的 `presentation.visual`，实现「图标 + 信息 + 名称」的绑定集成（Conrad 的核心诉求）。

---

## 二、字段设计（Conrad 拍板：svg + 来源追溯）

```json
"presentation": {
  "liquid": "bitter",          // 保留，SVG 加载失败时兜底
  "colorHex": null,
  "quickFacts": [...],
  "servingTempC": 4,
  "glassVolumeMl": null,
  "visual": {                   // 新增
    "svg": "<svg xmlns=...>...</svg>",
    "sourceBatch": "01",
    "sourceSlot": "r1c1",
    "generatedAt": "2026-08-13"
  }
}
```

- `svg`：完整 SVG 字符串（含 `<svg xmlns viewBox>`），内联资产
- `sourceBatch` / `sourceSlot` / `generatedAt`：来源追溯（某杯重做可定位源图）
- 不放 `vectorizer` / `params`（工具实现细节，非数据契约）

---

## 三、匹配桥（关键前置）

README 的「两位数字 ID」≠ catalog 的 `identity.id`（slug），需**英文名 enName 桥接**：

- README 数字 ID → Cocktail 英文名 → catalog `identity.enName` → drink
- 校验结果：**49/50 直接匹配，1 个别名**
  - README `Hemingway Special` = catalog `Hemingway Daiquiri`（海明威代基里，别名）
  - 脚本内 `ALIAS` 映射兜底

---

## 四、schema 改动

- 文件：`data/drinks.schema.v1.json`（**真正的 runtime schema**，非 docs 下的 proposed）
- 改动：`Presentation` 加 `visual` 字段定义（`additionalProperties:false` 必须声明）
- 约束：`visual` 为 object，`required: ["svg"]`，`svg` 为 string minLength 1

### 版本决策

| 项 | 决策 | 理由 |
|---|---|---|
| schemaVersion | **保持 1** | visual 是向后兼容的 Tier-2 可选字段，非破坏性结构变更 |
| catalogVersion | **bump 到 2026-08-13** | 数据版本更新（新增视觉资产） |

---

## 五、结果数据

| 项 | 值 |
|---|---|
| 嵌入 | 50/50 杯 |
| catalog 体积 | 202 KB → **941.4 KB**（+ 0.71 MB SVG） |
| 校验 | `validate-catalog` ✅ valid (50 drinks) |
| 备份 | `pipeline/cocktail-asset/backup/catalog.v1.json.bak-20260813` |

### 抽查（Negroni）

- `visual` 键：`svg` / `sourceBatch` / `sourceSlot` / `generatedAt` ✅
- `sourceBatch: "01"` / `sourceSlot: "r1c1"` ✅
- `svg` 头部：`<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512">` ✅
- `liquid: "bitter"` 保留作兜底 ✅

---

## 六、产物清单

```
pipeline/cocktail-asset/
├── scripts/
│   ├── slice-batch.js          # S1 切分
│   ├── vectorize.js            # S2 矢量化
│   ├── vectorize-batch.js      # S2 批量
│   ├── compare.js              # S2 质量校验
│   └── embed-svg.js            # S3 嵌入（本阶段）
├── backup/
│   └── catalog.v1.json.bak-20260813   # 改前备份
├── output/
│   ├── crops/                  # 50 张单杯 PNG（9 MB）
│   └── svg/                    # 50 个 SVG（0.71 MB）
└── evidence/
    ├── phase-1-slice.md
    ├── phase-2-vectorize.md
    └── phase-3-embed.md        # 本文件
```

改动的外部文件：
- `data/catalog.v1.json`（50 杯加 visual + catalogVersion 2026-08-13）
- `data/drinks.schema.v1.json`（Presentation 加 visual 定义）

---

## 七、下一步（S4 落小程序）

⚠️ **sync-catalog 尚未跑**（刻意推迟）——catalog.v1.json 已就绪，但同步到 `miniprogram/data/catalog.js` 会让包体 +0.71 MB，且页面还不会渲染 visual。应与 adapter 改造一起做，避免半途状态。

S4 范围：
1. `sync-catalog` 同步 catalog.js
2. `catalog-adapter` 认识 `visual` 字段（透传）
3. `mini-drink-visual` 组件加渲染分支：visual 存在 → 渲染 SVG（`<image src="data:image/svg+xml,...">` 或内联）；否则回落 liquid 渐变
4. 包体方案：0.71 MB SVG 走分包/云函数（主包 2 MB 限制）

### 关键风险（已向 Conrad 讲清）
- 双事实源：`visual.svg` 主 + `liquid` 兜底，规则「visual 优先」—— 已在 schema 描述里写明
- 包体：0.91 MB catalog + 主包代码，需分包/云函数