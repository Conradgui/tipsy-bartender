# 调酒灵感小程序 v3.2.6 · Design Freeze + Phase 3 出码概览

## 状态

**五屏 Design Freeze @ v3.2.6（2026-07-08）**，并完成 3 个 Pre-code Lock + **Phase 3 微信小程序出码**。

## 本轮完成内容

### Pre-code Lock（3 项极小修正，非重设计）
- **P0-1 Amber-as-Foreground 对比度审计 + 新增 Amber Ink Token**
  - 补完 v3.2.5 遗漏的对称项：Amber 文字放在 White/Cream 上同样 2.74:1（未达 AA）。
  - 实测候选：Amber Fill `#D98B2B`（2.74/2.40:1 ❌）、Amber Strong `#B86A18`（4.11/3.68:1 ❌ 普通小字）、**Amber Ink `#9A5B12`（5.41/4.76:1 ✅ AA）**。
  - 正式拆分 Token：Amber Fill 仅实心背景 + Ink 文字；Amber Ink 用于浅色背景上的小字/Link/Badge/必要图标。
  - 修复 9 处（发现「今晚这一杯」、两处 Match Badge 文字+描边〔原 Brass 3.19:1 → Amber Ink〕、收藏空态描边 CTA、Hero Sparkle/Arrow 图标、两处激活收藏心形图标）。
- **P0-2 标注清理**：删除详情页「Sticky CTA（滚动时常驻底部）」设计说明节点（4:345）；全局扫描仅此 1 处真实标注。
- **P1 收藏洞察文案**：收藏 Filled 偏好正文升级为带洞察版本（「从这 4 杯看，你更偏爱清爽、柑橘和带酸感的风味……」）。

### 结构校验
4 个受影响帧 `capture_layout` problemsOnly 均零结构问题（发现页仅心情芯片 emoji 提示 = DS 既定）。

### Phase 3 出码（微信小程序 + TypeScript + 750rpx）
- **工程**：`miniprogram/`（原生小程序，自定义 Tab Bar，安全区适配，响应式重排，不改 IA/视觉层级）。
- **共享组件**：`custom-tab-bar`（4 等宽槽位 + 激活琥珀胶囊）、`welcome-overlay`（首次启动 AI Visible Once）、`mini-drink-visual`（程序化酒液渐变，三杯型）、`match-badge`（Amber Ink）、`chip`（选中=琥珀实心+Ink）。
- **五屏页面**：discover / detail（Above-the-Fold + 渐进披露 + Sticky CTA）/ filter（多选 Chip + 实时结果数）/ library（搜索 + 精选集 + 按基酒挑 + 全酒单）/ favorites（空态 + 有收藏洞察卡 + 2×2 网格）。
- **AI Visible Once**：单次 First-launch Welcome Overlay（标题「AI Bartender」、正文「选一个今晚的状态，我会帮你挑一杯，并告诉你为什么。」、CTA「开始」），本地 `hasSeenIntro`，不宣称自由 NL、不伪装 LLM。
- **本地存储**：收藏状态（`favorites`）+ 首次启动标记（`hasSeenIntro`）。
- **数据**：`utils/drinks.ts` 本地策展 8 款酒，零后端（战略决策 B）。

## 关键决策
- Amber Fill `#D98B2B` 与 Amber Ink `#9A5B12` 双 Token 分离；Amber Strong `#B86A18` 降级为仅大文本/UI(≥3:1)可选。
- 出码严格遵循冻结稿：颜色/字体/圆角/间距 Token 与画布一致；Mini Drink Visual 复用程序化 Hero 渐变，零位图。

## 校验结果
- 画布：Pre-code Lock 后 4 帧 `capture_layout` 零结构问题。
- 代码：Amber Ink `#9A5B12` 已应用于全部浅色背景前景；Amber Fill `#D98B2B` 仅用于实心背景。AI Visible Once 文案与冻结稿逐字一致。

## 交付物位置
- 小程序工程：`/Users/conrad/WorkBuddy/调酒灵感小程序/miniprogram/`（用微信开发者工具打开，`appid` 为 `touristappid` 测试模式）
- 四段式 Review：`/Users/conrad/WorkBuddy/调酒灵感小程序/.workbuddy/plans/review-handoff-v3.2.6.md`
- Design System（含 §1.6 Pre-code Lock）：`/Users/conrad/WorkBuddy/调酒灵感小程序/.workbuddy/plans/design-system-v3.2.md`
