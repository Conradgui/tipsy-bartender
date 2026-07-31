# 调酒灵感小程序 · Utils 工具层 & Data 数据层审计报告

- **审计目标**：`miniprogram/utils/` 全部工具文件 + `miniprogram/data/` 全部 JSON
- **审计范围**：v3.2.6 冻结稿（原生小程序 + TypeScript）
- **审计方式**：对 `miniprogram/` 下源码**只读**核对；本报告仅写入 `audit/` 路径，未修改任何业务文件
- **审计日期**：2026-07-14
- **结论概要**：工具层整体契约良好（storage / behavior 信封 / 数据同步主体正确），但发现 **1 个 P1 级行为统计双计 bug**、**1 个 P1 级 mood 标签 taxonomy 漂移（心情发现静默失效）**、若干 P2 级数据漂移与脆弱契约。ISS-01（recPool 硬编码 6/8）**已修复**；§G.31 filter import **当前无缺陷**。

---

## 一、严重问题（P0 / P1）

### P1-1 · `make_complete` 行为统计被重复 +1（数据双计）

**位置**
- `pages/detail/detail.ts:174` `incrementMakeComplete(id);`
- `pages/detail/detail.ts:176` `recordEvent({ type: 'make_complete', drinkId: id, ... })`
- `utils/behavior.ts:312-314`（recordEvent 的 switch 内 `case 'make_complete'` 再次 `current.makeCompleteCount += 1`）
- `utils/behavior.ts:278-285`（`incrementMakeComplete` 自身也 `makeCompleteCount += 1`）

**现象**：一次调制完成会同时走两条加分路径——`incrementMakeComplete` 与 `recordEvent` 的 `make_complete` 分支——导致 `makeCompleteCount` **每完成一杯 +2**，而详情页展示文案按 `before + 1` 计算（`detail.ts:177`），造成：

1. 行为存储里的 `makeCompleteCount` 被悄悄放大 2 倍；
2. 页面显示「第 N 次调这杯」与存储实际值错位（显示比真实存储少 1）；
3. `utils/drinks.ts:buildInsight()` 的 `established` 判定（依赖 `getMakeCompleteCount`）与 discover 的 `pickMatchCopy({made})`「很适合今晚」文案受影响，口味洞察触发阈值被扭曲。

**根因**：`makeCompleteCount` 的「单一事实源」被破坏——既有专用的 `incrementMakeComplete` API，又有 `recordEvent` 内的隐式加分，二者并存必双计。

**建议（二选一）**：
- 方案 A（推荐）：删除 `detail.ts:174` 的 `incrementMakeComplete(id)`，让 `recordEvent({type:'make_complete'})` 成为唯一加分点；`detail.ts:173/177` 的 `before/after` 改为由 `getMakeCompleteCount(id)` 在 `recordEvent` 前后各取一次。
- 方案 B：从 `recordEvent` 的 `make_complete` 分支移除加分，保留 `incrementMakeComplete` 为唯一出口。
- 无论哪种，必须保证**全局只有一条路径 credit `makeCompleteCount`**。

---

### P1-2 · Mood 标签 taxonomy 漂移：Discover 暴露「微醺 / 治愈」，canonical 数据永不含 → 2/6 心情按钮静默失效

**位置**
- UI 标签：`pages/discover/discover.ts:34-41` `MOODS` = 放松 / 开心 / **微醺** / 社交 / 独处 / **治愈**（6 个）
- canonical 映射：`utils/catalog-adapter.ts:54` `MOOD_LABEL` = `{relax:放松, happy:开心, lively:社交, quiet:独处}`（仅 4 个，`微醺/治愈` 显式 deprecated）
- 映射逻辑：`utils/catalog-adapter.ts:187` `moodTags = desiredStates.map(s => MOOD_LABEL[s]).filter(Boolean)` → **canonical `moodTags` 集合恒为 {放松, 独处, 社交, 开心}**
- 匹配逻辑：`pages/discover/discover.ts:197 / 220 / 263` `d.moodTags.indexOf(mood) >= 0`

**现象**：用户点击「微醺」或「治愈」按钮时，`generateForMood` 的 `candidates` 对全部 canonical 酒都为空（`discover.ts:199` 兜底为整池 `pool`），页面**静默返回一杯按 `recIndex+1` 轮转的普通推荐**，而非心情匹配结果。即 6 个心情按钮中有 2 个（1/3）在 canonical 数据下"假装工作"。

**更严重的漂移**：`utils/drinks-fallback.ts:219`（whiskey-highball `moodTags:['放松','微醺']`）与 `:249`（sake-sour `moodTags:['治愈','独处']`）仍携带 deprecated 的 `微醺 / 治愈`。因此：
- **canonical 路径**：点「微醺/治愈」→ 无匹配、回退轮转；
- **fallback 路径**（catalog 加载失败时）：点「微醺/治愈」→ 命中 whiskey-highball / sake-sour。

同一 UI 在两种数据来源下行为不一致，是典型的**数据漂移埋雷**（详见第五节）。

**catalog-adapter.ts 注释已自陈此矛盾**（":14 4 标签映射会破坏 4/6 按钮匹配"），但当前实现确实只产出 4 标签，等于把 2 个按钮置于失效状态。

**建议**：
- 决策一：若「微醺/治愈」要保留为 UI 按钮，须在 canonical `desiredStates` 与 `MOOD_LABEL` 中补回对应标签（并同步 ingredient/catalog 评审）；
- 决策二：若废弃这两个标签，则从 `discover.ts:MOODS` 删除「微醺/治愈」两个按钮，避免误导；
- 同时**清洗 fallback 快照**（见 P2-4），使 fallback 与 canonical 的 moodTags 集合一致。

---

### P1-3 · `BASE_SPIRITS` 缺「清酒」→ sake-sour 无法按基酒筛选

**位置**
- `utils/drinks.ts:48` `export const BASE_SPIRITS = ['金酒','威士忌','朗姆','伏特加','龙舌兰'];`（无「清酒」）
- canonical 映射：`utils/catalog-adapter.ts:74-81` `BASE_SPIRIT_LABEL` 含 `sake:'清酒'`
- 实际数据：sake-sour `baseSpirit:'清酒'`（`catalog.v1.json` sake-sour `primaryBaseSpirit:'sake'`）

**现象**：筛选页"基酒"chip 选项缺少「清酒」，而 8 杯中 sake-sour 的 `baseSpirit` 恰为「清酒」。结果：sake-sour 永远无法被任一基酒 chip 命中，且基酒筛选项集与真实数据枚举不一致（enum 漂移）。

**建议**：`BASE_SPIRITS` 增加 `'清酒'`，或在生成基酒 chip 时由 `DRINKS` 实际去重 `baseSpirit` 得到，避免手写枚举再次与数据脱节。

---

### P1-4 · 筛选条件「新手友好」canonical 下恒空，仅 fallback 命中

**位置**
- `utils/filter.ts:30` `if (c === '新手友好') return d.quickFacts.indexOf('新手友好') >= 0;`
- canonical `quickFacts`（`data/catalog.v1.json`）8 杯**无一**含字符串「新手友好」；
- fallback 仅 whiskey-sour 的 `quickFacts` 含「新手友好」（`drinks-fallback.ts:21`）。

**现象**：在 canonical 数据下勾选「新手友好」chip → 0 结果；在 fallback 下 → 仅 whiskey-sour。行为与数据来源强耦合且 canonically 为空，是"筛选条件依赖 free-text 子串"的脆弱设计所致。

**建议**：将"新手友好"改为结构化字段（如 `difficulty <= 1` 或新增 `beginnerFriendly` 布尔），与 `recipe.difficulty` / `requiredTools` 挂钩，而非依赖 `quickFacts` 文案。

---

## 二、中等问题（P2）

### P2-1 · 筛选条件「5分钟内」依赖 free-text 子串，mojito（5 分钟）被漏匹配
- `utils/filter.ts:29` `if (c === '5分钟内') return d.quickFacts.join('').includes('分钟');`
- canonical mojito `quickFacts = ['古巴国民 highball','清爽气泡型','约 10% ABV']`（无「分钟」），但其 `estimatedMinutes=5`。结果：canonical 下 mojito 不进「5分钟内」结果集，尽管它正好 5 分钟。
- 建议：改用结构化 `estimatedMinutes`（在 `Drink` 接口与 adapter 中透出）做数值比较。

### P2-2 · 筛选条件「无需专业工具」为恒真死分支
- `utils/filter.ts:31` `if (c === '无需专业工具') return true;`
- 该条件对每杯永远放行，是一个**无任何筛选效果的占位 chip**，会误导用户以为它生效。建议：要么实现真实判定（基于 `requiredTools` 是否为空），要么从 `FilterSel.conds` 与 UI 中移除。

### P2-3 · `app.ts` 用魔法字符串 `'favorites'` 读取收藏，未复用 `FAV_KEY` 常量（storage key 契约脆弱）
- `app.ts:13` `const fav = wx.getStorageSync('favorites');`（`.js:12` 同）
- `utils/storage.ts:4` `const FAV_KEY = 'favorites';`（真正的事实源常量）
- **当前值恰巧一致**，无静默丢失；但两处字符串未共享常量——若日后改动 `FAV_KEY`，`app.ts` 会因仍读 `'favorites'` 而**静默读到旧 key / undefined**，导致 `globalData.favorites` 永远为空。这正是审计要点 1 警告的"一处写、另一处用不同字符串读取（静默数据丢失埋雷）"风险雏形。
- 建议：`app.ts` 改为 `import { getFavorites } from './utils/storage'` 并 `this.globalData.favorites = getFavorites();`，消除魔法串。

### P2-4 · fallback 快照含 deprecated moodTags，与 canonical 漂移（catalog 加载失败时静默改变心情发现）
- `drinks-fallback.ts:219` whiskey-highball `moodTags:['放松','微醺']`；`:249` sake-sour `moodTags:['治愈','独处']`。
- canonical 对应为 whiskey-highball `['放松']`、sake-sour `['放松','独处']`（见 P1-2）。
- 后果：catalog 加载正常时心情发现按 4 标签；一旦回退到 fallback，whiskey-highball/sake-sour 突然可被「微醺/治愈」命中——**运行时行为随数据源切换而漂移**。
- 建议：将 fallback 快照的 moodTags 同步为 canonical 映射结果（去除 `微醺/治愈`），使 fallback 与 canonical 语义一致（文件头注释已声明"如需回退内容变更须显式编辑并评审"，此处即需评审变更）。

### P2-5 · `storage` 双源（`storage` + `globalData.favorites` 缓存）潜在 desync
- `utils/storage.ts:54` `toggleFavorite` 在写 storage 的同时写 `app.globalData.favorites`；`app.ts:13` 启动期从 storage 读入 `globalData.favorites`。
- 当前 `globalData.favorites` 仅由 `toggleFavorite` 维护，与 storage 同步；但若未来任何代码绕过 `toggleFavorite` 直接 `wx.setStorageSync(FAV_KEY, ...)` 或页面直接改写 `globalData.favorites`，两源即分裂。
- 建议：页面统一通过 `getFavorites()/isFavorite()/toggleFavorite()` 读取与写入；`globalData.favorites` 仅作可选缓存，不单独作为事实源。

### P2-6 · behavior 在生产环境使用 `console.warn`
- `utils/behavior.ts:214 / 220 / 223`（`.js:127 / 132 / 135`）在迁移/校验失败分支打印 `console.warn`。
- 属合理的迁移告警（非死代码），但属生产日志，建议：正式发布前统一收口到受控 logger 或仅在 dev 环境输出。

---

## 三、优化建议

1. **设计令牌单一真相（tokens ↔ app.wxss）**
   - `utils/tokens.ts:3` `TOKENS`（cream/white/amberFill/...）与 `app.wxss:7-16` 的 CSS 变量 `--cream/--white/--amber-fill/...` 是完全重复的两套颜色值。
   - 当前 JS 侧 `TOKENS` 实际未被任何文件 import（见死代码清单），`LIQUID` 才是被使用的部分；而页面颜色走 WXSS 变量。两套值若不同步会漂移。
   - 建议：明确"令牌以何处为真相"——若 JS 需要颜色，从 WXSS 变量或一份共享 JSON 派生；并让 `tokens.ts` 的 `TOKENS` 真正被消费或删除。

2. **`.ts` / `.js` 双文件手工镜像的维护性风险（见第七节）**
   - 源真相应为 `.ts`；`.js` 为手工维护的 CommonJS 镜像（各文件头注释亦如此声明）。当前逐文件比对逻辑一致，但"手工同步"本身是高风险流程，任一改动漏同步即产生分叉。
   - 建议：用构建脚本（tsc / 自定义编译）从 `.ts` 生成 `.js`，或将运行时统一改为只引用 `.ts`（依赖小程序构建链支持），杜绝手工镜像。

3. **`filter.ts` 值/类型混用 import 的潜在隐患**
   - `utils/filter.ts:2` `import { DRINKS, Drink } from './drinks';` —— `Drink` 为类型，却以"值 import"形式引入。
   - 当前 `tsconfig.json:5` `"strict": false` 且**未启用** `isolatedModules` / `verbatimModuleSyntax`，故 `Drink` 被 tsc 正确擦除，编译产物 `filter.js:8` 仅 `require("./drinks")` 并使用 `DRINKS`，无运行时缺陷。
   - 风险：一旦日后开启 `isolatedModules`/`verbatimModuleSyntax`，此混用 import 会编译报错。建议改为 `import { DRINKS } from './drinks'; import type { Drink } from './drinks';` 以向前兼容。

4. **行为统计读取应单一出口**
   - `getMakeCompleteCount` 是统计读取 API，但 `makeCompleteCount` 的写入却分散在 `incrementMakeComplete` 与 `recordEvent`（见 P1-1）。建议将"写"收敛到一处，读 API 才能给出稳定数值。

---

## 四、死代码清单

| 文件:行 | 符号 | 状态 | 说明 |
|---|---|---|---|
| `utils/tokens.ts:3` | `TOKENS` | 导出但无任何 import | 全局 grep `TOKENS` 仅定义处；与 `app.wxss` 重复（见 P2/优化 1）。`LIQUID`、`GlassType` 被使用。 |
| `utils/tokens.ts:18` | `LiquidGradient` | 仅作 `LIQUID` 类型注解 | 未被导出消费，属内部类型，可接受；若不需对外暴露可保留。 |
| `utils/context-store.ts:21` | `clearContext` | 导出但无调用方 | grep 仅定义/导出；`getContext/setContext/setPendingReroll/consumePendingReroll` 均有调用，`clearContext` 无。 |
| `utils/behavior.ts:250` | `getStats` | 导出但无外部调用方 | 仅 `getDrinkStat`/`getMakeCompleteCount` 内部使用；`getStats` 自身无调用。 |
| `utils/behavior.ts:254` | `getDrinkStat` | 仅被 `getMakeCompleteCount` 内部调用 | 对外无直接调用方（属合理内部 API，但为"未用 export"）。 |
| `utils/filter.ts:14` | `drinkMatchesFilter` | 导出但仅被本文件 `countFiltered`/`filterDrinks` 使用 | 无外部 import；可保留为内部函数（去掉 export）。 |
| `utils/filter.ts:30-31` | `conds` 分支「无需专业工具」 | 恒真死分支 | 见 P2-2。 |
| `utils/context-store.ts:4` | `"use strict";` | **TS 源文件中多余的指令** | 其他 `.ts` 均无此串；仅 `.js` 有。说明该 `.ts` 由 `.js` 反推或混入了运行时指令，属不规范（功能无害，TS 模块本就 strict）。 |
| `utils/drinks.ts:31` | `GlassType` 成员 `'mug'` | 未使用的联合成员 | catalog/adapter 实际只用 highball/rocks/coupe/collins；`'mug'` 为预留，可接受。 |

> 注：其余工具导出（`catalog-adapter` 的 `INGREDIENT_NAMES/MOOD_LABEL/SCENE_LABEL/COLLECTION_LABEL/BASE_SPIRIT_LABEL/UNIT_CN/LIQUID_FALLBACK/level/amountText/loadIngredientNames/adaptDrink/canonicalGuard/legacyGuard/buildDrinksFromCatalog/loadCatalogOrNull/resolveDrinks` 等）多为内部被 `buildDrinks` 链式调用，对外仅 `buildDrinks` 被 `drinks.ts` 引用——属工具库正常暴露，未计为死代码。

---

## 五、埋雷 / 风险（重点：storage key 错乱 & 数据漂移）

### 5.1 Storage Key 契约盘点（全部 `getStorageSync/setStorageSync`）

| Key（字符串） | 定义位置 | 读写点 | 跨文件一致性 |
|---|---|---|---|
| `'hasSeenIntro'` | `storage.ts:3` `INTRO_KEY` | 读 `storage.ts:8` / 写 `storage.ts:16` | ✅ 仅本文件，常量定义 |
| `'favorites'` | `storage.ts:4` `FAV_KEY` | 读 `storage.ts:24`、`getFavorites`；写 `storage.ts:48`、`toggleFavorite` | ⚠️ **`app.ts:13` / `app.js:12` 用魔法串 `'favorites'` 读取**，未复用 `FAV_KEY`（值一致但脆弱，见 P2-3） |
| `'behaviorStore'` | `behavior.ts:79` `STORE_KEY` | 读 `behavior.ts:182`(`readRaw`)、写 `behavior.ts:190` | ✅ 仅本文件常量 |
| `'behaviorStats'` | `behavior.ts:80` `LEGACY_STATS_KEY` | 仅迁移读取 `behavior.ts:217` | ✅ 仅本文件 |
| `'behaviorEvents'` | `behavior.ts:81` `LEGACY_EVENTS_KEY` | 仅迁移读取 `behavior.ts:218` | ✅ 仅本文件 |

**结论**：
- favorites 的**所有写点**（`toggleFavorite`）与工具层**所有读点**（`getFavorites`/`isFavorite`）均一致使用 `FAV_KEY`，单一事实源成立 ✅。
- 唯一隐患是 `app.ts` 直接 `wx.getStorageSync('favorites')` 用了**魔法串**而非常量（P2-3）——当前值一致，属于"错乱前的脆弱态"，尚未构成实际错乱。未发现"一处写 A、另一处读 B"的真实静默丢失。
- behavior 三键均收敛在 `behavior.ts` 内，无散落魔法串。

### 5.2 数据漂移（canonical ↔ fallback ↔ UI）

| 维度 | canonical（catalog.v1.json 经 adapter） | fallback（drinks-fallback.ts） | UI / 其他 | 风险 |
|---|---|---|---|---|
| moodTags 集合 | {放松, 独处, 社交, 开心} | {放松, 独处, 社交, 开心, **微醺, 治愈**} | Discover `MOODS` 含 **微醺/治愈** | **P1-2**：canonical 下 2 个心情按钮静默失效；fallback 下却生效 → 运行时行为随数据源漂移 |
| 基酒枚举 | 含「清酒」(sake) | 含「清酒」(sake) | `BASE_SPIRITS` 缺「清酒」 | **P1-3**：sake-sour 不可按基酒筛选 |
| quickFacts「新手友好」 | 无一杯含 | 仅 whiskey-sour 含 | filter `conds` 含「新手友好」 | **P1-4**：canonical 下恒空 |
| quickFacts「分钟」子串 | mojito 缺「分钟」（但 5 分钟） | mojito 含「5 分钟」 | filter `conds`「5分钟内」 | **P2-1**：canonical 下 mojito 漏匹配 |
| collection 分布 | 3/3/2（经典入门3·微醺不醉3·便利店5分钟2） | 同 3/3/2 | `DISCOVERY_COLLECTIONS` 3 项 | ✅ 一致 |

---

## 六、既往标记核实（当前状态）

### ISS-01 · discover `recPool` 硬编码 6/8（漏 whiskey-highball / sake-sour）
- **状态：已修复 ✅**
- `pages/discover/discover.ts:71` `recPool: DRINKS.map((d) => d.id)` —— 由运行时 `DRINKS`（8 杯）派生，不再硬编码 6 杯；`whiskey-highball`、`sake-sour` 均包含在内。
- 推荐来源为 `DRINKS`（`utils/drinks.ts:40` = `buildDrinks(FALLBACK_DRINKS)`，优先 catalog 副本），与数据层一致。
- 交叉确认：未发现任何 `recPool = [...6 个 id...]` 或 `.slice(0,6)` 的硬编码。

### §G.31 · `filter.ts` import 缺陷
- **状态：当前无缺陷 ✅（附 latent 风险）**
- `utils/filter.ts:2` `import { DRINKS, Drink } from './drinks';`：`DRINKS` 被 `countFiltered`/`filterDrinks` 使用，`Drink` 被 `drinkMatchesFilter(d: Drink, ...)` 用作类型注解——**两者均被使用**，非未用 import。
- `Drink` 是类型，被 tsc 擦除；编译产物 `filter.js:8` `const drinks_1 = require("./drinks");` 仅使用 `drinks_1.DRINKS`，无运行时缺陷。
- **Latent 风险**：该 import 把类型当值引入，仅在 `tsconfig.json` 未启用 `isolatedModules`/`verbatimModuleSyntax` 时安全（见优化建议 3）。若未来开启相关严格标志，需改为 `import type { Drink }`。

---

## 七、双 `.ts` / `.js` 分叉核查

**源真相判定**：手写源为 `.ts`；`.js` 为各文件头注释声明的"CommonJS 运行时镜像"（如 `behavior.ts:3`「运行时由同目录 behavior.js 提供；改动须两者同步」）。即 `.ts` 是源，`/js` 是须手工同步的副本。

**逐文件比对结论（逻辑一致性）**：

| 文件 | .ts ↔ .js 逻辑一致性 | 备注 |
|---|---|---|
| storage | ✅ 一致 | — |
| tokens | ✅ 一致（.js 仅缺失被擦除的 interface/type） | `TOKENS`/`LIQUID` 值一致 |
| make-flow | ✅ 一致 | — |
| ui-bus | ✅ 一致 | — |
| filter | ✅ 一致 | .js 经 `require('./drinks')` 使用 `DRINKS` |
| filter-store | ✅ 一致 | — |
| context-store | ⚠️ 轻微异常 | `.ts:4` 多出一句 `"use strict";`（本不该出现在 TS 源，见死代码清单）；逻辑一致 |
| behavior | ✅ 一致 | 双文件逻辑逐行对应，未发现分叉 |
| catalog-adapter | ✅ 一致 | .ts 的 `CanonicalDrink` interface 被擦除；导出集合一致 |
| drinks | ✅ 一致 | — |
| drinks-fallback | ✅ 一致 | 8 杯数据逐字一致 |

**分叉数量**：逻辑层面 **0 处分叉**；仅 `context-store.ts` 有一处不规范的 `"use strict";` 残留（非逻辑分叉，但提示该 `.ts` 可能由 `.js` 反推生成）。

**整体风险**：当前无功能分叉，但"手工双写"模式本身高风险——任何后续改动若只改 `.ts` 漏改 `.js`（或反之）即产生静默分叉。强烈建议用构建步骤从 `.ts` 生成 `.js`（见优化建议 2）。

---

## 八、数据层同步结论（要点 3）

- **杯数一致**：`catalog.v1.json` 8 杯全部 `reviewStatus:'approved'`；运行时 `DRINKS = buildDrinks(FALLBACK_DRINKS)` 优先加载 catalog 副本，产出 8 杯；fallback 亦 8 杯。✅
- **collection 3/3/2 分布**：由 `collectionIds[0]` 经 `COLLECTION_LABEL` 映射决定，canonical 与 fallback 一致（经典入门3 / 微醺不醉3 / 便利店5分钟2）。✅
- **schema 字段对齐**：adapter 期望的 `identity / classification / recipe.ingredients[].ingredientId+amount / recipe.steps / sensoryProfile.* / recommendationFeatures.desiredStates+scenes / presentation.liquid+quickFacts / content.*` 在 `catalog.v1.json` 中均存在；`reasons` 对象 `{text}` 经 `.map(r => r.text)` 正确提取；`amount` 的 `to_top_up`（返回 `text:'补满'`）、`count+piece+0.5`（返回「半个」）等特殊分支均被正确覆盖。✅ 无结构错位。
- **唯一 schema 语义漂移**：`sensoryProfile.body` 在 catalog 中为数值（如 3），但 adapter 未消费该字段（Drink 接口无 `body`），故无影响；`ingredient-catalog.v1.json` 的 19 个 ingredient 与 adapter 内嵌 `INGREDIENT_NAMES` 完全一致，`recipe` 配料名解析正确。✅
- **残留漂移**：见 P1-2 / P1-3 / P1-4 / P2-1（moodTags、BASE_SPIRITS、quickFacts 文案依赖）。

---

## 九、优先级行动清单（建议）

| 优先级 | 编号 | 行动 |
|---|---|---|
| P1 | P1-1 | 收敛 `makeCompleteCount` 单一写入路径，消除 `make_complete` 双计 |
| P1 | P1-2 | 决策并修复 mood 标签 taxonomy（UI 与 canonical 对齐；清洗 fallback 的 微醺/治愈） |
| P1 | P1-3 | `BASE_SPIRITS` 增加「清酒」或改为由 `DRINKS` 动态派生 |
| P1 | P1-4 | 「新手友好」改为结构化字段判定，去除对 `quickFacts` 文案的依赖 |
| P2 | P2-1~P2-6 | free-text 筛选改结构化；去除恒真死分支；`app.ts` 复用 `FAV_KEY`；同步 fallback moodTags；收敛双源；收口生产 `console.warn` |
| 优化 | — | 设计令牌单一真相；`.ts→.js` 构建生成；`filter.ts` 改 `import type`；行为统计读写单一出口 |
| 清理 | — | 删除/收敛死代码（`TOKENS`/`clearContext`/`getStats`/`getDrinkStat`/`drinkMatchesFilter`/`context-store.ts` 多余 `"use strict"`） |

> 本报告所有结论均基于实际读取源文件核实，未改动 `miniprogram/` 下任何文件。
