# 调酒灵感 · tonight-bartender

[![License: AGPL-3.0](https://img.shields.io/github/license/Conradgui/tonight-bartender)](./LICENSE)
[![Platform: WeChat Mini Program](https://img.shields.io/badge/Platform-WeChat%20Mini%20Program-07C160)](https://mp.weixin.qq.com/)
[![Built with: 原生 WXML/WXSS/JS](https://img.shields.io/badge/Built%20with-%E5%8E%9F%E7%94%9F%20WXML%2FWXSS%2FJS-576B95)](https://developers.weixin.qq.com/miniprogram/dev/framework/)
![Backend: Zero (offline)](https://img.shields.io/badge/Backend-Zero%20(offline)-brightgreen)

> 微信小程序：基于「酒柜拥有度」的个性化鸡尾酒推荐、采购清单与配方管理工具。
> **零后端 · 纯源码 · 零构建**（无 npm 依赖、无打包链）。

---

## 目录

- [一、项目简介](#一项目简介)
- [二、功能特性](#二功能特性)
- [三、技术架构](#三技术架构)
- [四、核心模块划分](#四核心模块划分)
- [五、用户使用流程](#五用户使用流程)
- [六、设计思路](#六设计思路)
- [七、关键技术决策及理由](#七关键技术决策及理由)
- [八、目录结构](#八目录结构)
- [九、本地开发与上线](#九本地开发与上线)
- [十、License](#十license)

---

## 一、项目简介

「调酒灵感」帮助用户从自己**实际拥有的酒**出发，发现能调的鸡尾酒、生成缺料采购清单、管理配方与调制记录。产品以"酒柜"为核心主轴组织全流程：声明拥有 → 推荐能调 / 差一味 / 缺料 → 采购清单 → 调制记录。

当前形态为**个人主体的微信小程序**，零后端（所有状态存于本地 Storage），推荐与分析在端侧纯算法完成。后端能力（云同步、自创内容、AI 推荐、公开社区）已在路线图中规划，需引入微信云开发后解锁。

---

## 二、功能特性

- **酒柜驱动推荐**：以你实际拥有的酒为信号，先按「可制作性」硬性分层再打分，天然避免推荐重复感。
- **采购清单聚合**：跨收藏酒汇总缺料、去重并按使用杯数排序，一眼看清「最该先买哪一味」。
- **卖点 / 买点导出**：单杯结构化导出（卖点 + 要买的清单 + 做法 + 风味），便于分享与自制。
- **端侧纯算法推荐**：多信号加权（心情 / 口感 / 基酒 / 场景 / 酸甜苦 / 易得 / 拥有度）+ 冷启动轮转，零后端零联网。
- **深色主题 + 零位图**：程序化 Hero 与杯型，规避包体与版权风险；贴合酒饮品类氛围。
- **点对点分享（规划中）**：网易云式单酒 / 酒单卡片，个人主体即可（公开社区需企业主体）。

---

## 三、技术架构

| 维度 | 选型 | 说明 |
|---|---|---|
| 渲染 | 微信原生 WebView（非 Skyline，暂定） | `lazyCodeLoading: "requiredComponents"` 已启用 |
| 语言 | WXML / WXSS / JS | TS 仅作为 `.ts` 文档源，**无构建链**；DevTools 只跑 `.js`，故关键导出写双文件（`.ts`+`.js`） |
| 状态 | 本地 Storage | 收藏、酒柜、偏好、埋点均在端侧 |
| 后端 | 当前**零后端** | 路线图规划微信云开发（见 DECISION_LOG ADR-001） |
| 设计系统 | 自研 token 色板 + 自定义组件 | 默认**深色主题**（Layer 0）；组件：page-shell / chip / prep-sheet / welcome-overlay |
| 资源 | 程序化 Hero（线性渐变 + 杯型），**零位图** | 满足 Zero Asset 约束 |

---

## 四、核心模块划分

**页面（pages）**
- `discover` 发现 / 推荐（高分带 + 探索带，可切换"按我的酒柜推荐"）
- `filter` 筛选（单维度横向互斥分区）
- `library` 酒库（全量浏览）
- `detail` 详情（卖点 + 做法 + 导出）
- `favorites` 酒柜 / 收藏
- `shopping` 采购清单（跨收藏汇总去重）

**工具（utils）**
- `recommend` 多信号加权推荐引擎 + 冷启动轮转
- `buying-analysis` 采购清单聚合 + 买点信号
- `export-cocktail` 卖点 / 买点结构化导出
- `adapter` 目录适配与 token 守卫回退
- `taxonomy` 基酒分类法（7 种 canonical）

---

## 五、用户使用流程

```
声明酒柜（favorites）
   │
   ▼
发现推荐（discover，可开「按我的酒柜推荐」）
   │
   ├─▶ 查看详情 / 导出卖点与买点（detail → export）
   │
   ▼
生成采购清单（shopping：差一味 / 缺料汇总去重）
   │
   ▼
调制记录（本地）
```

---

## 六、设计思路

- **以酒柜为核心主轴**：不是把酒柜当附加 toggle，而是用"拥有度"驱动推荐分层与采购闭环。
- **消费级工艺基线 + 调酒师人设**：首启 Overlay 设定人设「今晚的调酒师」（去 AI 措辞以规避审核口径）；Voice 专业克制有温度、第二人称、建议非判定。
- **Zero Asset**：全程序化 Hero 与杯型，零位图，规避包体与版权风险。
- **深色主题默认**：掩盖 UI / 动效短板，且贴合酒饮品类氛围（Layer 0，2026-07-27 落地）。

---

## 七、关键技术决策及理由

完整记录见 [`DECISION_LOG.md`](./DECISION_LOG.md)（ADR-001 ~ ADR-009）。摘要：

1. **零后端是约束不是红线**（ADR-001）：当前因"不会做后端"而零后端，引入云开发后解除。
2. **深色主题默认**（ADR-002）：掩盖短板 + 贴合品类。
3. **基酒 7 种 canonical**（ADR-003）：gin/whiskey/rum/vodka/tequila/sake/brandy，改枚举须同步 taxonomy。
4. **不引入 TDesign npm**（ADR-004）：项目零构建零 npm，TDesign 需 Build npm 且稀释品牌 → 改手搓品牌组件。
5. **Skyline 推迟**（ADR-005）：性能非视觉问题，迁移成本高，提审后可选。
6. **多信号推荐 + 冷启动轮转**（ADR-006）：守零后端 / Phase D 红线（不反哺行为）。
7. **网易云式点对点分享**（ADR-007）：个人主体即可，公开社区才需企业主体。
8. **IA 以酒柜为主轴**（ADR-008）：重构方向。
9. **仓库策略：公开(AGPL-3.0) + 精简集**（ADR-009）：排除构建 / 记忆目录，见 `.gitignore`。

---

## 八、目录结构（精简集视角）

```
调酒灵感小程序/
├── miniprogram/        # 小程序源码（pages / components / utils / app.*）
├── data/               # 目录数据（catalog 等）
├── docs/               # 设计 / 评审文档
├── plans/              # 路线图与专项计划（含 github-setup/）
├── research/           # 调研
├── audit/              # 审计
├── pm/                 # 产品管理
├── catalog-batches/    # 目录分批数据
├── scripts/            # 校验 / 构建脚本
├── project.config.json # 微信项目配置（含 appid）
├── package.json        # 零运行时依赖（仅脚本工具）
├── README.md
├── DECISION_LOG.md
└── CONTRIBUTING.md
```

> 已排除：`node_modules/`、`automation/`、`画布归档/`、`.workbuddy/`、`.codebuddy/`（详见 `.gitignore`）。

---

## 九、本地开发与上线

- **本地开发**：用微信开发者工具打开本仓库（识别 `project.config.json`），即可预览 / 调试。
- **上线（提审）**：属微信平台动作，与 GitHub 无关。分步指引见 [`plans/github-setup/LAUNCH-GUIDE.md`](./plans/github-setup/LAUNCH-GUIDE.md)。
- **路线图**：后续迭代入口见 [`plans/ROADMAP.md`](./plans/ROADMAP.md)。

---

## 十、License

Copyright © 2026 Conrad. 本仓库以 **GNU Affero General Public License v3.0（AGPL-3.0）** 开源。

- 任何人复用、改写或派生本仓库代码，**必须同样以 AGPL-3.0 开源**；
- 若将修改后的代码以网络服务形式运行（SaaS），**必须向用户提供对应源码**；
- 使用 / 派生须保留版权与许可声明（署名）。

完整条款见仓库根目录 [`LICENSE`](./LICENSE)。
