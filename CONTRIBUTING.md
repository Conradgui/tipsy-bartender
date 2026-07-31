# CONTRIBUTING

> 当前为**公开仓库（AGPL-3.0）单人维护**，欢迎 issue / PR；以下为协作约定基线。

## 协作前提
- 仓库默认 `main` 分支为保护分支，改动走 feature 分支 + PR。
- 提交信息建议 [Conventional Commits](https://www.conventionalcommits.org/)：`feat:` / `fix:` / `docs:` / `refactor:` / `chore:`。

## 开发约定（务必遵守，已有坑位）
- **双文件纪律**：任何 `.ts` 导出 / require 改动，必须同步 `.js` 并各跑 `node --check`；DevTools 只跑 `.js`。
- **require 数据用 `.js` 副本**：`require('../data/x.json')` 在微信运行时解析为 `x.json.js` 会静默回退，须 `require('catalog.js')`。
- **筛选 partition 纪律**：单维度横向切分、互斥 + 穷举，绝不跨维度 AND 组合。
- **基酒 canonical 契约**：`primaryBaseSpirit ∈ {gin,whiskey,rum,vodka,tequila,sake,brandy}`，改 enum 须同步 taxonomy。
- **组件事件名**：自定义组件 `triggerEvent` 不用 `tap`/`change` 等原生名，用 `select`/`chipTap`。

## 校验
- 扩目录后同步修改 `scripts/run-cri-tests.js` 的杯数 / 精选集分布硬编码。
- 提交前在微信开发者工具跑一遍 CRI 校验（`scripts/` 下）确保 27/27 + 行为 16/16 全绿。

## 环境
- 无需 `npm install` 运行时依赖（零构建）。`package.json` 仅含脚本工具。
- 用微信开发者工具打开根目录（识别 `project.config.json`）即可预览。
