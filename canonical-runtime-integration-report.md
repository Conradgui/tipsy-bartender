# Canonical Runtime Integration (CRI) — 交付报告

> 阶段目标：将 `data/catalog.v1.json` 设为小程序酒品数据的**唯一上游事实源**，通过 Runtime Adapter 输出 Legacy `Drink` 结构，保证 UI / 交互 / 收藏 / 行为数据**无预期变化**；完成后停止手工双写 catalog + `drinks.ts` 内联数据。
> 状态：**Implementation Complete / Pending DevTools Runtime Verification**（Node + Mock 级 27/27 全绿；真实设备验收见 §8）。

---

## 1. 实际修改 / 新建文件

### 新建（NEW）
| 文件 | 作用 |
|---|---|
| `miniprogram/utils/catalog-adapter.ts` | Canonical→Legacy 运行时适配器（源 + 类型） |
| `miniprogram/utils/catalog-adapter.js` | 上述 CommonJS 运行时副件（mini-program 实际加载） |
| `miniprogram/utils/drinks-fallback.ts` | Legacy 8 杯只读快照（冻结 fallback） |
| `miniprogram/utils/drinks-fallback.js` | 上述 CommonJS 副件 |
| `scripts/sync-catalog.js` | 单向同步 `data/` → `miniprogram/data/`，含 AJV 校验闸门 |
| `scripts/run-cri-tests.js` | CRI 测试套件（7 类 27 项） |
| `miniprogram/data/catalog.v1.json` | 由 `data/catalog.v1.json` 单向同步生成的包内副本 |
| `miniprogram/data/ingredient-catalog.v1.json` | 由 `data/ingredient-catalog.v1.json` 同步生成的包内副本 |

### 改写（MODIFIED）
| 文件 | 改动 |
|---|---|
| `miniprogram/utils/drinks.ts` | 移除全部 8 杯内联数据，改为加载链 `import { buildDrinks }` + `import { FALLBACK_DRINKS }`；保留全部导出 surface（DRINKS / getDrinkById / DISCOVERY_COLLECTIONS / BASE_SPIRITS / buildInsight / deriveLead / Drink / TasteInsight） |
| `miniprogram/utils/drinks.js` | 同上 CommonJS 镜像 |
| `package.json` | 新增 scripts：`validate` / `sync:catalog` / `test:cri` |
| `scripts/run-tests.js` | 修正 C.1A 套件 2 处已过时断言（`C1A-APPROVED-GATE-2`、`C1A-ROLLBACK-2`），标注 `[CRI]` 前缀以反映有意解除的旧隔离约束 |

### 未触碰（UNTOUCHED）
- `miniprogram/utils/storage.ts` / `.js`、`miniprogram/utils/behavior.ts` / `.js`（收藏与行为系统零改动）
- 全部 5 个页面（`discover` / `detail` / `filter` / `library` / `favorites`）及 4 个组件
- 事件信封、`makeComplete` 幂等、`presentationId` / `navigationEntryId` / `mixingSessionId` 等 ID 生成逻辑

---

## 2. 数据加载链（Data Loading Chain）

```
data/catalog.v1.json                ← 唯一手写事实源（包外，git 追踪）
        │  npm run sync:catalog（单向 + AJV 闸门）
        ▼
miniprogram/data/catalog.v1.json    ← 包内副本（运行时 require 可达）
        │  loadCatalogOrNull()  require('../data/catalog.v1.json')
        ▼
canonicalGuard(catalog)             ← 拒 draft / 重复 id / 缺关键字段
        ▼
catalog-adapter.adaptDrink()        ← Canonical → Legacy Drink
        ▼
legacyGuard(drink)                  ← 拒缺 id/name/baseSpirit/glass/liquid/flavor五维/recipe/steps/collection
        ▼
DRINKS : Drink[]                    ← 5 屏消费的既有结构
        ▲
        │  任意环节失败 / 副本缺失 / 全 draft
        └── FALLBACK_DRINKS（drinks-fallback.ts，8 杯 Legacy 快照，不得静默返空）
```

- **单一事实源**：`data/catalog.v1.json`。改数据 → 跑 `npm run sync:catalog` → 副本更新 → 重新构建小程序。
- **失败安全**：catalog 损坏 / 副本缺失 / guard 拒绝 → 自动回退 `FALLBACK_DRINKS`（仍是 8 杯，ID 与现有收藏 / 行为完全对齐），**不静默返空**。

---

## 3. Guard · Adapter · Fallback 说明

### 3.1 Canonical Guard（`canonicalGuard`）
- 拒 `drinks` 缺失 / 为空；
- 拒非 `approved` 状态（`provenance.reviewStatus !== 'approved'`，draft / needsReview 一律挡在 runtime 外）；
- 拒重复 `identity.id`；
- 拒缺 `primaryBaseSpirit` / `glass` / `recipe.ingredients` / `recipe.steps` / 五维 sensoryProfile 非数值 / 空 `desiredStates` / 不完整 `content` / 空 `collectionIds`。
- **刻意不引入 AJV 进 runtime**（小程序包体积与依赖约束）；完整 AJV 13 项校验仍留在 `scripts/validate-catalog.js` + `sync-catalog.js` 闸门。

### 3.2 Adapter（`adaptDrink`）
确定性映射规则（移植自 C.1A Node Adapter）：
- `id` / `name` / `enName` / `category` 原样；
- `primaryBaseSpirit` → 中文（`gin`→金酒 … `sake`→清酒）；
- `glass` 原样；`liquid` = `presentation.liquid` 缺失时按杯型兜底（highball/collins→citrus，rocks→classic，coupe→berry）；
- **flavor 五维**：`sourness/sweetness/bitterness/alcoholIntensity/refreshment` → `酸/甜/苦/烈/清爽`，等级 `1-2→弱 / 3→中 / 4-5→强`，**禁写 轻柔/适中/浓烈**（CRI-ADAPTER-2 已验证）；
- `moodTags`：**旧 6 标签映射**（`relax`→放松 / `happy`→开心 / `lively`→社交 / `quiet`→独处；`微醺`/`治愈` 不出现）—— 与 Discover 页 `MOODS` + `moodTags.indexOf(mood)` 匹配逻辑对齐，**不用** C.1A 的 4 标签（热闹/安静）映射，避免破坏 4/6 按钮匹配；
- `quickFacts` 原样复制；`summary/reasons/story/altText` 直取；
- `scenarios` → 中文场景；`recipe`（`name`+`amount`，含 `0.5 piece→半个`、`to_top_up→补满`）、`steps` 原样；
- `collectionIds[0]` → `collection`（映射 经典入门 / 微醺不醉 / 便利店5分钟）。

### 3.3 Legacy Guard（`legacyGuard`）
- 拒 `id/name/baseSpirit/glass/liquid` 缺失；
- 拒 `flavor` 五维任一非 `弱/中/强`；
- 拒 `recipe` / `steps` 为空；
- 拒 `collection` 为空。
- 双闸目的：catalog 合法但 adapter 映射逻辑回归时，仍不把坏数据喂给 UI。

### 3.4 Fallback（`drinks-fallback`）
- 8 杯 Legacy 数据原样冻结（含 C.1A 前的 `whiskey-highball[放松,微醺]`、`sake-sour[治愈,独处]` 原文 moodTags）；
- 仅作为只读快照，供加载链失败时回退；**适配器 / fallback 均不 require `storage` / `behavior`**，与收藏 / 行为系统物理隔离。

---

## 4. 测试结果

### 4.1 CRI 测试套件（`npm run test:cri`）— 27/27 PASS
| 类 | 项 | 结论 |
|---|---|---|
| CRI-DATA | 1–2 | AJV 13 项结构+语义校验通过；8 杯且全部 `approved` |
| CRI-ADAPTER | 1–9 | 输出 8 杯；flavor 仅 弱/中/强；content 完整；recipe/steps 非空；moodTags 仅旧 6 标签子集（无 微醺/治愈）；配料名+`0.5→半个`+`45ml`(mojito)；清酒 `60ml`(sake-sour)；`to_top_up→补满`(whiskey-highball)；collection 分布 **3/3/2** |
| CRI-GUARD | 1–4 | canonicalGuard 拒 draft / 拒重复 id；legacyGuard 通过合法杯 / 拒缺字段杯 |
| CRI-PARITY | 1–3 | adapter ID 集 == catalog ID 集；adapter ID 集 == fallback ID 集（收藏/行为按 id 仍命中）；collection 分布一致 |
| CRI-STORAGE | 1–3 | adapter 不引用 storage/behavior；fallback 不引用；storage/behavior 文件未动 |
| CRI-FALLBACK | 1–4 | `null` / 空 / 结构损坏 / 全 draft → 均回退 8 杯 |
| CRI-RUNTIME | 1–2 | 三个 `.js` `node --check` 通过（TS/JS 同步）；同步副本经 `buildDrinks` 产出 8 杯且 ID == catalog |

### 4.2 C.1A 回归套件（`node scripts/run-tests.js`）— 27/27 PASS
- 含 2 处断言修正（`[CRI]` 前缀）：原隔离约束已被 CRI 有意解除，现验证 catalog 已作为 `approved` 单一事实源存在、runtime 合法含 副本+adapter+fallback+loader。

### 4.3 端到端 require 验证（Node 模拟 mini-program require）
- `require('./drinks.js').DRINKS.length === 8`；
- 加载链真实命中 synced catalog（`whiskey-highball.moodTags === ["放松"]`，`微醺` 已按 C.1A 设计丢弃；`sake-sour` 无 `治愈`）；
- mojito `recipe[0]` = `白朗姆 45 ml`、flavor = `酸中/甜中/苦弱/烈弱/清爽强`（catalog 值，非 fallback 旧值）；
- 三个 `.js` `node --check` 全过。

---

## 5. Catalog 与 Runtime ID 对比

| 来源 | 顺序（id） | 数量 |
|---|---|---|
| `data/catalog.v1.json`（事实源） | whiskey-sour, gin-tonic, mojito, cosmopolitan, old-fashioned, tom-collins, whiskey-highball, sake-sour | 8 |
| `miniprogram/data/catalog.v1.json`（副本） | 同上 | 8 |
| Runtime `DRINKS`（adapter 输出） | 同上 | 8 |
| `FALLBACK_DRINKS`（快照） | 同上 | 8 |

- **ID 集合完全一致**（8 个），顺序一致 → 既有收藏（按 `id` 存储）、行为事件（`favorite_add` / `make_complete` 等）、`repeatMakeCount` 全部继续命中，无孤儿数据。
- **内容差异属设计内变更（非回归）**，见 §7。

---

## 6. Storage 零迁移证明

- `storage.ts` / `storage.js`、`behavior.ts` / `behavior.js` **文件未修改**（CRI-STORAGE-3）；
- `catalog-adapter` 与 `drinks-fallback` **不 import** `storage` / `behavior`（CRI-STORAGE-1/2）→ 适配器与用户数据物理隔离；
- `drinks.js` 仍仅通过既有 `buildInsight()` 读取 `getFavorites()` / `getMakeCompleteCount()`（与 CRI 前一致），未新增任何 `wx` 存储调用；
- 收藏键 `FAV_KEY`、事件信封（`eventId`/`sessionId`/`timestamp`/`correlationId`）、`presentationId` / `navigationEntryId` / `mixingSessionId` 生成逻辑**全部不变**；
- **结论**：升级到 CRI 后，用户既有收藏与行为数据无需任何迁移，冷启动即继续生效。

---

## 7. 已知风险 / 设计内差异

### 7.1 设计内内容差异（非回归，属 C.1A 既定决策）
| 酒款 | catalog / runtime 现値 | 旧 fallback 值 | 性质 |
|---|---|---|---|
| mojito | 白朗姆 45 ml | 50 ml | C.1A 证据校正 |
| old-fashioned | 威士忌 | 波本威士忌 | C.1A 证据校正（IBA 45ml 威士忌） |
| whiskey-highball | moodTags `["放松"]` | `["放松","微醺"]` | C.1A 弃用 `微醺` 标签 |
| sake-sour | moodTags `["放松","独处"]` | `["治愈","独处"]` | C.1A 弃用 `治愈` 标签 |

> 上述差异已通过 CRI-ADAPTER-5 / CRI-PARITY 验证，且 ID 不变，不影响收藏/行为命中。

### 7.2 运行期风险
1. **副本需随源同步**：`miniprogram/data/catalog.v1.json` 是单向生成副本。若改 `data/catalog.v1.json` 后**未跑 `npm run sync:catalog`**，runtime 会用旧副本（仍是 8 杯，但内容滞后）。→ 已写入 `package.json` script，建议后续接 pre-build 钩子。
2. **副本必须进包**：`require('../data/catalog.v1.json')` 在微信开发者工具 / 真机与 Node 机制一致（json require 允许）。若项目配置误将 `data/` 排除上传，会静默回退 fallback（仍 8 杯但恒为旧快照）。→ DevTools 验收须确认「改 catalog 后 runtime 反映新值」。
3. **TS 类型检查**：本环境仅对 `.js` 跑 `node --check`，未跑 `tsc`。WeChat 构建自身做 TS 编译，属用户 DevTools 验收步骤。
4. **Fallback 含弃用标签**：fallback 的 `whiskey-highball[微醺]` 仅在回退路径生效；一旦 catalog 正常加载，UI 绝不显示 `微醺`。回退属异常态，不影响正常态一致性。

---

## 8. 用户 DevTools 运行时验收清单（Runtime Acceptance Checklist）

> ⚠️ 以下为**真实设备验收项**；Node / Mock 证据**不等同** Runtime Verified。请在微信开发者工具以 `touristappid` 打开 `miniprogram/` 逐条确认，控制台**无红色错误**。

**数据 / 发现**
- [ ] 发现页渲染 8 张卡片；「今晚这一杯」推荐正常出图（程序化 Hero 渐变）。
- [ ] 收藏 / 资料库 / 收藏三屏计数与 8 杯一致，无硬编码旧值。
- [ ] 资料库 3 个合集：经典入门 3 / 微醺不醉 3 / 便利店5分钟 2。

**详情 / 风味 / 配方**
- [ ] 任意 8 个 id 详情页可开；flavor 五维仅显示 弱/中/强。
- [ ] mojito 配方首行 `白朗姆 45 ml`；old-fashioned 基酒 `威士忌`（非波本）。
- [ ] Prep Sheet 打开，steps 渲染完整；「直接做」进调制流程正常。

**交互 / 行为（Phase B/C 既有，确认无回归）**
- [ ] Hero B+ Cold Mode Quick Preference Sheet（冷用户：未调成且收藏<2）可开，Mood 6 选 1 + Feel 3 选 1 → 原地刷新候选。
- [ ] 收藏心形 toggle 持久化；收藏洞察卡随收藏更新。
- [ ] 调制流程 `make_start` → `make_complete` 正常，调成次数 +1（会话内幂等）。
- [ ] Filter → Library 正确传递筛选条件（Phase B/C ISS-02 修复）。

**控制台**
- [ ] 无任何红色报错；DRINKS 长度 8。

---

## 9. 下一阶段 Expansion Readiness

CRI 已把「加酒」成本降到最低：

1. **Coverage-Gap Expansion Batch 01**：在 `data/catalog.v1.json` 追加 `approved` 酒款（沿用 C.1A 研究 + 用户指定来源层级：IBA 经典 / Punch Drink 新兴 / Liquor.com 补充）→ `npm run validate` → `npm run sync:catalog` → 重建。Runtime 经 adapter **自动包含**，无需改 UI / 交互代码。
2. **Coverage Audit**：确认合集分布、基酒覆盖、风味带宽无空洞。
3. **扩到 ~20–30 杯**：重复 Batch 流程。
4. **C.1B**：目录 / 资料库增强（须另行授权）。
5. **Phase D（Recommendation）**：**仍 NOT APPROVED**，禁止实现 Ranking / Warm Hero / Preference Profile 计算。

> **STOP**：本报告为 CRI 唯一交付物。不自动进入 Coverage-Gap Expansion；后续阶段须用户另行授权。

---

*生成时间：2026-07-14 · 测试基线：CRI 27/27 + C.1A 27/27（Node/Mock 级）· 真实设备验收见 §8*
