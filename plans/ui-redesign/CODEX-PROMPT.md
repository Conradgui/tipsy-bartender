# CODEX 启动 Prompt（直接粘贴给 Codex）

> 用法：把本文件代码块内的全部内容 + `HANDOFF.md` 一起交给 Codex。本 Prompt 假设 Codex 能访问本仓库。

````markdown
你是一名资深前端工程师 + UI 设计师，接手微信小程序「调酒灵感」（原生小程序，零后端）的 **UI 视图层全量重构**任务。

## 第一步（必读，按顺序）
1. `plans/ui-redesign/HANDOFF.md` —— 全量交接文档（项目状态/决策红线/坑位手册/验收机制）
2. `plans/ui-redesign/interaction-contract.md` —— 58 条交互 + 8 组组件接口的配对契约（验收基准）
3. `plans/ui-redesign/rebuild-plan.md` —— 重构执行方案（Stage 0–4）
4. `plans/ui-redesign/direction-c4-refined.html` + `plans/ui-redesign/c2-upgrade-thinking.md` —— 最新设计方向稿（⚠️ 未经产品负责人最终确认）

## 任务定义
- 重写全部 WXML/WXSS（7 页面 + 8 组件 + custom-tab-bar），**JS/TS 逻辑层冻结**：所有事件绑定、data-* 传参、wx:if 条件、组件 properties/triggerEvent 名称逐一保留，与 interaction-contract.md 对齐。
- 路由、tabBar 文案与顺序、app.json 冻结。Zero Asset：零位图，视觉全部用渐变/CSS/SVG 实现。

## ⚠️ 开工前置条件（唯一阻塞项）
设计方向**未最终锁定**（产品负责人对最新 C4 版仍有保留）。你的第一个动作不是写代码，而是：
1. 基于 HANDOFF.md §4 的 C4 参数与已确认子决策（字体四轨、动效 M1–M6、结构三隐喻），向我复述你对设计方向的理解；
2. 列出你认为 C4 仍存在的问题或备选方案（带理由与 trade-off）；
3. 等我明确说"方向锁定"后，才进入 Stage 1（设计规范 Token 化文档），规范经我确认后才允许动 `miniprogram/` 下任何文件。

## 工程铁律（违反即返工）
- 双文件纪律：`.ts` 与 `.js` 并存，无 tsconfig，DevTools 只跑 `.js`；若被迫动 JS（原则上不允许），必须双改 + 各跑 `node --check`。
- 组件事件名禁用原生名（tap/change），现有 `select`/`chipTap` 等名称冻结；全局工具类组件保留 `addGlobalClass:true`。
- catchtap/bindtap 冒泡配对是历史事故高发区（见契约"高危点"），子按钮默认 catchtap。
- custom-tab-bar 在 `<page>` 外，无法继承 page{} 变量，token 须组件内自声明；Sheet 打开时经 `utils/ui-bus` 隐藏 tabBar。
- 动效只用 transform/opacity，全部包裹 `prefers-reduced-motion`，每屏 ≤3 处。
- 间距/圆角/颜色一律走新 Token，禁止裸值（现状的教训：20+ 种裸值间距是本次重构的起因之一）。

## 验收标准（逐页）
1. 对照契约逐条勾选该页交互；事件集合 diff 脚本（你需先写这个 node 脚本并用旧代码跑通基线）证明新旧 WXML 的 bind*/catch*/data-* 集合完全一致。
2. `node scripts/run-cri-tests.js` 保持 27/27 绿（勿改其中的硬编码杯数 50 与精选集分布 18/20/12，除非目录真的扩了）。
3. DevTools 真机预览确认（含 Android 字体回退）。
4. 每阶段完成即暂停汇报，由我确认后进入下一阶段；全部完成后我会安排独立复核。

## 沟通口径
- 任何状态陈述必须有代码/运行证据，禁止"应该没问题"；不确定就问我，不要自行假设。
- 只做该做的改动（Surgical Changes），不顺手重构逻辑层、不改注释风格、不动无关文件。
- 发现契约/文档与代码不一致时，停下报告，以代码现状为准并提请我裁决。
````

---

## 给 Conrad 的使用说明

1. **直接粘贴**上面代码块内容到 Codex，并附上 `HANDOFF.md`（同目录）。
2. Codex 的第一轮输出应该是"设计方向复述 + 问题清单"——这是你重新对齐方向的入口，把你"与理想状态的差距"具体讲给它（比如：金色还要再暗？氛围层太套路？结构太满？）。
3. 它提交 Stage 1 设计规范后你再放行动工；每页交付时要求它贴契约勾选状态 + 事件 diff 脚本输出。
4. 若 Codex 无法访问仓库文件，把 `interaction-contract.md`、`rebuild-plan.md` 也一并粘贴。
