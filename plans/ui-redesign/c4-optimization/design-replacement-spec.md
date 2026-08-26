# 微醺烛光 · 设计替换规格（Phase One）

> **本文件是什么**：它是「设计 / 风格优化」与「空间结构」之间的隔离层。只定义**皮肤**（字体 · 色彩 · 光影 · 动效）应该如何呈现，**不定义任何布局属性**。Phase Two 拿它去落地（含布局、按钮行为、前端逻辑细化）。
>
> **本阶段不动的文件**：`direction-c4-refined.html`（原版）、`direction-c4-refined-v2.html`（副本）均不修改。Phase One 的产出就是这份规格 + 配套 `design-tokens.css`。
>
> **配套资产**：`design-tokens.css` 是可直接落地的纯样式覆盖层（只含字体/色彩/光影/动效属性），Phase Two 直接套用即可，不碰结构。

---

## 0. 强约束（必须遵守）

| 类别 | 本规格**允许替换**的属性 | 本规格**绝不触碰**的属性 |
|---|---|---|
| 字体 | `font-family` `font-weight` `letter-spacing` | — |
| 色彩 | `color` `background`（填充/渐变） `border-color` `fill` | — |
| 光影 | `box-shadow`（光晕/内高光） `text-shadow` `opacity` | — |
| 动效 | `animation` `transition`（仅 transform/opacity） | — |
| 布局 | **无** | `width` `height` `margin` `padding` `position` `top/left/right/bottom` `flex` `gap` `border-radius` `z-index`（层级关系） |

> ⚠️ **关于 font-size**：本规格给出「目标字阶」作为设计意图，但**实际改 font-size 属于像素级修改**（你明确担心这类改动会崩架构）。因此字阶的落地一律放到 Phase Two，且要求逐元素测量比对现有盒子、确认不溢出后再改。

---

## 1. 字体与字阶体系

### 1.1 字体角色表（已对齐"系统字体栈、不引网络艺术字"护栏）

| 角色 | 字体栈变量 | 用途 | 小程序可移植性 |
|---|---|---|---|
| 标题宋体 | `--serif` = `"Songti SC","STSong","Noto Serif SC",serif` | 主标题、一级标题、酒中文名、序号 | ✅ 系统字体，直接可用 |
| 手写英文 | `--hand` = `"Snell Roundhand","Savoye LET","Songti SC",cursive` | 英文俏皮小字（good evening / Gin & Tonic） | ⚠️ 安卓回退宋体；展示可用，产品须保回退 |
| 楷体第三轨 | `--kai` = `"Kaiti SC","STKaiti","KaiTi",serif` | 暖感中文短词（可选） | ✅ 系统字体 |
| 黑体正文 | `--sans` = `"PingFang SC","Hiragino Sans GB","Microsoft YaHei",sans-serif` | 理由 / 说明 / 胶囊 | ✅ 系统字体 |

### 1.2 字阶（目标值 = 设计意图，落地在 Phase Two）

| 层级 | 对应元素 | 字体 | 目标大小 | 字重 | 颜色 | 处理 |
|---|---|---|---|---|---|---|
| **主标题 Display** | `晚上好` | `--serif` | 30px | 600 | 暖白渐变 `#F6EFDE→#D6C9AC` | 顶部 1px 内高光（::after 细线或暖色 drop-shadow）模拟烛光 |
| **一级标题 H1** | `金汤力` / 区块酒名 | `--serif` | 22px | 600 | `--ink` | 极淡暖光 `text-shadow` 保可读（深色下投影仅用于压暗背景突出文字） |
| **二级标题 H2** | `Gin & Tonic`（英）/ 小标题 | 英文 `--hand` 13px 600 `--gold-hi`；中文 `--serif` 13px 600 `--sub` | — | — | — |
| 正文 Body | 推荐理由 / 说明 | `--sans` | ≥12px | 400 | 需读 → `--sub`/`--ink` | — |
| 辅助 Caption | 日期 / 更多 / tab 文字 | `--sans` | 11px | 400 | `--sub` | **不可低于 11px** |
| 水印 Watermark | `微醺` / `经典` | `--serif` | 52px | 600 | `--gold` 描边 `.07` | `mask` 向下渐隐，z 退到内容之后 |

> **关键修正（层级倒置）**：当前 74px 水印「微醺」压过 27px 主标题「晚上好」，装饰抢了内容的戏。优化后**主标题夺回锚点**（加大 + 渐变 + 顶光），水印降到 ~52px 且更弱、退为纯氛围，不再参与阅读层级竞争。

---

## 2. 色彩应用

### 2.1 调色板（收紧后的暖夜烛光版）

```css
--bg:#0F0C07;            /* 暖夜底，略深一档 */
--surface-1:#191510;     /* 卡片/底色（层级靠光不靠对比） */
--surface-2:#221B11;
--surface-3:#2C2316;
--ink:#EFE7D6;           /* 主文字 暖白 */
--sub:#9A8E78;           /* 次文字（已可读，不再更暗） */
--place:#6A6050;         /* 最弱，仅装饰/禁用态 */
--line:rgba(232,214,175,.08);
--line-soft:rgba(232,214,175,.16);
--gold:#A87F3F;          /* 古铜金：强调填充（唯一金填充角色） */
--gold-hi:#CBB282;       /* 柔金：极小面积/手写英文/激活文字 */
--gold-deep:#7A5E2E;     /* 深金：描边/渐变收尾 */
--gold-soft:rgba(168,127,63,.10);
--on-gold:#1C1407;
--teal:#4C9A91;          /* 冷补光（环境光），仅氛围层使用 */
```

### 2.2 金的收编（从"到处都是"收敛到 2 个角色）

- **`--gold` 强调填充**：仅主按钮、激活指示点（tab 金线）。
- **`--gold-line` / `rgba(168,127,63,x)` 细线描边**：kicker、选中 chip 边框、徽章边框、顶光细线。
- **`--gold-hi` 极小结点**：关键数字、手写英文小字、激活 tab 文字。
- **去掉**：选中 chip 的金色填充底（改为「描边 + 微底」）、徽章的金色填充底（改为「描边」）。让金真正"点睛"，与你注释里"总面积降 40%"的意图对齐。

### 2.3 文字明度守则（守住可读性）

- 任何"要读"的文字，从 `--place` 提到 `--sub`（或 `--ink`）。
- 推荐理由正文 `9.5px → 11px --ink`；日期 `9px → 11px --sub`；理由标题 `9px → 11px --gold-hi`。

---

## 3. 光影体系（用光不用影）

> 设计护栏：深色主题下黑投影几乎不可见，所以「光影」必须靠**明度阶梯 + 光晕/内高光**，不能靠 drop-shadow。

- **顶部烛光**：改**双层**——暖主光（金 radial `0.13`）+ 冷补光（teal radial `0.05` 偏上），模拟烛光 + 环境反射；`breathe 7s` 保留。
- **暗角**：四角暗角收敛视线，但**底部加一点微暖提亮**，避免把画面"压死"。
- **卡片受光面**：顶部 1px 内高光（`inset 0 1px 0 rgba(203,178,130,.10)`）+ 底部"吧台反光"暖晕（径向暖光），让卡片有"被光照到"的立体感而非靠边框分层。
- **玻璃杯身**：单侧受光（伦勃朗光）——左亮右暗渐变 + 一处高光点，替代当前均匀金渐变。

---

## 4. 动效体系

- **入场（新增，解决"加载时是死的"）**：各氛围层 / 卡片做 stagger 淡入（`opacity 0→1` + `translateY 8px→0`），首屏即有"点亮"感。
- **氛围循环（保留）**：烛光 `breathe 7s`、光晕 `flicker 5.5s`、液光 `liquid 7s`、按钮 `shimmer 9s`。
- **纪律**：全部只用 `transform` / `opacity`；每屏循环动效 ≤ 3 处（当前刚好达标）；必须包 `@media (prefers-reduced-motion: reduce)` 关闭所有循环与入场，无障碍兜底。

```css
@media (prefers-reduced-motion: reduce){
  *{animation:none !important; transition:none !important}
}
```

---

## 5. 元素提取清单（来自 `direction-c4-refined.html`）

| Class | 区域 | 当前设计（提取自源码） |
|---|---|---|
| `.amb` | 氛围·顶部烛光 | 金 radial `.13`，`breathe 7s` |
| `.vignette` | 氛围·暗角 | radial `transparent→dark .5` |
| `.grain` | 氛围·颗粒 | 5% SVG 噪点 |
| `.statusbar` | 状态栏 | 11px 600 |
| `.dhead .wm` | 问候·水印 | 74px serif，金描边 `.10`，mask 渐隐 |
| `.dhead .hand` | 问候·手写 | 13px hand，金 |
| `.dhead .big` | 问候·主标题 | 27px serif，暖白渐变 |
| `.dhead .sub` | 问候·副文 | 10.5px sub |
| `.dhead .date` | 问候·日期 | 9px place，竖排，左边框 |
| `.hero-in` | Hero 输入胶囊 | pill 渐变 s2/s1，金描边 `.28`，内高光 |
| `.mcap` | 心情 chip | 10px sub，细线边框 |
| `.mcap.on` | 选中 chip | 金描边 `.55` + 金填充底 + 金文字 + 发光 |
| `.mcap.ghost` | 弱 chip | opacity `.45` |
| `.stage` | 舞台卡 | 渐变 s2/s1，细线边框，圆角 22 |
| `.stage::before` | 顶光细线 | 1px 金渐变 |
| `.stage-hero` | 舞台光区 | 104px，底部金 radial |
| `.stage-hero .bloom` | 光晕 | 金 radial `.28`，blur，`flicker 5.5s` |
| `.glass` | 杯身 | 58×44，金渐变，投影 |
| `.glass .liq` | 液光 | `liquid 7s` |
| `.stage-name .zh` | 酒中文名 | 22px serif，ink，暖光阴影 |
| `.stage-name .en` | 酒英文名 | 12px hand，金 |
| `.pill` | 元信息 | s3 底，sub，9.5px |
| `.badge` | 匹配徽章 | 金描边 `.45`，金文字，9.5px |
| `.stage-reasons` | 理由卡 | 半透底，细线边框，圆角 12 |
| `.stage-reasons .rl` | 理由标题 | 9px 金，字距 2 |
| `.stage-reasons .rr` | 理由正文 | 9.5px ink |
| `.stage-act` | 操作区 | flex，gap 9 |
| `.btn-p` | 主按钮 | 金渐变，投影 + 内高光，`shimmer 9s` |
| `.btn-t` | 次按钮 | 11px sub |
| `.fav-ic` | 收藏图标 | 38 圆，细线边框，sub，♥ |
| `.fav-ic.on` | 收藏激活 | 金文字，金描边 `.5` |
| `.sec-row` | 区块标题行 | margin-top 40 |
| `.sec` | 区块标题 | 12px，字距 2.5 |
| `.sec-ln` | 分隔线 | 1px 线 |
| `.sec-more` | 更多 | 9.5px place |
| `.colscroll` | 精选集滚动 | flex，gap 9 |
| `.colc` | 精选卡 | 158，圆角 16，渐变，边框 |
| `.colc .no` | 序号 | 16px serif，金 |
| `.colc .t` | 标题 | 11.5px 700 |
| `.colc .n` | 说明 | 9px sub |
| `.colc .wm` | 水印 | 42px，金描边 `.10` |
| `.tabbar` | 标签栏 | 顶边框，blur |
| `.tab` | 标签 | 9.5px place |
| `.tab .ic` | 标签图标 | 15px |
| `.tab.on` | 激活标签 | 金文字 |
| `.tab .bar` | 指示条 | 10×2，激活金 |

---

## 6. 逐元素设计替换表

> 列「应用方式」只列**允许替换的属性**；标注「动空间？否」表示完全不碰布局。

| 元素 | 当前 | 优化后设计 | 应用方式（仅这些属性） | 动空间？ |
|---|---|---|---|---|
| 顶部烛光 `.amb` | 单层金光 | 双层（暖主光 + teal 冷补光） | `background`(加 teal 层)、`animation` | 否 |
| 暗角 `.vignette` | 四角压暗 | 底部加微暖提亮 | `background`(加底部暖提亮) | 否 |
| 颗粒 `.grain` | 5% | 保持 | — | 否 |
| 水印 `.dhead .wm` | 74px 压主标题 | 52px、描边 `.07`、退后 | `font-size`(Phase2)、`color`(描边)、`opacity` | 否* |
| 主标题 `.dhead .big` | 27px 渐变 | **30px** 暖白渐变 + 顶光 | `font-size`(Phase2)、`background`(渐变)、`text-shadow`(顶光) | 否* |
| 手写 `.dhead .hand` | 13px 金 | 保持，金 | `color`(`--gold-hi`) | 否 |
| 副文 `.dhead .sub` | 10.5px | 11px `--sub` | `font-size`(Phase2)、`color` | 否* |
| 日期 `.dhead .date` | 9px place | 11px `--sub`（升可读性） | `font-size`(Phase2)、`color` | 否* |
| Hero 胶囊 `.hero-in` | 金描边 `.28` | 加顶光内高光 | `box-shadow`(inset 顶光) | 否 |
| 选中 chip `.mcap.on` | 金填充底 | **去填充**→ 描边 `.5` + 微底 + 金文字，发光收敛 | `background`、`border-color`、`color`、`box-shadow` | 否 |
| 舞台卡 `.stage` | 渐变 + 边框 | 加顶光内高光 + 底部暖反光晕 | `box-shadow`(inset 顶光 + 底部暖晕) | 否 |
| 舞台光晕 `.bloom` | 金 flicker | 保留 + 微冷补光 | `background`(加 teal)、`animation` | 否 |
| 杯身 `.glass` | 均匀金渐变 | 单侧受光（左亮右暗 + 高光点） | `background`(单侧渐变)、`box-shadow`(高光点) | 否 |
| 酒中文名 `.zh` | 22px ink | 一级标题，暖光阴影保留 | `color`(`--ink`)、`text-shadow` | 否 |
| 酒英文名 `.en` | 12px 金 | 二级标题 13px `--gold-hi` | `font-size`(Phase2)、`color`(`--gold-hi`) | 否* |
| 元信息 `.pill` | 9.5px | ≥11px `--sub` | `font-size`(Phase2)、`color` | 否* |
| 匹配徽章 `.badge` | 金填充底 | **去填充**→ 描边 `.45` + 金文字 | `background`、`border-color`、`color` | 否 |
| 理由标题 `.rl` | 9px 金 | 11px `--gold-hi` | `font-size`(Phase2)、`color` | 否* |
| 理由正文 `.rr` | 9.5px ink | 11px `--ink` | `font-size`(Phase2)、`color` | 否* |
| 主按钮 `.btn-p` | 金渐变 + 微光 | 保留（唯一金填充角色） | `background`、`box-shadow`、`animation` | 否 |
| 次按钮 `.btn-t` | 11px sub | 保持 | `color`(`--sub`) | 否 |
| 收藏 `.fav-ic/.on` | 金描边激活 | 保持 | `color`、`border-color` | 否 |
| 区块标题 `.sec` | 12px 无色 | 二级标题 `--ink` | `color`(`--ink`)、`letter-spacing` | 否 |
| 更多 `.sec-more` | 9.5px place | 11px `--sub` | `font-size`(Phase2)、`color` | 否* |
| 精选卡序号 `.no` | 16px 实心金 | 描边金 / `--gold-hi`（去填充感） | `color`(`--gold-hi`) | 否 |
| 精选卡水印 `.wm` | 42px `.10` | 降 `.07` | `color`(描边)、`opacity` | 否 |
| 标签栏 `.tab` | 9.5px place | 保持 | `color`(`--place`) | 否 |
| 激活标签 `.tab.on` | 金文字 | 保持 `--gold-hi` + 金线 | `color`、`background`(线) | 否 |
| 注解栏 `.notes*` | 教学侧栏 | 保持（非小程序本体）；金触点统一 `--gold-hi` | `color` | 否 |

> `*` 标注 = 涉及 `font-size` 改动，按 §0 约束属像素级，落地放到 Phase Two 并逐元素测量比对。

---

## 7. 验收标准（Phase Two 落地后自查）

1. **层级**：主标题视觉权重 > 水印；无任何装饰压过内容。
2. **金收敛**：全屏金色填充面积肉眼可见下降；选中 chip / 徽章不再有金色填充底。
3. **可读**：所有正文 ≥11px、且颜色不低于 `--sub`；WCAG AA 在 `--ink`/`--sub` 上达标。
4. **光影**：卡片有受光面（非纯边框分层）；暗角不压死底部。
5. **动效**：首屏有入场点亮；循环 ≤3 处；`prefers-reduced-motion` 下全静止。
6. **零回归**：布局、间距、位置、按钮行为、交互契约 58 条与现状一致（本规格未触碰任何布局属性）。

---

## 8. Phase Two 范围（本规格明确排除，不在 Phase One 做）

- 空间布局、间距节奏、盒子尺寸、排版流向的任何调整。
- 具体按钮的位置/大小/圆角；前端交互逻辑、数据绑定、组件拆分。
- `font-size` 的像素级落地（须 Phase Two 逐元素测量，避免溢出）。
- 详情页 / 酒柜页 / 筛选页等其余屏幕的设计与结构（当前 HTML 仅含发现页）。

---

### 附：设计护栏（来自既有决策，必须遵守）

- 深色下**用光不用影**（黑投影不可见）。
- **字体不引网络艺术字**（小程序端 `wx.loadFontFace` 安卓不可靠）；手写英文仅展示层可用，产品须备系统回退。
- 动效只用 `transform`/`opacity`，每屏 ≤3 处，包 `prefers-reduced-motion`。
- 生产管线酒图标仍以 SVG 为核心（`mini-drink-visual` + `catalog.js`），画布 PNG 仅为可视化替身——本规格不涉及图标资产替换。
