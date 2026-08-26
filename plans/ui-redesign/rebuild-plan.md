# 前端视图层全量重构 · 执行方案

> 2026-08-13 ｜ 前置文档：`ui-audit.md`（问题诊断）、`interaction-contract.md`（58 条交互 + 8 组组件接口，验收基准）
> 关联决策：P5 提审版冻结不动，本重构为下一版本；风格方向待 Conrad 在 A/B/C 中选定后启动。

## 一、重构边界（先讲清"动什么、不动什么"）

| 层 | 动 / 不动 | 说明 |
|---|---|---|
| JS/TS 逻辑层 | **冻结** | 所有 Page/Component 方法、数据流、推荐引擎、埋点、存储零改动 |
| WXML 结构层 | **重写** | 布局结构可重排，但事件绑定、data-*、wx:if 条件、组件 props/events 按契约保留 |
| WXSS 样式层 | **重写** | 新 Token 体系全量替换；`app.wxss` 重建，页面/组件样式逐页重写 |
| app.json / 路由 / tabBar 配置 | **冻结** | 页面路径、tab 文案顺序不变 |
| 数据/组件接口 | **冻结** | catalog、tokens、utils、组件 properties/triggerEvent 不变 |

> 例外条款：若新设计确需 JS 配合（如新增一个纯展示 state），必须单独提 decision，`.ts`/`.js` 双改 + `node --check` + 全仓 grep 消费者，且不得在样式重构 PR 里夹带。

## 二、阶段划分（每阶段完成即暂停确认）

- **Stage 0 · 契约与方向**（本轮交付）：审计报告 ✅、交互契约 ✅、A/B/C 风格示意图 → **待 Conrad 选定方向**
- **Stage 1 · 设计规范**：选定方向的完整规范——色彩体系（语义化 Token 命名，废弃 cream/white 错位命名）、字号层级、间距/圆角规则、组件样式库（chip/按钮/badge/卡片/tabBar/弹层 统一选中态语言）→ 产出 `design-spec.md` + 新 `app.wxss` Token 草案 → **暂停确认**
- **Stage 2 · 组件层重构**：8 组件 + custom-tab-bar 先行（页面依赖它们）→ 每组件对照契约第 7 节验收 → 真机预览确认
- **Stage 3 · 页面层重构**（按依赖与风险排序）：detail（最复杂，三态机）→ discover（首屏）→ favorites → library → filter → shopping/export → 每页对照契约逐条打勾 + DevTools 截图验证
- **Stage 4 · 收尾**：独立 Agent 并行复核（回归型：全仓 grep 事件绑定/catchtap；视觉型：逐页对比规范；封板型：契约 58 条总验收）→ 隐私指引核对（纯样式重构不引入新接口，无需变更）→ 提审新版本

## 三、配对保障机制（怎么证明"一一配对上"）

1. **改前冻结**：`git` 打 tag `pre-ui-rebuild`，随时可 diff/回滚。
2. **改中对表**：每页重构 PR 描述里贴该页契约条目的勾选状态。
3. **改后自动化核对**：写一个 node 脚本扫描新旧 WXML，diff 所有 `bind*/catch*/bind:*` 与 `data-*` 集合——事件集合必须完全一致（类名可变）。这是"配对"的机器证明，不靠肉眼。
4. **真机验收**：契约勾选在 DevTools 真机预览完成，不只模拟器。

## 四、风险与对策

| 风险 | 对策 |
|---|---|
| catchtap 冒泡配对丢失（D4-D7 历史踩过） | 契约中已标红；重构模板里子按钮默认 catchtap |
| 组件事件名撞原生（tap/change） | 契约冻结 `select`/`chipTap` 等现名，不改 |
| scoped 样式同名类漂移（.col-card 等） | 新规范统一 BEM 命名 + 页面前缀，杜绝跨页同名 |
| 全局工具类组件需 `addGlobalClass` | 逐组件检查 options 保留 |
| Zero Asset 红线 | 新设计同样零位图，Hero 继续程序化（渐变+杯型/SVG） |
| 提审合规 | 不动 app.json 接口、不加新 API → 隐私指引无需变更 |

## 五、工期预估（仅供参考，按实际推进）

- Stage 1 设计规范：1 轮对话
- Stage 2 组件 8 个：1-2 轮
- Stage 3 页面 7 个：每页 1 轮（detail 单独 1 轮）
- Stage 4 复核 + 提审材料：1 轮
