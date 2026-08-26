# 调酒小程序 c4 发现页 · 排版系统重构报告

> 应用位置：Ardot 画布副本页 `50:1` → 发现页 `54:1`  
> 日期：2026-08-20  
> 目标：以「Modern Cocktail Editorial」方向重建字体层级、颜色层级与编辑节奏，同时保留产品可用性。

---

## 1. Files changed / 画布变更

本次为**画布级视觉系统设计**变更，未改动真实小程序源码（c4 仍属于未上线的提案方向；已提交上线版为 Layer-0 青绿主题）。

| 位置 | 角色 | 说明 |
|---|---|---|
| 画布 `54:1` | 发现页副本 | 系统级字体、字号、颜色、字重重构 |
| `plans/ui-redesign/c4-rollout/typography-system-v1.md` | 本报告 | 记录最终排版系统与实施清单 |

---

## 2. Typography system / 排版系统

### 2.1 字体角色

| 角色 | 字体 | 用途 | 禁用场景 |
|---|---|---|---|
| **Chinese Welcome** | `ZCOOL XiaoWei` Regular（「上」字单独 `LXGW WenKai TC`） | 主问候「晚上好」、欢迎型用语（如后续「想调一杯什么样的」） | 正文、按钮、tabBar、元数据 |
| **Chinese Display Serif** | `ZCOOL XiaoWei` Regular | 酒名「金汤力」、分区标题「随便逛逛」、策展卡标题「经典入门」等 | 正文、按钮、tabBar、元数据 |
| **Chinese Editorial Secondary** | `LXGW WenKai TC` Regular | 氛围短句(「今晚想喝点什么？」「说说今晚的心情…」「按我的酒柜推荐」「今晚这一杯」)、酒款描述、推荐理由详情、心情标签 | tabBar、按钮文案、数量元数据 |
| **Chinese Functional Serif** | `Noto Serif SC` Regular / Medium | 「为什么推荐这杯」小标题、tabBar 文字、按钮文案、数量元数据 | 主展示标题、长段落 |
| **Latin Editorial Accent** | `Cormorant Garamond` Italic | `good evening` / `Gin Tonic` / `Browse` 等短英文编辑点缀 | 段落、按钮、导航、长英文描述 |
| **Chinese Functional Sans** | `Noto Sans SC` Regular / Medium | 状态栏时间/应用名、符号图标(✦ ⚲ ▤ ♥ → 等) | 展示标题、正文、按钮、tabBar |

> 之前的 `Great Vibes` 手写体已完全替换为 `Cormorant Garamond Italic`。
>
> **关键约束**：Ardot 字体库 232 个族里，真正与 `Noto Serif SC` 不同的中文字体只有站酷三族（`ZCOOL XiaoWei`、`ZCOOL QingKe HuangYou`、`ZCOOL KuaiLe`）、毛笔体 `Ma Shan Zheng`，以及通过英文/拼音名才能搜到的 `LXGW WenKai TC`（霞鹜文楷）。其中 `Source Han Serif CN` 与 `Noto Serif SC` 实为同一字体的不同发布名，互相替换视觉上无变化。`ZCOOL XiaoWei` 是库内唯一能同时满足「明显不同 + 温暖文艺 + 编辑式」的细衬线选择；`LXGW WenKai TC` 是最适配「安静酒吧手写酒单」氛围的二级文案选择。

### 2.2 字号层级（画布 390px 宽 = 750rpx 设计基准，rpx ≈ px × 2）

| Token | 用途 | 画布 px | 对应 rpx | 字重/字族 | 颜色 |
|---|---|---|---|---|---|
| `type-display-xl` | 主问候「晚上好」 | 32 | 64 | `ZCOOL XiaoWei` Regular（「上」字 `LXGW WenKai TC`） | text-primary |
| `type-display-l` | 推荐酒名「金汤力」 | 37 | 74 | `ZCOOL XiaoWei` Regular | text-primary |
| `type-heading-2` | 分区标题「随便逛逛」 | 20 | 40 | `ZCOOL XiaoWei` Regular | text-primary |
| `type-heading-3` | 策展卡标题「经典入门」等 | 16 | 32 | `ZCOOL XiaoWei` Regular | text-primary |
| `type-editorial-secondary` | 氛围短句(kicker / 副标题 / 占位符) | 13–15.6 | 26–31 | `LXGW WenKai TC` Regular | 按语义用 text-primary / text-secondary |
| `type-editorial-body-lg` | 酒款描述 | 15 | 30 | `LXGW WenKai TC` Regular | text-secondary |
| `type-editorial-body` | 推荐理由详情行 | 13.5 | 27 | `LXGW WenKai TC` Regular | text-secondary |
| `type-functional-label` | 按钮文案「看看这杯」「换一杯」 | 14.5–15.6 | 29–31 | `Noto Serif SC` Medium | 按状态 |
| `type-functional-tab` | tabBar 文字 | 9.5 | 19 | `Noto Serif SC` Regular | text-tertiary |
| `type-functional-caption` | 数量元信息「18 款 ›」 | 12 | 24 | `Noto Serif SC` Regular | text-tertiary |
| `type-functional-eyebrow` | 理由块小标题「为什么推荐这杯」 | 11.5 | 23 | `Noto Serif SC` Medium | text-secondary |
| `type-editorial-mood` | 心情标签「庆祝」「放松」等 | 11.4 | 23 | `LXGW WenKai TC` Regular | text-tertiary |
| `type-editorial-en` | 英文点缀 | 14–19 | 28–38 | `Cormorant Garamond` Italic | text-accent |
| `type-functional-sans` | 状态栏时间/应用名、纯符号图标 | 9.5–15 | 19–30 | `Noto Sans SC` Regular / Medium | 按状态 |

### 2.3 文本颜色层级

| Token | 色值 | 用途 |
|---|---|---|
| `text-primary` | `#F2EADD` | 主标题、酒名、高优先级内容 |
| `text-secondary` | `#BDB19F` | 正文、二级描述 |
| `text-tertiary` | `#847867` | 元数据、占位符、低优先级说明 |
| `text-accent` | `#CBB282` | 激活态、图标、小编辑 eyebrow、已选标签、重要高亮 |

> 关键纪律：**金色从「默认文本色」退回「强调色」**。数量、推荐理由标题、大部分正文不再使用金色；金色仅保留给激活/选中状态、小 eyebrow、图标与短英文点缀。

---

## 3. Layout changes / 布局调整

- 未对整体模块位置做破坏性重构，保持 1:1 复刻基线。
- 主要排版关系调整：
  - 「晚上好」字号从 38px 回调至 32px，从视觉主角退为氛围问候；主体以 `ZCOOL XiaoWei` Regular 呈现，归入「中文欢迎语」角色。针对「上」字在 `ZCOOL XiaoWei` 中笔触偏硬、视觉突兀的问题，将「上」字单独拆出并替换为 `LXGW WenKai TC` Regular，三字以水平 auto-layout + **视觉居中对齐**（非 baseline）拼合。后续欢迎型用语默认沿用 `ZCOOL XiaoWei`。
  - 「金汤力」字号从 30px 放大至 37px，成为推荐卡片的绝对视觉焦点（酒名 > 问候的编辑节奏）。
  - `Gin Tonic` 右对齐并贴合酒名视觉中线，形成稳定的「中文标题 + 英文后缀」组合。
  - 「中文二级文案」角色从短氛围句扩展到内容性文字：酒款描述、推荐理由详情、心情标签全部使用 `LXGW WenKai TC`，形成「调酒师手写酒单」的统一氛围。
  - 新增「中文功能宋体」角色：将原 `Noto Sans SC` 黑体从「为什么推荐这杯」小标题、tabBar、按钮文案、数量元数据中清出，统一替换为 `Noto Serif SC`，既保留界面可读性又去掉了黑体的硬朗工具感。
  - 策展卡标题统一为 `ZCOOL XiaoWei`，数量降级为 muted tertiary，不再与标题竞争。
  - 推荐卡内部呼吸感已在前序迭代中收紧：kicker 上移、摘要下移、按钮区上移。

---

## 4. Font-loading strategy / 字体加载策略

### 画布阶段
- 直接应用 Ardot 编辑器内置字体：`ZCOOL XiaoWei`、`LXGW WenKai TC`、`Noto Serif SC`、`Noto Sans SC`、`Cormorant Garamond`。
- 截图验证即可，无需额外加载。

### 小程序落地阶段建议
- **中文展示字体 (`ZCOOL XiaoWei`)**：
  - 必须走 `wx.loadFontFace` 或子集化后内置到小程序包。
  - 备选系统栈(降级)：`-apple-system`, `PingFang SC`, `Hiragino Sans GB`, `Microsoft YaHei`, sans-serif；或 `Source Han Serif SC`, `Noto Serif SC`, `Songti SC`, `STSong`, serif(但注意该栈与 Noto Serif SC 视觉上几乎相同,无法还原画布的"明显不同"。)
  - 中文字体体积大,建议仅对出现过的固定文案做子集化。
- **中文二级文案字体 (`LXGW WenKai TC`)**：
  - 同样需 `wx.loadFontFace` 或子集化。
  - 当前应用的是 TC(繁体中文)版本,对简体字(如"柜""醺")存在缺字回落风险。若落地,应改用 `LXGW WenKai` 简体版,或针对目标文案做子集化时验证每个字形。
  - 该字族有 Bold/Light/Regular 三字重,但当前只用 Regular;层级靠字号与颜色,而非字重。
- **中文功能字体**：本版从黑体(Noto Sans SC)全部迁移到宋体(Noto Serif SC)。
  - 落地建议系统栈：`Source Han Serif SC`, `Noto Serif SC`, `Songti SC`, `STSong`, serif;失败时回退到系统无衬线栈。
  - 注意：`Noto Serif SC` 是系统可原生渲染的宋体,落地成本低,但 iOS/Android 字形与字重可能存在差异,需真机截图复核。
- **英文编辑体**：仅 `Cormorant Garamond Italic` 需要 `wx.loadFontFace`
  - 使用 HTTPS + CORS 配置
  - 提供 fallback：`Georgia, "Times New Roman", serif`
  - 仅加载拉丁文子集,文件小
  - 失败时优雅降级为 Georgia Italic
- 不要因字体加载阻塞首屏渲染；首屏先用系统栈,加载完成后再替换(或直接用系统字体作为最终 fallback)。

---

## 5. Preserved behavior / 保留行为

- 未改动任何产品逻辑：
  - 心情选择、推荐刷新、收藏、酒柜开关、底部导航
  - Hero 输入、CTA 按钮、分类跳转
- 未新增/删除文案，仅改变既有文案的视觉呈现。
- 未改动原 page `0:1` 的 1:1 真机复刻基线。

---

## 6. Remaining risks / 剩余风险

| 风险 | 说明 | 缓解 |
|---|---|---|
| iOS/Android 字体渲染差异 | `ZCOOL XiaoWei` 只有 Regular,真机可能偏细;Android 上小字号可读性需复核 | 系统栈兜底;策展卡标题若真机太细,可退回 Noto Sans SC |
| 中文字体落地体积 | `ZCOOL XiaoWei` 与 `LXGW WenKai TC` 全量字库均不可整包嵌入小程序 | 必须子集化,只打包展示文案与二级氛围文案中出现过的固定字 |
| `LXGW WenKai TC` 简体缺字回落 | TC 版对简体字(如"柜""醺")可能缺失,导致同一词中部分字 fallback 到系统字体 | 落地前用简体版 `LXGW WenKai`;或子集化时逐个字形校验;画布当前截图暂未发现明显回落 |
| Cormorant Garamond Italic 低分辨率可读性 | 19px 斜体在小屏 Android 上可能偏细 | 准备 Georgia Italic fallback；必要时提升 opacity/字号 1–2px |
| 中文 Display 小字号可读性 | 16px `ZCOOL XiaoWei` 在策展卡标题上偏细 | 真机若不过审,策展卡标题退回 `Noto Sans SC` |
| 中文二级文案小字号可读性 | 心情标签仅 11.4px、推荐理由详情 13.5px,`LXGW WenKai TC` 笔画偏细,在深色背景上可能发虚 | 真机截图复核;若发虚,心情标签/理由详情可分别退回 `Noto Serif SC` / `Noto Sans SC` |
| 功能宋体小字号可读性 | tabBar 文字仅 9.5px,`Noto Serif SC` 在深色背景上偏细,老人/低分辨率屏可能难认 | 建议将 tabBar 字号从 9.5px 提升至 11px;或真机不过审时回退 `Noto Sans SC` |
| 10 屏铺设时 token 漂移 | 若铺到详情/筛选/资料库等屏,容易个别覆盖导致不一致 | 落地时先建全局 typography token 文件,禁止散落 magic value |

---

## 7. Visual QA / 视觉验证

- 验证截图：`/Users/conrad/WorkBuddy/调酒灵感小程序/.workbuddy/screenshots/verify-fonts-round3-54_1.png`
- 五秒层级测试：
  1. 金汤力（Display L，`ZCOOL XiaoWei`，象牙白）
  2. 晚上好（Display XL，`ZCOOL XiaoWei` Regular，象牙白；其中「上」字 `LXGW WenKai TC` 柔化，三字视觉居中拼合）
  3. 随便逛逛（Heading 2，`ZCOOL XiaoWei`，象牙白）
  4. 看看这杯（主 CTA，amber 实心按钮）
  均可在 5 秒内识别,且全屏已无硬朗黑体。
- Squint 测试：高亮信息（酒名+问候）、中亮信息（二级文案/描述/标签/按钮）、低亮信息（数量/tabBar）三层清晰可分。
- Gold 测试：若去掉所有金色,层级仍可通过字号/字体区分。
- Serif / Script 纪律：
  - `ZCOOL XiaoWei` 用于主欢迎语（「晚上好」主体）+ 主展示标题。
  - `LXGW WenKai TC` 用于「晚上好」的「上」字柔化 + 短氛围句 + 酒款描述 + 推荐理由详情 + 心情标签。
  - 混排单字替换时，使用视觉居中对齐（`counterAxisAlignItems: CENTER`）而非 baseline；实测 baseline 对齐对不同字族的中文字框不生效且易产生偏移。
  - `Noto Serif SC` 用于「为什么推荐这杯」小标题、按钮文案、tabBar、数量元数据。
  - `Noto Sans SC` 仅用于状态栏时间/应用名、符号图标。
- Chill 测试：页面不再紧绷,更接近「安静酒吧手写酒单」而非「工具 dashboard」。
- 可读性标记：
  - ✅ 酒款描述 15px / 推荐理由详情 13.5px 用 `LXGW WenKai TC` 无裁切,氛围到位。
  - ⚠️ 心情标签 11.4px `LXGW WenKai TC` 偏细,需真机复核;若发虚可退回 `Noto Serif SC`。
  - ⚠️ tabBar 9.5px `Noto Serif SC` 偏细,建议提升至 11px;若坚持 9.5px 需真机确认可读性。

---

## 8. 后续建议

1. 若方向 OK,将本 token 系统铺到剩余 9 屏(详情/筛选/资料库/酒柜/采购/导出/欢迎浮层/快速偏好/更多条件)。
2. 在真实小程序中建立 `design-tokens.wxss` 或 CSS 变量文件,避免 magic value 散落。
3. 真机截图复核 iOS/Android 上 `ZCOOL XiaoWei`、`LXGW WenKai TC` 与 `Cormorant Garamond Italic` 的渲染差异;若细体字可读性不足,策展卡标题退回 Noto Sans SC。
4. 若决定把 `LXGW WenKai TC` 落到真机,应改用简体版或做子集化字形校验,规避"柜""醺"等字的 fallback 风险。
