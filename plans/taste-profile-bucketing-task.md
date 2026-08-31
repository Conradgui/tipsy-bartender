# 开发任务简报：酒柜口味画像（基于关系图谱的分类打标 + 区间文案）

> 用途：把当前「17 杯收藏仍显示『口味轮廓正在成形』」的问题，按项目既有数据模型（关系图谱 = 基酒家族 + 风味向量）拆成可执行任务。代码助手据此实现时**不需要再问业务规则**，照单全做即可。

---

## 0. 背景与现状（Why）

**问题**：`utils/drinks.ts` 的 `buildInsight()` 在用户已收藏 17 杯但从未调成时，命中 §「埋点未激活」分支（`evidenceScore <= 2` 走「刚开始」；否则走 §10 fallback 返回 `{ label: '口味轮廓正在成形', body: ... }`）。这导致：

- 17 杯证据已经极充分，却仍只给「形成中」+「可以挑同家族里更特别的款」这种**不分类、不可对应**的口语文案。
- 文案不带任何**比例/分类**信息，用户感知不到「我具体偏爱什么」。
- 关系图谱 `utils/flavor-graph.ts`（基酒家族 + 风味向量）虽存在，但只在 `suggestFromFavorites` 里被零散调用，**没作为洞察卡的分类骨架**。

**目标**：新增一套**基于图谱分类的收藏画像系统**——把每杯收藏映射到图谱分类，统计占比，按区间从**文案库**挑出口味画像的 label + body，挂到酒柜「你的口味偏好」卡上。17 杯场景应直接显示「你的口味画像 · 你偏爱金酒的明亮酸感（占比 47%）」这类**可解释、有比例**的文案。

**约束（项目红线，复述）**：
- 零后端（仍为当前约束）；纯端侧、纯 `wx.getStorageSync` 持久化。
- 双文件纪律：所有 utils/**.ts** 与 utils/**.js** 同步改，跑 `node --check`。
- 避免在 `utils/drinks.ts` 里 `require('./recommend')`（循环依赖），必要时在 `drinks.ts` 用 `import type`、让上层组件注入。
- 文案库是**纯数据 + 查表函数**，不引入 LLM、不写魔法字符串进 `.wxml`。
- 复用既有图谱定义（`flavor-graph.ts` 的 5 维风味向量 + 7 类基酒），不另起炉灶。

---

## 1. 数据契约：收藏画像输入/输出

新增模块 `utils/taste-profile.ts`（同步 `.js`）：

```ts
// 1) 图谱分类打标结果（每杯酒一行）
export interface DrinkTag {
  drinkId: string;        // 酒 id（与 Drink.id 对齐）
  family: BaseSpirit;     // 7 类基酒之一：'金酒' | '威士忌' | '朗姆' | '伏特加' | '龙舌兰' | '白兰地' | '清酒'
  flavorSig: FlavorSig;   // 主导风味结构：'酸结构' | '甜结构' | '苦结构' | '烈结构' | '清爽结构'
                          // 规则：取 5 维(酸/甜/苦/烈/清爽) 数值最大的维度；并列时按 酸>甜>苦>烈>清爽 优先级
  flavorVec: { 酸: 1|2|3; 甜: 1|2|3; 苦: 1|2|3; 烈: 1|2|3; 清爽: 1|2|3 };
}

// 2) 占比聚合（一次聚合 = 一张画像卡的输入）
export interface ProfileAggregate {
  total: number;                                  // 收藏总数（已过滤 baseSpirit 非法行）
  familyCount: Record<BaseSpirit, number>;        // 每类基酒的杯数（不存在=0，不写 undefined）
  flavorSigCount: Record<FlavorSig, number>;      // 每类风味结构的杯数
  familyPct: Record<BaseSpirit, number>;          // 0~1 浮点（保留 4 位，避免 0.2999999）
  flavorSigPct: Record<FlavorSig, number>;
  topFamily: BaseSpirit | null;                   // 占比最高 family；并列时按字母序稳定
  topFlavorSig: FlavorSig | null;
  topFamilyPct: number;                           // 0~1
  topFlavorSigPct: number;
}

// 3) 画像卡输出（与现有 TasteInsight 同形，可直接替换）
export interface TasteProfileCard {
  source: 'graph-bucket';   // 标识走的是图谱分类分支（便于埋点/调试）
  family: BaseSpirit | null;
  flavorSig: FlavorSig | null;
  familyPct: number;        // 0~1
  flavorSigPct: number;
  label: string;            // 来自文案库
  body: string;             // 来自文案库
}
```

**核心函数**（`utils/taste-profile.ts` 导出）：

| 名称 | 签名 | 作用 |
|---|---|---|
| `tagDrink(d: Drink): DrinkTag` | 单杯打标 | 决定 family / flavorSig / flavorVec |
| `tagFavorites(ids: string[]): DrinkTag[]` | 批量打标 | 跳过 `getDrinkById(id)===undefined` 的脏数据 |
| `aggregate(tags: DrinkTag[]): ProfileAggregate` | 占比聚合 | 算 count + pct + top |
| `pickProfileCard(agg: ProfileAggregate, options?: { total?: number }): TasteProfileCard \| null` | 选文案 | 调用文案库查表；null = 数据不足，不显示（由 buildInsight 决定回退到「形成中」/「刚开始」） |

---

## 2. 关系图谱分类映射（How to tag）

**单一事实源**：复用 `utils/drinks.ts` 中 `Drink.flavor: { 酸, 甜, 苦, 烈, 清爽 }`（值域 `弱/中/强`，已在 `flavor-graph.ts` L19 数值化为 `{弱:1, 中:2, 强:3}`）。

**打标规则**（`tagDrink` 实现要点）：
1. `family` = `d.baseSpirit`（白名单校验，**不在 `BASE_SPIRITS` 的直接抛错**——数据脏就让它显式崩，不要静默归类）。
2. `flavorSig` 推导：
   - 数值化 `d.flavor` 为 5 元向量 `[酸, 甜, 苦, 烈, 清爽]`（`弱=1, 中=2, 强=3`）。
   - 取最大值所在维度为 `flavorSig`。
   - 并列时优先级：**酸 > 甜 > 苦 > 烈 > 清爽**（保证稳定可复现）。
3. 全 `弱`（极少见）：`flavorSig = '清爽结构'`（兜底归到最常见的中性维度；不要 return null 让上层处理）。

**重要**：不调用 `flavorDistance` / `mirrorNeighbors`——`flavorDistance` 是**酒与酒之间的距离**，本任务只要**单杯的主导维度**。`flavor-graph.ts` 里的 distance 函数保持不动，本任务只复用其 `FLAVOR_NUM` 数值化常量（**不重复定义**；如 `FLAVOR_NUM` 未导出，从 `flavor-graph.ts` 加 `export` 一行即可）。

---

## 3. 占比计算与区间定义（Bucketing rules）

`pickProfileCard` 在调文案库前，先按以下区间确定 `familyBucket` / `flavorSigBucket`：

**家族占比区间**（基于 `topFamilyPct`）：
| 区间 | 桶名 | 含义 |
|---|---|---|
| `[0.40, 1.00]` | `family.high` | 主线：用户口味被该基酒家族主导 |
| `[0.20, 0.40)` | `family.mid` | 偏好：明确倾向但非单一 |
| `[0.00, 0.20)` | `family.low` | 偶尔：与其他家族并列存在 |

**风味结构占比区间**（基于 `topFlavorSigPct`，阈值与家族同口径，便于复用文案库查表逻辑）：
| 区间 | 桶名 |
|---|---|
| `[0.40, 1.00]` | `flavorSig.high` |
| `[0.20, 0.40)` | `flavorSig.mid` |
| `[0.00, 0.20)` | `flavorSig.low` |

**门槛**（决定是否走图谱画像分支）：
- 门槛条件：`total >= 5` **且** `topFamilyPct >= 0.20`（即至少有 1 个明确倾向）。
- 不满足 → `pickProfileCard` 返回 `null`；由 `buildInsight` 决定回退到「刚开始」/「形成中」（**这是有意的：极少收藏/无明显倾向时不该硬给画像**）。

**显式筛选联动**（衔接上一轮 `RecPrefs` 持久化）：`pickProfileCard` 的 `options.total` 默认为 0；当 `buildInsight` 传入 `recPrefs.mood/feel` 时，**不要**直接把 mood 写进画像卡——画像卡只反映"用户实际收藏了什么"，筛选联动仍由现有 `filterNote()` 负责加在 body 末尾（**不要破坏既有行为**）。

---

## 4. 文案库（Copy library）

新增 `utils/taste-copy.ts`（同步 `.js`），**纯数据 + 一个查表函数**，无副作用：

```ts
// 文案库类型：每个文案 = {label, body}，body 必须包含「占比 X%」（由查表函数运行时注入，不要预填）
export interface CopyEntry { label: string; body: string; }

export type FamilyBucket = 'family.high' | 'family.mid' | 'family.low';
export type FlavorBucket = 'flavorSig.high' | 'flavorSig.mid' | 'flavorSig.low';

export interface TasteCopyLibrary {
  // 家族桶文案：按 (BaseSpirit, FamilyBucket) 索引
  byFamily: Record<BaseSpirit, Record<FamilyBucket, CopyEntry>>;
  // 风味结构桶文案：按 (FlavorSig, FlavorBucket) 索引
  byFlavorSig: Record<FlavorSig, Record<FlavorBucket, CopyEntry>>;
  // 联合桶（家族+风味，top family 命中 high 桶时优先用）：key 形如 '金酒|酸结构'
  byCombo: Partial<Record<`${BaseSpirit}|${FlavorSig}`, CopyEntry>>;
}

// 文案查表：返回联合桶命中时优先；否则按家族+风味结构分别取，body 拼接顺序：
//   [家族主体句] + [风味结构主体句] + [收尾推荐句（来自 drinks.suggestFromFavorites）]
export function lookupCopy(library, family, flavorSig, familyBucket, flavorBucket, familyPct, flavorSigPct, suggestion?): { label, body }
```

**文案库示例**（先用骨架数据让代码跑起来，文案调优交给后续 PR）：

```ts
// utils/taste-copy.ts
export const TASTE_COPY: TasteCopyLibrary = {
  byFamily: {
    '金酒': {
      'family.high': { label: '你的口味画像', body: '你以金酒为主线，{pct}% 的收藏都是金酒系。' },
      'family.mid':  { label: '口味画像',       body: '你明显偏爱金酒，占收藏的 {pct}%。' },
      'family.low':  { label: '口味画像',       body: '你偶尔也会点金酒（{pct}%），但不是主线。' },
    },
    '威士忌': { /* 同结构 */ },
    '朗姆':   { /* 同结构 */ },
    '伏特加': { /* 同结构 */ },
    '龙舌兰': { /* 同结构 */ },
    '白兰地': { /* 同结构 */ },
    '清酒':   { /* 同结构 */ },
  },
  byFlavorSig: {
    '酸结构':   { 'flavorSig.high': { label: '...', body: '...' }, 'flavorSig.mid': {...}, 'flavorSig.low': {...} },
    '甜结构':   { /* ... */ },
    '苦结构':   { /* ... */ },
    '烈结构':   { /* ... */ },
    '清爽结构': { /* ... */ },
  },
  byCombo: {
    '金酒|酸结构':   { label: '金酒系 · 酸结构',  body: '你以金酒的明亮酸感为主线（占 {pct}%）。' },
    '威士忌|苦结构': { label: '威士忌系 · 苦结构', body: '你偏爱威士忌的醇苦底色（占 {pct}%）。' },
    // 其他 5×5 = 25 个组合留空（Partial<Record>），不命中时回退到 byFamily + byFlavorSig
  },
};
```

**`lookupCopy` 拼接规则**（确定语义，避免歧义）：
1. 先查 `byCombo[key]`，命中 → 直接用 combo 的 `{label, body}`，并把 `body` 里的 `{pct}` 替换为 `Math.round(familyPct*100)` + '%'。**不再拼接** byFamily/byFlavorSig 句子。
2. 未命中 combo → `label` = `byFamily[family][familyBucket].label`；`body` = `${byFamily[family][familyBucket].body} ${byFlavorSig[flavorSig][flavorBucket].body} ${suggestion ?? '可以挑同家族里更特别的款，或换一种基酒扩宽口味。'}`，每个模板里的 `{pct}` 分别用 `familyPct` / `flavorSigPct` 替换。
3. 收尾建议**优先用** `suggestFromFavorites(ids)` 的结果（传入 `ids`），保证与「形成中」分支的建议口径一致。

**文案约束**：
- `label` ≤ 12 字；`body` 60~120 字；不要 emoji；不要句号太多（最多 1 个句号 + 1 个问句或逗号分隔）。
- 措辞风格与项目 North Star 一致（参考 2026-08-27 立的设计语言：消费级工艺 + 微醺的调酒师，第二人称，**建议非判定**）。

---

## 5. 集成与展示（Where to plug in）

**`utils/drinks.ts` 的 `buildInsight` 改造**（最小侵入，保留既有所有分支）：

```ts
// 现有 buildInsight 签名不变，仍返回 TasteInsight{label, body}
// 内部在「埋点未激活 / 收藏证据充分」分支之前，新增「图谱画像」优先分支：

//   if (favCount >= 5) {
//     const tags = tagFavorites(ids);                 // 复用 storage 中的 ids
//     const agg = aggregate(tags);
//     const card = pickProfileCard(agg, { total: favCount });
//     if (card) {
//       const note = filterNote(recPrefs);             // 保留现有筛选联动
//       return { label: card.label, body: card.body + note };
//     }
//   }
//   // ↓ 下方所有原逻辑不动
```

**为什么是 `favCount >= 5` 才进入画像分支**：低于 5 杯的画像统计不稳健（1/4 = 25% 极易误判为 high 桶），门槛与 §3 一致。

**不**修改 `tab-favorites` 组件的 WXML——`buildInsight` 仍返回 `{label, body}`，组件层无需感知新分支（`source: 'graph-bucket'` 仅作调试埋点/日志用，不进 WXML）。

**不**修改 `tab-discover`——本任务只动酒柜的洞察卡。

**`utils/drinks.ts` 的 import 变更**（注意循环依赖）：
- 新增 `import { tagFavorites, aggregate, pickProfileCard } from './taste-profile';`（runtime import，可，因为 `taste-profile` 不引 `drinks`）。
- 不新增对 `./recommend` 的 runtime import（仍只用 `import type`）。

---

## 6. 验证（必须实跑，不只 node --check）

新增 `scripts/verify-taste-profile.js`，**最少 9 组断言**：

| # | 场景 | 断言 |
|---|---|---|
| 1 | `tagDrink` 金酒·酸=强 | `family==='金酒'` 且 `flavorSig==='酸结构'` |
| 2 | `tagDrink` 朗姆·甜=强、苦=中 | `flavorSig==='甜结构'`（并列时按 酸>甜>苦>烈>清爽 优先级） |
| 3 | `tagDrink` 全弱 | 兜底为 `'清爽结构'`，不抛错 |
| 4 | `aggregate` 17 杯混合（沿用当前截图 17 杯） | `total===17`，`familyPct` 之和=1.0±1e-9 |
| 5 | `aggregate` topFamily 唯一主导（≥40%） | `topFamilyPct >= 0.40` 且 `topFamily` 稳定（不抖动） |
| 6 | `pickProfileCard` 17 杯、主线金酒+酸结构 | `source==='graph-bucket'`、`label` 含「金酒」、`body` 含「%」、`familyPct` 与 `flavorSigPct` 数值合理 |
| 7 | `pickProfileCard` 4 杯 | 返回 `null`（门槛 `total<5`） |
| 8 | `pickProfileCard` 6 杯但 topFamilyPct=0.17 | 返回 `null`（门槛 `topFamilyPct<0.20`） |
| 9 | `lookupCopy` combo 命中 | 直接用 combo 文案，不拼接 byFamily+byFlavorSig |
| 10 | 17 杯走 `buildInsight({recPrefs:{mood:'放松'}})` | 返回文案含「放松」联动句（验证与 RecPrefs 链路没断） |

**回归**（不能破坏上一轮）：
- `scripts/verify-insight-correspondence.js`（8/8）继续全过。
- `scripts/verify-rec-prefs-persist.js`（9/9）继续全过。
- `scripts/verify-recommend-dedup.js`（8 组）继续全过。
- 所有改动 `.js` 文件 `node --check` 通过。

**真机验收**（开发任务完成后，提交前必须做）：
- DevTools 真机预览 → 酒柜有 17 杯收藏（截图场景）→ 分析语应显示「你的口味画像 · …」+ 占比数字 + 来自文案库的具体句子，**不再出现**「形成中」「刚开始」字样。
- 删收藏到 4 杯 → 回到「刚开始有一点线索」或「形成中」（正确降级）。
- 在发现页选心情/酒感 → 回酒柜 → 画像卡尾部出现「你最近常按『…』找酒」联动句（与 RecPrefs 持久化链路联动）。
- 重编 DevTools（`Cmd/Ctrl+B`）以避免上一轮「新建文件漏编」坑。

---

## 7. 改动文件清单（双文件同步，缺一不可）

| 文件 | 改动 |
|---|---|
| `miniprogram/utils/taste-profile.ts` + `.js` | **新增**：类型 + tagDrink/tagFavorites/aggregate/pickProfileCard |
| `miniprogram/utils/taste-copy.ts` + `.js` | **新增**：TASTE_COPY 文案库 + lookupCopy 查表函数 |
| `miniprogram/utils/flavor-graph.ts` + `.js` | **小改**：`FLAVOR_NUM` 加 `export`（本任务要复用） |
| `miniprogram/utils/drinks.ts` + `.js` | `buildInsight` 顶部插入「图谱画像」优先分支；新增 import |
| `scripts/verify-taste-profile.js` | **新增**验证脚本（10 组断言 + 3 个回归脚本引用） |
| `plans/recommend-dedup-liveopt.md` | 增「第九节 · 酒柜口味画像（关系图谱分类打标 + 区间文案）」章节 |
| `.workbuddy/memory/2026-08-28.md` | 追加本次实现摘要 |
| `.workbuddy/memory/MEMORY.md` | 增坑位/纪律条目：图谱画像数据源 = 关系图谱 `flavor-graph.ts`；文案库分层；不重复定义 `FLAVOR_NUM` |

---

## 8. 验收签字标准（DoD）

实现完成后，代码助手必须能给出**以下全部证据**，否则视为未完成：

1. `node scripts/verify-taste-profile.js` 输出「10/10 PASS」+ `node --check` 全过。
2. 三个回归脚本仍全过，证据附在交付里。
3. `grep -n "flavorGraph\|flavorDistance" miniprogram/utils/taste-profile.ts` 显式**不调用** `flavorDistance`（单杯打标只用 `FLAVOR_NUM` 数值化），证明不混用 distance 的语义。
4. 给出 17 杯场景下 `buildInsight` 的实际返回（label + body 全文），证明文案走的是「图谱画像」分支、且包含 `familyPct/flavorSigPct` 数字。
5. 给出 `taostCopy.TASTE_COPY` 的 7×3 + 5×3 + N(联合) 行数，**且每个文案 `{label, body}` 都带 `{pct}` 占位符**（避免出现「硬编码 47%」这种不可复用的文案）。
6. 真机截图或 DevTools Console 录屏（用户在 DevTools 编译/重启后由我验证，不要求代码助手实机截图）。

---

## 9. 不在本次范围（明确排除，避免越界）

- ❌ 不改 `buildInsight` 既有分支的语义（埋点/收藏证据/RecPrefs 联动全部保留）。
- ❌ 不改发现页（`tab-discover`）。
- ❌ 不动 `flavor-graph.ts` 的 `mirrorNeighbors` / `familyNeighbors` / `suggestFromFavorites`。
- ❌ 不引入 LLM、文案生成不调任何外部服务。
- ❌ 不动 WXML / WXSS（卡片的视觉布局由后续 UI 任务独立处理）。
- ❌ 不做文案润色/调优——本次只跑骨架文案，**所有「文案调优」是后续 PR**。

---

> 一句话给代码助手：**用 `Drink.flavor` 5 维 + `Drink.baseSpirit` 给每杯收藏打标，按占比区间从文案库挑 `label`+`body`，在 `buildInsight` 里作为新优先分支，17 杯场景直接显示带占比的口味画像，不再是『形成中』。**

---

## 10. 实现后修订（2026-08-28 实跑后回写，覆盖上文冲突处）

实现并实跑验证后，发现上文 4 处规定有缺陷，以下为**最终口径**（代码已按此实现）：

| # | 上文规定 | 缺陷 | 最终口径 |
|---|---|---|---|
| 1 | §1 `familyPct`「保留 4 位」 | `round4` 截断存盘破坏 `sum === 1` 不变量，且丢失精度（`topFamilyPct` 变成 0.5294 而非 9/17） | **占比存精确浮点**，舍入只在展示层（`fillPct`）；`sum === 1` 成为可断言的不变量 |
| 2 | §4 `{pct}` 替换为 `Math.round(pct*100) + '%'`，但示例模板自带 `%` | 两者叠加渲染出 **`53%%` 双百分号**（真实 bug） | **`{pct}` 只渲染数字**，百分号由模板自带（`'占收藏的 {pct}%。'`）。已加守卫：全部 45 条文案须「含且仅含一个 `{pct}`」且无裸 `%%` |
| 3 | §4 combo 命中「不再拼接」 | 导致最该给建议的主线人群反而**没有 actionable 收尾句** | combo 与回退路径**都追加收尾建议句**（优先 `suggestFromFavorites`）；「不再拼接」仅指不拼 `byFamily`+`byFlavorSig` 主体句 |
| 4 | §5 硬编码 `favCount >= 5` | 与 `taste-profile.MIN_TOTAL` 重复定义，易漂移 | `drinks` 引用 `MIN_TOTAL` 常量，不重复魔法数字 |

**另发现两个测试层面的坑（非产品 bug，但影响验证可信度）**：
- `utils/storage.js` 有模块级 `_favCache`（首次 `getFavorites()` 后缓存）。**多场景测试必须清 require 缓存**，否则首个场景之后全部读到同一份缓存，出现「所有场景都返回空状态」的假象。
- 构造「N 杯不同家族」测试集时，`DRINKS.filter(...).slice(0, N)` **不保证家族互异**；须按家族逐个取一杯。

**最终验收**：`scripts/verify-taste-profile.js` **10/10 组 PASS**（含 0/4 杯降级路径），三个回归脚本（8/8、9/9、去重）全过。17 杯实际返回：
```
label: 金酒系 · 酸结构
body : 你以金酒的明亮酸感为主线（占 53%）。 不如试试「伏特加马天尼」——和你收的酒风味相近，
       但换了伏特加，可以扩宽口味。 你最近常按「放松·清爽」找酒，我也会照这个方向多推。
```
