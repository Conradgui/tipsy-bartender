# 调酒灵感小程序 · UI 全面审计报告

> 审计日期：2026-08-13 ｜ 范围：7 个页面 + 8 个组件的全部 WXSS/WXML ｜ 版本：v3.2.6（P5 提审版）
> 结论先行：**当前设计"骨架合格、肌理失序"**——深色主题方向成立、安全区/对比度等硬指标已达标，但 Token 语义、间距圆角纪律、组件一致性三个层面存在系统性失序，导致"精致感"不足。

---

## 一、配色体系

### P1-1 Token 命名与语义严重错位（高）
- `--cream: #22262A` 实为深炭色，`--white: #2C3136` 实为深灰卡片色（app.wxss:7-8）。
- 这是浅色主题时代的命名残留。任何新维护者看到 `background: var(--white)` 都会误判，属于"埋雷型"技术债。

### P1-2 浅色主题残留色值未清理（高）
- 详情页 Hero 渐变终点 `rgba(243,240,234,0)`（detail.wxss:26）、酒柜/采购页 Header 渐变同款（favorites.wxss:136、shopping.wxss:11）——243,240,234 是浅色版的奶油白，深色主题下渐变到"透明白"会造成色彩断层。
- tabBar 背景 `rgba(28,32,36,0.72)` 与页面底 `#22262A` 不属同一色阶，毛玻璃下透出内容时色偏可见。

### P1-3 双强调色职责重叠、互相竞争（高）
- Amber 承担：kicker / badge / link / 激活态 / 计数 / 主按钮；Teal 承担：分类 pill / 场景 pill / 步骤序号 / 风味条 / 推荐理由 ✓。
- 典型冲突：详情页 `cat-pill`（teal）与 `made-pill`（amber）在同一 meta 行紧邻排列（detail.wxml:16-19），两个强调色平级打架，用户视线无落点。
- 深色主题下两个中等明度强调色并用，焦点被稀释——"哪里都能点"等于"哪里都不突出"。

### P1-4 遮罩层偏浅偏绿（中）
- 全局遮罩 `rgba(30,39,36,0.42)`（discover/detail/more-conditions 共 4 处）——深色主题下 0.42 不足以压暗背景聚焦弹层，且绿调与琥珀强调色叠加后显脏。行业惯例深色遮罩 0.6+ 纯黑。

---

## 二、排版与字体

### P2-1 小号字泛滥，层级靠"压缩字号"而非"字重/色彩对比"（高）
- 22rpx（≈11px）被 6 处使用：kicker、mood__label、badge、col-card__count、made-pill、disclaimer——已达 iOS 可读性下限。
- t-display 28px / t-h2 24px / t-section 18px / body 14px / meta 12px：相邻层级差距仅 2-4px，层级感弱。

### P2-2 Serif 使用边界模糊（中）
- Serif（宋体系）用于 display/h2/nav 标题，但 nav__title 40rpx serif 与页内 t-h2 48rpx serif 差距过小；`enName` 用 sans，中西文风格切换无规则。
- app.wxss:78-82 用一串类名黑名单强制 sans，本身就说明"serif 会漏到哪"不可控。

### P2-3 行高无规则（低）
- line-height 混用 1.5 / 1.6 / 1.7 / 1.75 / 1.8，五档并存无语义对应。

---

## 三、间距与圆角

### P3-1 间距 Token 形同虚设（高）
- 定义了 `--space-1~6`（8/15/23/31/38/46rpx），但实际页面裸值泛滥：24/26/28/22/20/18/16/14/12/27/36/40/48/56/67/72/84/92/96/120rpx 等 20+ 种（例：discover.wxss hero-card `padding: 24rpx 26rpx`、rec-card `28rpx 26rpx`、`margin-bottom: 22rpx`）。
- 后果：卡片内边距横向节奏肉眼不齐（26 vs 27 vs 31），区块间距忽大忽小。

### P3-2 圆角 9 档并存，无递减规则（高）
- 44（卡片）/ 36（qp-sheet）/ 28（按钮、输入卡）/ 24（banner-chip）/ 20（理由块）/ 18（hero 杯）/ 16（filter-banner）/ 14 / 999 胶囊。
- 缺少"外容器圆角 > 嵌套元素圆角"的数学关系（如 外 24 → 内 16 → 元素 12），嵌套时视觉打架。

### P3-3 阴影在深色下无效却仍到处声明（中）
- `--shadow-card: 0 6rpx 20rpx rgba(0,0,0,0.35)` 在 #22262A 底上几乎不可见，层级实际全靠 1rpx border；token 注释承认"深色下阴影弱"却未改为"亮度阶梯"策略。

---

## 四、组件一致性

### P4-1 Chip 选中态三种语言并存（高，最伤一致性）
| 组件 | 位置 | 选中态 |
|---|---|---|
| chip 组件 | filter/library | 实心 Amber + 深字 |
| qp-chip | discover 弹层 | Amber 淡底 + 描边 + Amber 字 |
| mc-chip | more-conditions | 实心 Amber + 深字 |
| cabinet-toggle | discover | Amber 淡底 + 描边 |

同一产品内"选中"有实心填充与淡底描边两套语言，用户无法形成稳定心智。

### P4-2 按钮高度 4 档并存（中）
- 84rpx（rec-view）/ 88rpx（shopping、sheet）/ 92rpx（filter CTA、done）/ 96rpx（sticky、mixing）——无"主按钮/吸底按钮/弹层按钮"的高度语义。

### P4-3 收藏心形三处三种实现（中）
- fav-btn 84rpx 方卡（discover）/ fav-top 64rpx 正圆（detail）/ fav-card__heart 48rpx 小圆（favorites）——同一操作三种容器三种尺寸。

### P4-4 tabBar 激活态与页内语言不一致（中）
- tabBar 激活 = 实心 Amber pill 包整条文字（重），页内激活多为描边淡底（轻）；且 tab 无图标纯文字 pill，在毛玻璃底栏上四个"药丸"视觉过重，也不符合微信生态"图标+文字"的肌肉记忆。

### P4-5 同名类跨页样式漂移（中）
- `.col-card` 在 discover（3 列 grid）与 library（flex:1 横排）样式不同；`.section-label` 各页 margin 各异；`.cat-pill` 在 discover 无下间距、detail 有 20rpx——靠页面 scoped 样式覆盖，组件化程度低，改一处漏多处。

### P4-6 四个 tab 页四种开头（中）
- discover 直接 greeting；favorites/shopping 有 A6 渐变 Header 层；library 直接搜索框——页面身份层无统一规范。

---

## 五、视觉层级与信息密度

### P5-1 发现页首屏无视觉锚点（高）
- greeting + hero 输入卡 + 6 个 mood + cabinet-toggle + 推荐大卡（内含 kicker/badge/h2/summary/理由块/3 按钮）+ section + 3 个策展卡——全文字堆叠，Zero Asset 策略下没有任何图形焦点，首屏"灰墙感"明显。

### P5-2 详情页 Hero 头重脚轻（中）
- 42vh 大渐变 + 浮动杯型占近半屏，与下方内容区间距仅 8rpx，过渡生硬；程序化杯型在深底上仅靠 2rpx 白边和渐变，质感单薄。

### P5-3 酒柜 2×2 卡片内容空洞（中）
- mini-drink-visual 仅 96rpx，卡片内除小杯型+名字外大量留白，网格像"没填满"。

---

## 六、值得保留的优点（改造时勿破坏）

1. 对比度双轨制（Amber Fill 配深字 / Amber Ink 配深底）已达标 AA，badge 注释显示做过 4.76:1 修复。
2. 安全区、胶囊避让、prefers-reduced-motion、Android 字体回退护栏完备。
3. page-shell 统一导航壳、滚动容器 flex 方案工程上扎实。
4. "微醺的调酒师"人设与文案 Voice 有辨识度——**这是资产，三个改造方向都应延续语气**。

---

## 七、问题优先级总览

| 优先级 | 问题 | 影响 |
|---|---|---|
| 🔴 P0 | Chip 选中态三套语言（P4-1） | 一致性根基 |
| 🔴 P0 | 双强调色竞争（P1-3） | 视觉焦点 |
| 🔴 P0 | 间距/圆角裸值泛滥（P3-1/3-2） | 精致感 |
| 🟠 P1 | Token 语义错位 + 浅色残留（P1-1/1-2） | 可维护性 |
| 🟠 P1 | 发现页无视觉锚点（P5-1） | 首屏转化 |
| 🟠 P1 | 小字泛滥（P2-1） | 可读性 |
| 🟡 P2 | 按钮高度/心形/tabBar/页头不统一（P4-2~4-6） | 一致性 |
| 🟡 P2 | 阴影无效/遮罩偏浅/行高无序（P3-3/1-4/2-3） | 细节质感 |

> 三个优化方向（见 direction-*.html）对 P0 问题给出各自解法：方向 A 用"单一强调色+全量 Token 化"根治；方向 B 用"分类色彩系统"将双强调色升级为有规则的多色；方向 C 保留暗色基因做"减法精修"。
