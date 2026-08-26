# 调酒灵感小程序 · 全量交接文档（HANDOFF）

> 生成：2026-08-14 ｜ 交接对象：Codex（或其他接任开发者/Agent）｜ 生成方：WorkBuddy 设计助手
> 仓库：https://github.com/Conradgui/tonight-bartender （AGPL-3.0）｜ 本地根：`/Users/conrad/WorkBuddy/调酒灵感小程序`
> 阅读顺序建议：本文档 → `plans/ui-redesign/interaction-contract.md` → `plans/ui-redesign/rebuild-plan.md` → 其余按需。

---

## 1. 项目是什么（30 秒版）

微信小程序「调酒灵感」（内部代号 tonight-bartender）：家庭调酒推荐工具。**零后端**（纯本地存储 + 本地推荐引擎），50 杯酒目录（catalogVersion 2026-07-21），7 个页面 + 8 个自定义组件 + 自定义 tabBar。P0–P4 已完成并复核封板；**P5 提审版已于 2026-08-04 提交微信审核（该版本代码冻结，不可在其上改动）**。

技术形态：原生小程序（非 Taro/Uni-app），无 tsconfig——**`.ts` 是文档源、`.js` 是运行体，双文件并存**（详见 §7 坑位手册）。DevTools 只跑 `.js`。

## 2. 当前任务：UI 视图层全量重构（进行中，方向未定稿）

Conrad 判定现有 UI 全面不达标（配色/空间/字体/情绪），决定：**WXML/WXSS 全部重写，JS/TS 逻辑层冻结，每个按钮与业务逻辑 1:1 配对**。这是当前唯一进行中的工作。

### 2.1 已完成的资产（`plans/ui-redesign/` 目录）

| 文件 | 内容 | 状态 |
|---|---|---|
| `ui-audit.md` | 7 页 + 8 组件全量审计；P0 问题 = chip 选中态三套语言并存、Amber/Teal 双强调色竞争、间距圆角裸值泛滥 | ✅ 定稿 |
| `interaction-contract.md` | **58 条页面交互 + 8 组组件接口的配对契约**（重构验收基准，最重要文件） | ✅ 定稿 |
| `rebuild-plan.md` | 重构边界 / Stage 0–4 / 配对保障机制（WXML 事件集合 diff 脚本）/ 风险对策 | ✅ 定稿 |
| `c2-upgrade-thinking.md` | 结构×字体×动效三层升级的思考与决策记录 | ✅ 定稿 |
| `direction-a/b/c/c2/c3/c4-*.html` | 风格方向示意图迭代史 | 历史存档 |
| `direction-c4-refined.html` | **最新一版**：「微醺烛光·精修版」（详见 §4） | ⚠️ **未获 Conrad 最终确认** |
| `learning-guide.md` | 配套学习文档（标题/按钮/空间三模块） | ✅ 交付 |

### 2.2 ⚠️ 关键状态：设计方向未锁定

方向演进：A 简约现代 / B 活泼多彩 / C 沉稳质感 → C+ 微醺烛光（加光效）→ C++（结构重设计+字体四轨+动效 M1-M6）→ C4 精修版（金色降刺眼、氛围三层、间距档位化）。

**Conrad 于 2026-08-14 表示"总感觉与理想状态有所差距"——C4 不是定稿。** 接任者第一步必须与 Conrad 重新对齐设计方向（可从 C4 继续迭代，也可推翻），**禁止在未获确认前按 C4 动工重构页面**。已获 Conrad 确认的子决策（仍有效，可作为对齐基础）：
- 艺术字路径 = SVG 字标 + iOS 系统手写体（Snell Roundhand，Android 回退斜体衬线）+ 楷体第三轨（KaiTi SC）；
- 动效 = M1–M6 全量（见 §4.3），仅 transform/opacity，遵守 `prefers-reduced-motion`；
- 结构三隐喻：发现页=酒单、详情页=舞台、酒柜页=酒架（Z 轴重叠、横滑精选集、章节编号）；
- 大方向 = 暗色 + 金色单强调（"微醺的调酒师"人设延续），但**金色的明度/面积/用法仍待收敛**。

## 3. 仓库关键路径

```
miniprogram/
  app.json / app.wxss        # 路由+tabBar 配置（冻结）/ 全局 Design Tokens v3.2.6
  pages/  discover(首页推荐) detail(详情·三态机) filter library favorites(酒柜) shopping export
  components/  chip page-shell match-badge mini-drink-visual welcome-overlay prep-sheet more-conditions
  custom-tab-bar/            # 自定义底栏（在 <page> 外，无法继承 page{} 变量，须自声明 token）
  utils/    recommend.* filter.* behavior.* buying-analysis.* export-cocktail.* ui-bus.* 等
plans/ui-redesign/           # 本次重构全部文档
scripts/run-cri-tests.js     # CRI 回归脚本（含硬编码杯数/精选集分布，扩目录必改）
data/ catalog-batches/       # 50 杯目录数据（.js 模块形式，见坑位手册）
```

## 4. 最新设计方向参数（C4 精修版，供迭代起点参考）

### 4.1 色彩 Token（对比现状的变化）
| 角色 | 现状（v3.2.6） | C4 提案 | 意图 |
|---|---|---|---|
| 页面底 | `--cream:#22262A`（命名错位！） | `#100D08` 暖墨棕黑 | 更深更暖，酒吧夜色非机房黑 |
| 卡片 | `--white:#2C3136`（命名错位！） | `#191510` | 卡片与底色差缩小，层级靠光不靠对比 |
| 强调金 | `--amber-fill:#D98B2B` / `--amber-ink:#ECB35E` | 古铜金 `#A87F3F` / 柔金 `#CBB282`（小面积） / 深金 `#7A5E2E` | 降明度降饱和治"刺眼"；金色总面积降约 40% |
| 第二强调 | `--teal:#54A89E`（与金竞争，P0 问题） | **退役** | 单强调色，焦点集中 |
| 主文字 | `#ECE9E3` | `#EDE5D3` 暖白 | 大标题用暖白+纵向渐变，不用金 |
| 遮罩 | `rgba(30,39,36,.42)` 偏浅偏绿 | 0.6+ 纯黑 | 深色主题压暗聚焦 |

### 4.2 字体四轨制
宋体 600（Songti SC，情绪标题/酒名）｜手写英文（Snell Roundhand，点缀层，Android 回退 serif italic）｜楷体（KaiTi SC，便签/故事引文）｜黑体（PingFang SC，一切功能文字）。字距宽排只用于 kicker 与英文层。最小字号 11px（淘汰现有 22rpx≈11px 的滥用，见审计 P2-1）。

### 4.3 动效 M1–M6（Conrad 已确认全量）
M1 烛光呼吸（光晕 5–7s scale/opacity 缓呼吸）｜M2 杯内液光（高光层 transform 扫过杯体 6–7s）｜M3 入场阶梯（卡片 fade-up，stagger 60ms）｜M4 心情选中 spring 回弹（cubic-bezier(.34,1.56,.64,1)）｜M5 tab 金色指示线滑动｜M6 主按钮微光扫过（8–9s 一次，极克制）。铁律：仅 transform/opacity；全部包裹 `prefers-reduced-motion`；每屏 ≤3 处。

### 4.4 氛围三层（C4 新增）
顶部烛光晕（radial-gradient，更暗更柔）＋ 四角暗角 vignette（radial-gradient 收敛视线）＋ 5% SVG feTurbulence 颗粒噪点（纸质肌理，小程序端为可选项，需真机验证性能）。

### 4.5 结构三隐喻（C++ 确立，Conrad 已认可方向）
发现页=酒单（舞台卡：杯型+光晕占上部 40%、酒名负边距叠光、横滑心情胶囊、横滑精选集露出下一张 15%）；详情页=舞台（Hero 全幅出血 52vh、章节编号 01–04、楷体金线引文、刻度尺风味条）；酒柜页=酒架（楷体便签+手写落款、杯底反光带、虚线空槽"虚位以待"）。

## 5. 交互契约高危点（重构最易踩的雷，完整版见 interaction-contract.md）

1. **bindtap/catchtap 冒泡配对**：发现页整卡可点（bindtap onOpenDrink），卡内「看看这杯/换一杯/收藏」三个子元素必须是 **catchtap**，否则双触发；酒柜页心形同理（catchtap onUnfav）。
2. **组件事件名禁用原生名**：`triggerEvent('select')`/`('chipTap')` 等现名冻结，绝不可改名或改回 `tap`/`change`（改名须全仓 grep 消费者）。
3. **全局工具类组件**必须保留 `options:{addGlobalClass:true}`。
4. **详情页 mixState 三态机**（idle/mixing/completed）：底栏、完成卡、步骤高亮全由它驱动，三态逐态验收。
5. **custom-tab-bar 在 `<page>` 之外**：无法继承 page{} CSS 变量，颜色 token 须在组件内自声明；Bottom Sheet 打开时经 `utils/ui-bus` 的 `setTabBarHidden` 隐藏（`wx.hideTabBar` 对自定义 tabBar 无效）。
6. **隐藏入口**：酒柜页标题 `bindlongpress="onExportLongPress"`（行为数据导出）必须保留。
7. 分享：`onShareAppMessage`/`onShareTimeline`（discover/detail/library）+ detail 的 `open-type="share"` 按钮，不可删。

## 6. 历史战略决策（红线区，改动须 Conrad 批准）

- **零后端是当前约束而非战略**：待引入微信云开发后解锁云同步/AI/UGC。P6 待决策。
- **不接 LLM** 是零后端前提下的被迫结论，非产品哲学。
- **Zero Asset 红线**：全程序化视觉（渐变+CSS 杯型+SVG），零位图；重构同样遵守（SVG 矢量字标允许，项目已有 50 个 SVG 先例）。
- **隐私指引版本对齐**：每提审版本隐私指引须与代码实际调用接口逐一对齐；纯样式重构不引入新接口 → 无需变更。
- **P5 提审版冻结**：重构作为下一版本分支开发。
- Skyline = P7 可选不阻塞；TDesign = 不采纳（纯源码零构建零 npm 纪律）。

## 7. 坑位手册（必守，全部有历史事故背书）

1. **require .json 坑**：运行时 `require('../data/x.json')` 会解析为 `.json.js` 失败→静默回退。数据必须用 `.js` 模块（`module.exports`）。
2. **双文件纪律**：无 tsconfig，DevTools 只跑 `.js`。改 `.ts` 的导出/require 必须同步 `.js`，各跑 `node --check`；消费方关键默认值加 `|| 兜底`。
3. **replace_all 陷阱**：仅逐字相同时全中；用后必须 grep/Read 核对每个出现点。
4. **筛选 partition 纪律**：单维度横向切分、互斥+穷举（并集=DRINKS.length、每桶≥1），绝不跨维度 AND。
5. **酒柜品牌词**：favorites 名词统一「酒柜」（tabBar/标题/section 三处同改）；动词「收藏」保留。
6. **LIQUID 守卫**：每杯 `presentation.liquid` ∈ `tokens.LIQUID` 已注册键；新酒先登记，不靠守卫回退替代。
7. **引用 .ts 行号**须 Read 真实 `.ts` 确认（`.js` 行号会漂移）。
8. **基酒 canonical**：`primaryBaseSpirit` ∈ {gin,whiskey,rum,vodka,tequila,sake,brandy}；改 enum 须同步 taxonomy。
9. **扩目录必改 CRI 硬编码**：`scripts/run-cri-tests.js` 写死杯数（50）与精选集分布（18/20/12）。
10. **git author 邮箱**：`<id>+<login>@users.noreply.github.com`，id 取自 `gh api users/<login>`，绝不猜。
11. **状态陈述须有证据**：禁止把"待复测"写成"已通过"；收尾前独立复核（见 §8）。

## 8. 验收机制（重构的"配对证明"）

1. 改前 `git tag pre-ui-rebuild`（若未打，接任者先打）。
2. 改中：每页对照 `interaction-contract.md` 逐条勾选；catchtap 冒泡重点查。
3. 改后自动化：写 node 脚本 diff 新旧 WXML 的 `bind*/catch*/bind:*` 与 `data-*` 集合——**事件集合必须完全一致**（类名可变）。这是机器证明，不靠肉眼。
4. 回归测试：`node scripts/run-cri-tests.js`（现 27/27 绿）+ 筛选分区 12/12 + behavior 16/16。
5. 收尾铁律（Conrad 确立）：**独立 Agent 并行复核**（回归型：全仓 grep 事件绑定/catchtap/双文件同步；视觉型：对照规范逐页审；封板型：契约 58 条总验收签字）。
6. 真机验证：DevTools 真机预览，不只模拟器；Android 字体回退重点看。

## 9. 重构执行计划与当前位置

Stage 0 契约与方向 ✅（除方向未最终锁定）→ **Stage 1 设计规范（色彩/字号/间距/圆角/光效/动效全部 Token 化 + 组件库 + 逐页改造清单）← 当前在这里，但前置条件是方向锁定** → Stage 2 组件层（8 组件 + tabBar 先行）→ Stage 3 页面层（detail 三态机最复杂优先 → discover → favorites → library → filter → shopping/export）→ Stage 4 独立复核 + 提审。

## 10. 给接任者的第一行动清单

1. 与 Conrad 对齐设计方向（以 C4 为迭代起点或推翻重来，由他拍板）——**这是唯一阻塞项**。
2. 方向锁定后产出 Stage 1 设计规范文档，Conrad 确认。
3. `git tag pre-ui-rebuild` 打冻结点。
4. 写 WXML 事件集合 diff 脚本（验收机制 §8.3），先用现状新旧一致跑通基线。
5. 按 Stage 2 → 3 → 4 推进，每阶段暂停与 Conrad 确认。
