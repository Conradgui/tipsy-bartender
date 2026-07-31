# 技术评估 · Skyline 渲染引擎 & TDesign 组件库（2026-07-22）

> 背景：用户要求对"上线前是否引入 Skyline / TDesign"做技术评估。
> 当前工程状态：零后端、主包 ~756K、原生 WebView 渲染、`lazyCodeLoading:"requiredComponents"` 已启用；已建立刻意的品牌设计系统（token 色板 + 自定义组件 page-shell / chip / prep-sheet / welcome-overlay）。
> 结论摘要：**Skyline = 提审后可选升级（Phase 7），不阻塞 P5；TDesign = 不采纳。**

---

## 1. Skyline 渲染引擎

### 1.1 引入所需的硬性改造（来自 skyline 技能配置规范）
- `app.json` 需新增：`"renderer": "skyline"`、`"rendererOptions": { "skyline": { "defaultDisplayBlock": true, "defaultContentBox": true, "disableABTest": true } }`、`"componentFramework": "glass-easel"`。
  - 注：`"lazyCodeLoading": "requiredComponents"` 当前**已就位**（✅ 无改动）。
- **滚动模型变更（最大风险点）**：Skyline 页面默认不滚动，必须把每页内容包进 `<scroll-view type="list" scroll-y style="height:100vh">`。当前 `discover / detail / filter / library / favorites` 五页均依赖**页面级滚动** → 需逐页重构 WXML 根容器。
- 每页 `.json` 需在 Skyline 下回归；`navigationStyle: "custom"` 与 glass-easel 兼容（✅）。
- 全量 WXSS 兼容性排查：本项目用到的 CSS 变量（✅ 支持）、flex（✅）、线性渐变 Hero（属 visual 模块 ✅ 支持）均兼容；但需逐一确认无 WebView-only 写法残留。
- 自定义组件 `page-shell / chip / prep-sheet / welcome-overlay` 需在 glass-easel 运行时回归。

### 1.2 收益
- 滚动与动画走 worklet 线程，长列表（`library` / `favorites` 共 50 项）更跟手；DevTools 性能评分有望 > 90/100（对齐成功指标）。
- 微信官方主推方向，长期红利（未来新特性优先 Skyline）。

### 1.3 成本 / 风险
- 五页滚动容器重构 + 全组件回归 + 全 WXSS 兼容排查，**引入真实回归风险**。
- 直接**扩大 P4 真机验收面**：分享、长按导出、空态、筛选联动等全部需在 Skyline 下重测。
- 当前内容以静态配方卡为主、无重动画，Skyline 的**边际收益有限**（"更顺"而非"功能缺失"）。

### 1.4 结论
**🔶 建议：提审通过（P5）之后再做，列为 Phase 7 可选性能升级，不进入 P4/P5 关键路径。**
理由：收益是体验增益而非功能缺口，而迁移风险会拖慢已就绪（自主工程 100% 完成、仅余用户侧动作）的上线节奏——违背"performance-first 但不为可选重构阻塞发布"的原则。

---

## 2. TDesign 组件库

### 2.1 现状
- 已有**刻意建立的品牌设计系统**（North Star：消费级工艺基线 + AI Bartender 自有品牌语言）：
  - token 色板：`--cream #F3F0EA` / `--amber-fill #D98B2B` / `--amber-ink #9A5B12` / `--brass #B08A4F` / `--teal #2F6F68` 等。
  - 自定义组件：`page-shell`（骨架/页脚/理性饮酒声明）、`chip`（筛选单选）、`prep-sheet`（制作步骤半屏）、`welcome-overlay`（首启引导）。
- 现有组件已覆盖全部交互需求，**无功能缺口**。

### 2.2 引入代价
- 路径 A（整体替换）：品牌漂移 + 重写成本，等于放弃既有差异化资产。
- 路径 B（并行混用）：包体膨胀 + 视觉语言割裂。

### 2.3 结论
**⛔ 不采用。** 自定义品牌系统是本产品的差异化资产，TDesign 会稀释它且带来 churn。若未来确需某标准交互（如日期选择），可**局部按需引入单组件**，但不整体采用。

---

## 3. 对上线 Roadmap 的影响
- **Skyline** → 新增 `Phase 7`（提审后可选性能升级），不进入 P4/P5 关键路径。
- **TDesign** → 不采纳，Roadmap 不排期。
- 当前 **P4（真机验收）/ P5（提审提交）** 不受本评估影响，按原计划推进；M0 评估已确认自主工程工作 100% 完成。

---

## 4. 决策记录
- 2026-07-22：Conrad 要求"做评估 + 往后推进 + 每模块更新 Roadmap"。
  - Skyline：提审后 Phase 7 可选，不阻塞 P5。
  - TDesign：不采纳（品牌系统差异化）。
