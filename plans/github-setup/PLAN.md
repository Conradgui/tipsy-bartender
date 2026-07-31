# GitHub 仓库初始化与文档体系建设 · 执行计划

> 创建日期：2026-07-31
> 目标仓库：`tonight-bartender`（GitHub 私有仓库）
> 决策来源：用户对"增强 prompt"的拍板结果

## 一、背景与关键澄清

原"增强 prompt"存在一处概念混淆，已先纠正：

- **GitHub / Git ≠ 微信小程序平台**。Git/GitHub 是版本控制与代码备份/协作，不运行小程序；微信小程序平台（MP）才是运行与发布处（开发者工具上传 → MP 后台提交审核 → 发布）。二者完全独立。
- 因此"文档完善后完成首次上线部署"指的是**微信平台动作**，不是 GitHub push；文档也不是上线的前置条件（P5 提审阻塞项均为 MP 侧用户操作）。

## 二、已确认决策（用户拍板）

| 项 | 决策 |
|---|---|
| 仓库名 | `tonight-bartender` |
| 提交范围 | 精简集：排除 `node_modules/`、`automation/`、`画布归档/`、`.workbuddy/`、`.codebuddy/`；入库干净源码 + 文档 + DECISION_LOG |
| 执行范围 | 建私有仓库并首次推送（外部动作，已获授权） |

## 三、环境事实（实测）

- 当前**不是** git 仓库（`git rev-parse` 报错）。
- `gh` CLI 已登录 `Conradgui`，token 含 `repo` 权限 → 可创建私有仓库并推送。WorkBuddy 左侧 GitHub 连接器 `disconnected` 不影响 `gh` CLI（两通道独立）。
- Secrets 扫描：源码目录无 `apikey/secret/token(鉴权)/私钥` 落入，仅设计色板 token 与 AI 计费 token 字样 → 零后端无密钥，可安全提交。

## 四、分阶段执行

- **Phase 0（完成）**：写 `.gitignore`；secrets 扫描取证。
- **Phase 1**：README.md / DECISION_LOG.md / CONTRIBUTING.md。
- **Phase 2**：git init → 提交（受 .gitignore 约束）→ `gh repo create tonight-bartender --private --remote=origin --push`；设置 description + topics。
- **Phase 3**：上线指引（微信平台 P5 提审分步，见 LAUNCH-GUIDE.md）。
- **Phase 4**：指向 `plans/ROADMAP.md` 作为后续迭代入口。

## 五、证据归档

- 本目录：PLAN.md（本文件）、LAUNCH-GUIDE.md、EXECUTION.md（执行记录与命令输出）。
