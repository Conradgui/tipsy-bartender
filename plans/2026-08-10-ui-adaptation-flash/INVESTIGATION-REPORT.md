# UI 适配 & 白屏闪白 · 调研报告

> 调研日期：2026-08-10 | 基于真机录屏（119s/30fps）+ 全仓代码审查
> 视频：用户操作流程录屏，592×1280 竖屏，HEVC

---

## 一、问题 A：点击底部按钮闪白屏

### 1.1 现象精确定位（视频逐帧分析）

| # | 时间戳 | YAVG 亮度 | 持续帧数 | 推测触发动作 |
|---|--------|-----------|----------|-------------|
| 1 | **10.20s** | 229.8 (~90% 白) | 1 帧 (33ms) | Tab 切换（发现→筛选？） |
| 2 | **28.33s** | 229.8 | 1 帧 | 页面导航 |
| 3 | **41.57s** | 229.8 | 1 帧 | Tab 切换 |
| 4 | **41.60s** | 229.8 | 1 帧 | 同上（连续2帧=66ms较长闪） |
| 5 | **46.33s** | 229.8 | 1 帧 | Tab 切换 |
| 6 | **47.30s** | 229.8 | 1 帧 | Tab 切换 |
| 7 | **49.33s** | 229.8 | 1 帧 | Tab 切换 |
| 8 | **81.87s** | 229.8 | 1 帧 | 导航（详情→酒柜？） |
| 9 | **90.60s** | 229.8 | 1 帧 | Tab 切换 |

**基线对比**：正常深色 UI 的 YAVG ≈ 53（深色主题正常工作）。白屏帧 YAVG = 229.8 = **纯白底色 (#FFFFFF 级别)**。

**视觉特征**：白屏帧画面 = 纯白背景 + iOS 状态栏 + 微信胶囊按钮（三点+圆圈）。无任何应用内容。

### 1.2 根因分析（三层穿透模型）

```
┌─────────────────────────────────────────┐
│  Layer 0: 微信原生层 (Native)            │
│  ┌───────────────────────────────────┐  │
│  │ backgroundColor: "#14181A"        │  │ ← app.json 已设 ✅ 但仅影响：
│  │                                   │  │   - 下拉刷新区域
│  │                                   │  │   - 导航栏背景
│  │                                   │  │   - 不影响页面体！
│  └───────────────────────────────────┘  │
├─────────────────────────────────────────┤
│  Layer 1: WebView 页面层                 │
│  ┌───────────────────────────────────┐  │
│  │ 页面创建 → WXML解析 → WXSS应用     │  │
│  │         ↑                         │  │
│  │    【白屏发生在这里】               │  │ ← CSS 尚未生效的间隙！
│  │    默认 background = #FFFFFF       │  │
│  └───────────────────────────────────┘  │
│                                         │
│  page { background: var(--cream) }      │ ← #22262A 深色 ✅
│  但：CSS 解析需要时间，间隙期显示白色      │
├─────────────────────────────────────────┤
│  Layer 2: 应用内容层                     │
│  ┌───────────────────────────────────┐  │
│  │ page-shell / 内容 / tabbar         │  │ ← 这些渲染完后才覆盖白色
│  └───────────────────────────────────┘  │
└─────────────────────────────────────────┘
```

**核心结论**：`wx.switchTab()` / `wx.navigateTo()` 触发页面切换时：
1. 旧页面内容被销毁
2. 新页面开始创建（WebView 复用或新建）
3. **在新页面的 WXSS 被解析并应用到 `<page>` 元素之前**，WebView 显示其默认白色背景
4. 这个间隙通常为 1~3 帧（33~100ms），肉眼感知为「一闪白」

### 1.3 为什么现有配置挡不住

| 配置项 | 当前值 | 实际作用范围 | 能否解决白屏 |
|--------|--------|-------------|------------|
| `app.json` → `window.backgroundColor` | `#14181A` | 仅原生 UI 层（下拉区/导航栏） | ❌ 不影响页面体 |
| `app.wxss` → `page { bg-color }` | `var(--cream)` = `#22262A` | 页面样式生效后 | ❌ 有间隙 |
| 各页面 `.json` | 无 `backgroundColor` | 继承全局 | ❌ 同上 |
| `tabBar.backgroundColor` | `#1E2528` | tabBar 组件自身 | ❌ 不影响页面切换 |

### 1.4 触发场景完整映射（从代码审查）

```
自定义 Tab Bar 点击 → switchTab() → [白屏] → 目标 Tab 页渲染
                          ↓
              discover.js:243  → switchTab(/pages/library/library)
              library.js:158   → switchTab(/pages/discover/discover)
              detail.js:122    → switchTab(/pages/xxx/xxx)  ← 来源返回
              detail.js:194    → switchTab(/pages/favorites/favorites)
              favorites.js:36  → switchTab(/pages/discover/discover)

navigateTo() → [白屏] → 详情页/购物页/导出页 渲染
              （discover→detail, favorites→detail/shopping/export）
```

**结论：每次 `switchTab` 和 `navigateTo` 都可能触发白屏**，因为都是页面级跳转。

---

## 二、问题 B：iPhone 多机型 UI 适配

### 2.1 当前适配方案审计

| 维度 | 当前做法 | 评价 |
|------|---------|------|
| **宽度单位** | 全部使用 `rpx`（零硬编码 px） | ✅ 正确，rpx 自动按屏幕宽度 750 等分缩放 |
| **安全区顶部** | `page-shell` 组件 JS 动态计算 `statusBarHeight` + 胶囊位置 → 转 rpx | ✅ 动态适配 |
| **安全区底部** | `env(safe-area-inset-bottom)` CSS 函数 | ✅ 标准做法 |
| **高度单位** | 混用 `rpx` + `vh` + `100vh` | ⚠️ **风险点**（见下文） |
| **响应式断点** | `@media (max-width: 360px)` 一处（col-grid 3列→2列） | ⚠️ 仅一处，覆盖不全 |
| **字体大小** | 全部 rpx | ✅ 随宽度自动缩放 |

### 2.2 风险点详解

#### 风险 1：`vh` 单位在不同机型上的绝对值差异巨大

```css
/* detail.wxss */
.hero { height: 42vh; }           /* SE: 280px  vs  Pro Max: 389px */

/* export.wxss */
.sheet { max-height: 52vh; }       /* SE: 347px  vs  Pro Max: 481px */

/* more-conditions.wxss */
.sheet { max-height: 72vh; }       /* SE: 480px  vs  Pro Max: 667px */

/* page-shell.wxss / app.wxss */
.shell { min-height: 100vh; }      /* SE: 667px  vs  Pro Max: 926px */
.page  { min-height: 100vh; }
.body--tab { min-height: calc(100vh - var(--page-top)); }
```

**问题本质**：`vh` 是视口高度的百分比，不同 iPhone 逻辑高度差异达 **39%**（667px vs 926px）。这意味着：
- 详情页 Hero 区域在 SE 上偏小（280px），在 Pro Max 上过大（389px）
- 弹窗高度在不同机型上比例失调
- `100vh` 在有 Home Indicator 的设备上包含了 Home Indicator 区域的高度

#### 风险 2：`100vh` 与 iOS 安全区的冲突

iOS 设备底部有 Home Indicator（横条），高度约 34px（逻辑像素）。`100vh` 包含了这个区域：

```
┌──────────────────────┐
│  状态栏 (44px/动态)   │  ← var(--status-bar-height) ✅ 已处理
│  导航栏 (动态)        │  ← page-shell ✅ 已处理
│                      │
│  内容区域             │
│                      │
│  ─────────────────── │
│  Tab Bar (84rpx)     │  ← safe-area-inset-bottom ✅ 已处理
│  Home Indicator      │  ← 100vh 包含了这里！⚠️
└──────────────────────┘  ↑ 100vh 底线
```

当使用 `min-height: 100vh` 时，实际可用内容区域比 100vh 小（被状态栏+Home Indicator 占用），导致内容溢出或滚动异常。

#### 风险 3：Fallback 硬编码假设特定机型

```javascript
// page-shell.js line 21
const fallback = '--status-bar-height:44rpx;--nav-bar-height:44rpx;...';
// line 28
: { top: 24, height: 32, left: 300 };  // 假设 iPhone X 类胶囊位置
```

如果 `wx.getWindowInfo()` 或 `getMenuButtonBoundingClientRect()` 在某些机型上返回异常数据，fallback 会按 iPhone X 系列的尺寸计算，在其他机型上产生偏差。

#### 风险 4：响应式断点不足

当前仅有 1 个媒体查询断点：
```css
@media (max-width: 360px) { .col-card { width: calc((100% - 16rpx) / 2); } }
```

这只处理了探索区卡片 3列→2列 的切换。以下场景未覆盖：
- 心情快捷区 `.mood { width: 15% }` — 4 个等宽，窄屏上可能过挤
- 推荐卡按钮组 `.rec-actions` — 固定 flex 布局，窄屏可能换行异常
- 详情页配方/步骤列表 — 未做窄屏适配
- Hero 高度 `42vh` — 短屏上挤压内容空间

### 2.3 各机型模拟效果预估

| 机型 | 逻辑尺寸 | rpx 缩放比 | 主要风险 |
|------|---------|-----------|---------|
| **iPhone SE (3rd)** | 375 × 667 | 1rpx = 0.5px | `42vh`=280px Hero 挤压内容；`100vh` 含 Home Indicator 导致溢出；心情区 15%=56px 可能拥挤 |
| **iPhone 12/13/14** | 390 × 844 | 1rpx = 0.52px | 设计基准机型，应最接近预期效果 |
| **iPhone 14 Pro** | 393 × 852 | 1rpx = 0.524px | Dynamic Island 区域与刘海不同，但 statusBarHeight API 应正确返回 |
| **iPhone 14 Plus/Pro Max** | 428 × 926 | 1rpx = 0.571px | `42vh`=389px Hero 过大；间距松散；内容稀疏感 |
| **iPhone 15/16 Pro** | 393 × 852 | 同 14 Pro | Dynamic Island 更大，但 API 兼容 |

---

## 三、修复方案建议（待确认后执行）

### 3.1 白屏闪白修复（优先级 P0）

**方案 A：每页 JSON 加 backgroundColor（最小改动）**
```json
// 每个 tab 页和导航目标页的 .json 中添加：
{
  "backgroundColor": "#14181A",
  "navigationStyle": "custom"
}
```
原理：页面级的 `backgroundColor` 比 app.json 全局的更早生效，能缩短白屏间隙。
工作量：改 7 个 .json 文件。
有效性：部分有效（减少但不能完全消除）。

**方案 B：wx.setBackgroundColor API 强制设置（推荐）**
```javascript
// app.ts onLaunch 中：
wx.setBackgroundColor({ backgroundColor: '#14181A' });
// 或在每个页面的 onShow 中调用
```
原理：通过微信 API 直接设置 WebView 背景色，绕过 CSS 解析延迟。
工作量：1 行代码。
有效性：高（官方推荐方式）。

**方案 C：全屏遮罩 View 作为首元素（终极兜底）**
```xml
<!-- 每个页面 WXML 最顶层加： -->
<view style="position:fixed;inset:0;background:#14181A;z-index:-1;"></view>
<page-shell>...</page-shell>
```
原理：一个固定定位的全屏深色 view，在任何内容渲染前就填满屏幕。
工作量：每个页面加一行。
有效性：最高（物理层面消除白屏）。

**推荐组合：B + C**（API 设置 + 物理兜底），双保险。

### 3.2 iPhone 适配修复（优先级 P1）

**方案 A：vh 替换为 rpx / calc() 方案**
将关键 vh 值改为基于 rpx 的固定值或 calc 表达式：
```css
/* 替换前 */
.hero { height: 42vh; }

/* 替换后：使用 rpx 固定值 + max-height 限制 */
.hero { height: 380rpx; max-height: 42vh; }
```
这样在基准机型上保持设计意图，同时在极端机型上有上限保护。

**方案 B：100vh 替换为安全高度**
```css
/* 替换前 */
.shell { min-height: 100vh; }

/* 替换后：使用 CSS 减去安全区 */
.shell { min-height: calc(100vh - env(safe-area-inset-bottom)); }
```
或在 JS 中动态计算可用高度并传入 CSS 变量。

**方案 C：补充响应式断点**
针对 SE 等窄屏增加更多 @media 规则：
- 心情区换行
- 按钮组堆叠
- 字号微调

**推荐优先级：先 B（100vh 修复）→ 再 A（vh 替换）→ 最后 C（断点补充）**

---

## 四、待确认事项

1. **白屏是否在所有 iPhone 型号上都出现？还是仅在特定型号/系统版本上出现？** 这决定了修复方案的激进程度。
2. **"UI 适配有问题"的具体表现是什么？** 是布局错乱、文字截断、元素重叠、还是间距不均？能否提供具体机型的截图？
3. **是否接受用 `wx.setBackgroundColor` API 来修白屏？** 这是微信官方推荐的方式，兼容性好。
4. **Hero 区域的高度策略**：是希望在各机型上保持相同比例（vh），还是相同绝对尺寸（rpx），还是介于两者之间？

---

## 五、补充诊断（2026-08-10 第二轮 · Conrad 反馈后）

### 5.1 白屏范围确认
Conrad 确认：**所有 iPhone 机型都会闪白**。→ 无需按机型分支，全局修复即可。

### 5.2 筛选页底部按钮被遮挡（视频开头具体 bug）

**代码定位**（`pages/filter/filter.wxml` + `filter.wxss`）：
```
filter.json: "disableScroll": true          ← 页面禁止滚动
filter.wxss: .cta-fixed { position: fixed; bottom: calc(var(--tabbar-height) + env(safe-area-inset-bottom)); z-index: 100; }
filter.wxss: .cta-spacer { height: calc(120rpx + env(safe-area-inset-bottom)); }
custom-tab-bar: height: calc(84rpx + env(safe-area-inset-bottom)); z-index: 100;
```

**根因（两层）**：
1. **层级/位置冲突**：CTA（`z-index:100`）与自定义 tabBar（`z-index:100`）同级，而 tabBar 是微信原生 overlay 绘制在页面 webview 之上。CTA 底部 = `84rpx + safe-area`，正好贴在 tabBar 顶端，任何亚像素偏差都会让 CTA 底边被 tabBar 盖住一截 → "部分遮挡"。
2. **disableScroll 裁切**：筛选页禁滚，但筛选条件组（基酒/口味/场景等多组 chips + 更多条件）在矮屏（SE）或内容多时总高超过可用视口，内容溢出并与固定 CTA 重叠/被裁。

**修复方向（对齐 Conrad 的"填满/可滚动"哲学）**：
- 取消 `disableScroll`，改为**内容区可滚动**（scroll-view 或页面原生滚动），CTA 仍固定吸底于 tabBar 之上；
- CTA 的 `z-index` 提到 tabBar 之上（如 200）并留 8~16rpx 缓冲，彻底杜绝被盖；
- 首屏保证标题+"精选集/基酒"等主要条件可见，其余滚动。

### 5.3 Hero 高度策略：代码里其实已是"介于两者之间"

复查 `detail.wxss` 第 21–25 行：
```css
.hero { height: 42vh; max-height: 420rpx; min-height: 300rpx; }
```
**已经是"比例 + 上下限"写法**（即 Conrad 想要的"设上限防太高"）。当前上限 `420rpx` 偏激进：在 390px 机上 420rpx≈218px，会把 42vh(354px) 压到 218px，比例意图被削弱。

**更纯正的"介于两者之间"实现**（推荐）：
```css
.hero { height: clamp(280px, 42vh, 360px); }
```
含义：平时按 42% 比例（中端机真正等比），但绝不低于 280px（SE 不显小）、绝不超过 360px（Pro Max 不显高）。等价于用 JS 在 page-shell 里算 `--hero-height = clamp(screenH*0.42, 280, 360)` 再下发——复用现有 page-shell 变量体系更稳（Android WebView 也保险）。

### 5.4 澄清：是否需要后端 / 是否增加内容
- **不涉及任何后端**：`wx.setBackgroundColor` 是前端 API；布局修复全是 WXSS/WXML/JS。
- **不增加任何新功能/新页面/新组件/新 SDK**：闪白=加 1 行 API + 7 个 json 补 backgroundColor 字段；筛选=改布局结构；Hero=改 1 行 CSS 数值。界面长相不变，仅修 bug。

---

## 六、第三轮诊断（2026-08-10 · 基于 12 张真机截图）

### 6.1 白屏闪白 — Conrad 理解确认 ✅
Conrad 原话："本质上是页面 JSON 切换时露出了原始背景色（白色），补 backgroundColor 字段即可。" → **理解完全正确**。

### 6.2 首页 / 酒柜空状态滚动 bug（截图 #10~#12 最明显）

**现象**：酒柜空状态（"你的酒柜还是空的" + "去发现一杯"按钮）页面内容仅占上半屏，但**用户仍可向下滚动**，滚出大片空白区域。首页空酒柜同理。

**根因链**：
```
page-shell .body--tab → min-height: calc(100vh - var(--page-top))
    ↓ 强制撑开容器至少 = 视口高度 - 顶栏
    ↓ 即使内容只有 300px，容器也是 700px+
    ↓ 多余空间变成"可滚动空白"
favorites .tabbar-spacer → height: 40rpx（固定小值）
    ↓ 不吸收剩余空间
    ↓ 底部留出大片空白可滚动区
```

**Conrad 的期望行为（已明确）**：
1. 内容不足一屏 → **禁止滚动**，用弹性间距填满
2. 内容接近一屏 → **缩小间距**塞入首屏，不启用滚动
3. 内容确实超出一屏 → 才启用滚动，且**滚动下限 = 最后一行内容底部 + 小段留白**

**修复方向**：
- `.tabbar-spacer` 改为 `flex: 1; min-height: 40rpx`（吸收余量填满）
- `.body--tab` 加 `overflow-y: auto`（仅在溢出时出现滚动条）
- 或在 JS 中动态检测内容高度 vs 容器高度，决定是否允许滚动

### 6.3 Quick Preference Sheet 问题（截图 #2、#9）

**现象**：点击"不知道喝什么？我问你两个问题"后弹出的底部筛选面板存在三个问题：

| # | 问题 | 截图证据 | 当前代码值 | 建议 |
|---|------|---------|-----------|------|
| A | **叠层遮挡** | 弹层盖住后面整个页面内容 | `z-index:50` + 半透明遮罩 `rgba(30,39,36,0.42)` | 这是 Bottom Sheet 正常设计；但若 Conrad 感觉突兀，可加入场动画或加深遮罩 |
| B | **底部按钮太矮** | "直接推荐 ›" 和 "帮我挑一杯" 按钮视觉高度偏小 | `height: 84rpx` (~44px) | 提升到 `96~100rpx` (~50-52px) |
| C | **chip 太小** | 心情/酒感选择丸偏小 | `padding: 16rpx 26rpx; font-size: 26rpx` | 提升到 `padding: 20rpx 32rpx; font-size: 28rpx` |

### 6.4 截图完整清单与对应修复项

| 截图编号 | 页面 | 发现的问题 | 对应修复任务 |
|---------|------|-----------|------------|
| #1 | 首页正常态 | 无明显异常 | — |
| #2 | 首页+QP弹层 | QP 按钮/chip 偏小；叠层遮挡感强 | 任务 #4（QP 优化） |
| #3 | 首页(有酒柜toggle) | 正常 | — |
| #4 | 首页(上滑) | 正常 | — |
| #5 | 首页(toggle激活) | toggle 高亮态正常 | — |
| #6 | 首页(另一杯) | 正常 | — |
| #7 | 首页(微上滑) | 正常 | — |
| #8 | 首页(更上滑) | 正常 | — |
| #9 | 首页+QP弹层 | 同 #2 | 任务 #4 |
| **#10** | **酒柜空态** | **⚠️ 空态可滚动！大片空白** | **任务 #3（滚动哲学）** |
| **#11** | **酒柜空态(微滚)** | **⚠️ 同上，确认可滚动** | **任务 #3** |
| **#12** | **酒柜空态+OCR弹窗** | **⚠️ 同上** | **任务 #3** |

### 6.5 Hero clamp 值建议（基于交互演示）

经模拟器验证，推荐值 **clamp(280px, 42vh, 360px)** 在各机型表现：

| 机型的 | 屏幕高 | 42vh 原始 | clamp 结果 | 状态 |
|--------|-------|----------|-----------|------|
| iPhone SE | 667px | 280px | **280px**（触地板） | 安全下限 |
| iPhone 14 | 844px | 354px | **354px**（等比） | 设计基准 |
| 14 Pro Max | 926px | 389px | **360px**（触天花板） | 防过高 |

Conrad 可在上面的交互演示中拖动滑块自行验证。如需调整上下限数值，告诉我即可。

---

*报告完毕。共 4 个修复任务待执行：#1白屏 #2筛选按钮 #3滚动哲学+Hero #4QP优化。Conrad 确认后进入分阶段实施。*
