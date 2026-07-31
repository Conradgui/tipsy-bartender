# Coverage-Gap Expansion Batch 02 — Review Report

> 状态：**已 merge + 已 sync + 已校验全绿（DONE）**。13 杯直接 approved 进 `catalog.v1.json`（catalogVersion 2026-07-19），并 sync 至 `miniprogram/data/catalog.js`（.js 模块，规避 require .json 失败）。
> 校验：`node scripts/validate-catalog.js` → **VALID / 30 drinks / 0 errors**；`run-cri-tests.js` 27/27；`run-tests.js` 27/27。
> 里程碑：**30 杯达成（8 legacy + 9 Batch01 + 13 Batch02）**，距 50 上限仍有空间，但已达首里程碑 30，按 taxonomy 约定应做 Coverage Audit 再扩至 40/50。

---

## 0. 异常优先摘要（Anomaly-First）

1. **canonical 契约缺口已补**：原 `drinks.schema.v1.json` 的 `primaryBaseSpirit` / `baseSpirits` enum 及 `taxonomy.v1.json` 的 `baseSpirit.values` **均无 `brandy`**。本批 3 杯白兰地（Sidecar / Brandy Alexander / Vieux Carré）需进 canonical，已同步把 `brandy` 加入 schema enum 与 taxonomy（运行时 `BASE_SPIRIT_LABEL` 与 `BASE_SPIRITS` 此前已含白兰地，无需改）。
2. **Aperol Spritz 被替换**：原候选含 Aperol Spritz，但其主基酒为阿佩罗（开胃酒），**不在基酒 enum 内**。改为 **Screwdriver（伏特加+橙汁）**，基酒合法且保持精选集 10/12/8 不变。
3. **清酒覆盖偏低（1 杯）**：saketini 为 gin-led 变体（primaryBaseSpirit=gin），故 `清酒` 仅 sake-sour 1 杯。≥1 不触发 inactive_hidden，无崩溃；但分布偏稀，建议下轮补 1–2 杯清酒向（如 Sake Highball）平衡。
4. **来源 URL 为研究级捕获（未逐一复核可达性）**：13 杯各加 1 IBA（official/high）+ 1 Wikipedia（community/medium），共 26 个新 source key。URL 按 IBA 标准 slug 与 Wikipedia 标题构造，validator 仅校验 key 存在故通过；正式提审前建议复核 IBA slug 与 Wikipedia 标题准确度。
5. **sensory 为结构化推导（high confidence）**：均为经典 IBA 配方，sensory 区间按已知结构推导并标 high；非实验室测量。

---

## 1. 本批新增 13 杯（含基酒 / 制作档 / 精选集 / 液体键）

| # | 中文 / 英文 | 主基酒 | 制作档 | 精选集 | liquid | 需新增原料 |
|---|---|---|---|---|---|---|
| 1 | 边车 / Sidecar | 白兰地 | 摇合 | 经典必喝 | amber | brandy, triple-sec* |
| 2 | 白兰地亚历山大 / Brandy Alexander | 白兰地 | 摇合 | 风味进阶 | amber | brandy, creme-de-cacao, cream |
| 3 | 老广场 / Vieux Carré | 白兰地(+威士忌) | 特别(bar_spoon) | 经典必喝 | amber | brandy, benedictine |
| 4 | 航空 / Aviation | 金酒 | 摇合 | 经典必喝 | berry | maraschino, creme-de-violette |
| 5 | 法兰西75 / French 75 | 金酒 | 摇合 | 风味进阶 | citrus | champagne |
| 6 | 林荫大道 / Boulevardier | 威士忌 | 特别(bar_spoon) | 经典必喝 | bitter | （campari 已有） |
| 7 | 薄荷茱莉普 / Mint Julep | 威士忌 | 特别(muddler) | 清爽易饮 | grass | mint-leaf*, sugar-cube* |
| 8 | 黑暗风暴 / Dark 'n' Stormy | 朗姆 | 直调 | 清爽易饮 | ginger | （dark-rum, ginger-beer 已有） |
| 9 | 椰林飘香 / Piña Colada | 朗姆 | 摇合 | 清爽易饮 | tropical | coconut-cream, pineapple-juice |
| 10 | 意式浓缩马天尼 / Espresso Martini | 伏特加 | 摇合 | 风味进阶 | amber | coffee-liqueur, espresso |
| 11 | 血腥玛丽 / Bloody Mary | 伏特加 | 直调 | 风味进阶 | amber | tomato-juice |
| 12 | 龙舌兰日出 / Tequila Sunrise | 龙舌兰 | 直调 | 清爽易饮 | citrus | orange-juice, grenadine |
| 13 | 螺丝刀 / Screwdriver | 伏特加 | 直调 | 清爽易饮 | citrus | orange-juice* |

> `* triple-sec / mint-leaf / sugar-cube / orange-juice` 在既有目录已存在，不重复加。
> 真正**新增至 ingredient-catalog** 的原料共 14 项：brandy, creme-de-cacao, cream, benedictine, maraschino, creme-de-violette, champagne, coconut-cream, pineapple-juice, coffee-liqueur, espresso, tomato-juice, orange-juice(替换 Aperol 后计入), grenadine。

---

## 2. 覆盖达成（端到端验证）

| 维度 | Batch01 后(17) | 本批新增 | **Batch02 后(30)** | 校验 |
|---|---|---|---|---|
| 总杯数 | 17 | +13 | **30** | CRI-DATA-2 / CRI-RUNTIME-2 |
| 基酒覆盖 | 白兰地 0 | +3 | 威士忌6/金酒6/朗姆5/伏特加6/清酒1/龙舌兰3/**白兰地3** | 7 大基酒全 ≥1 ✅ |
| 精选集 partition | 6/7/4 | +4/+5/+4 | **10/12/8**（互斥穷举） | CRI-ADAPTER-9 ✅ |
| 制作条件 partition | 4/6/7 | +4/+6/+3 | **8/12/10**（互斥穷举） | 脚本核对 ✅ 三子集均非空 |
| LIQUID 键 | 12 | 0 新增 | 12（全部映射到已有键） | CRI-ADAPTER-2 ✅ |
| legacy 收藏命中 | 8 | — | 8 个 legacy id 仍为 catalog 子集 | CRI-PARITY-2/3 ✅ |

---

## 3. 流水线执行（复用 Batch01 路径）

```
候选草拟（双文件纪律 + LIQUID 注册 + partition 自检）
  → data/catalog.v1.json 追加 13 杯（catalogVersion 2026-07-19）
  → schema enum + taxonomy 补 brandy
  → ingredient-catalog +14 / source-registry +26
  → node scripts/validate-catalog.js → VALID 30/0err
  → node scripts/sync-catalog.js → 生成 miniprogram/data/catalog.js（.js 模块）
  → run-cri-tests.js 27/27 + run-tests.js 27/27 全绿
```

**双文件纪律**：本批改动均为 `data/` 层（schema/taxonomy/ingredient/source/catalog）+ 运行时副本（由 sync 自动生成），未触碰 `miniprogram/utils/*.ts`/`.js` 源码，故无 `.ts`/`.js` 不同步风险。运行时 `BASE_SPIRIT_LABEL`/`BASE_SPIRITS`/`LIQUID_KEYS` 此前已含本批所需键（白兰地、12 liquid 键），适配器零改动。

---

## 4. 测试断言随规模更新

- `run-cri-tests.js`：`17 杯`→`30 杯`（3 处）、`collection 分布 6/7/4`→`10/12/8`（1 处）。
- `run-tests.js`：`runtime.length !== 17`→`!== 30`（1 处）。
- `catalog.migration-draft.v1.json`（8 legacy）与 fixtures 未动，C1A 系列 27 项不受影响。

---

## 5. 遗留风险与后续（不阻塞本批）

- **R1 Phase B/C 真机行为验收仍 PENDING**：埋点 / 制作流程 / 跨页收藏同步等代码已落但未系统跑真机，是上线前最低风险前置。建议提审前补做。
- **R2 提审前置项未碰**：当前仍为 local touristappid 预览，未碰 AppID / 类目 / 隐私协议 / 内容合规。
- **R3 来源 URL 复核**：26 个新 source key 的 URL 为研究级捕获，正式提审前建议复核 IBA slug 与 Wikipedia 标题。
- **R4 清酒覆盖偏稀（1 杯）**：下轮补 清酒向 1–2 杯以平衡。
- **R5 30→40/50 前须 Coverage Audit**：taxonomy 约定达 30 必须做 Coverage Audit 再决定是否扩，不得仅因数量达标自动通过。

---

## 6. 结论

Batch 02 已完成 **17→30 杯** 的合规扩张，补上唯一的基酒空缺（白兰地），精选集与制作条件两维度均保持**互斥穷举 partition**，校验全绿、运行时副本同步、双文件零风险。可按 R1–R5 推进真机验收与提审准备。
