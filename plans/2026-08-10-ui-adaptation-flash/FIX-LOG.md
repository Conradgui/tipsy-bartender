# 修复落地记录 · UI 适配 & 白屏闪（2026-08-10）

> 配套文档：`INVESTIGATION-REPORT.md`（调研/根因/方案）、`hero-clamp-demo.html`（Hero 策略交互演示）。
> 范围：纯 WXSS / JSON / 双文件 `.ts`+`.js` 改动，**未引入任何 npm 依赖、未触碰网络请求、零后端红线 intact**。

## 一、落地清单（4 修复 + 1 阻断级回归补刀）

### Fix 1 — 切页白屏闪白
| 文件 | 改动 |
|---|---|
| `miniprogram/app.ts` / `app.js` | `onLaunch` 顶层加 `wx.setBackgroundColor({ backgroundColor:'#14181A' })`，包 try/catch（旧基础库不支持时忽略，页面 json 仍兜底） |
| `discover/filter/library/favorites/detail/export/shopping` 共 7 个页面 `.json` | 加 `"backgroundColor": "#14181A"` |

机理：WebView 默认白底在 CSS 解析前于 `switchTab`/`navigateTo` 过渡穿透；`app.json` 的 `backgroundColor` 只覆盖原生层，故需 API + 每页 json 双保险。

### Fix 2 — 筛选页底部按钮遮挡
| 文件 | 改动 |
|---|---|
| `pages/filter/filter.json` | 移除 `"disableScroll": true`（内容滚动改由 page-shell 承载） |
| `pages/filter/filter.wxss` | `.cta-fixed` `z-index: 100 → 200`（高于自定义 tabBar 的 `100`），确保 CTA 完整浮于 tabBar 之上 |

### Fix 3 — 滚动哲学重构（100% 填充 / 仅真溢出才滚）
| 文件 | 改动 |
|---|---|
| `components/page-shell/page-shell.wxss` | `.shell`：`min-height:100vh` → `height:100vh; display:flex; flex-direction:column; overflow:hidden`；`.body--tab`/`.body--detail`：去掉 `min-height`，改为 `flex:1; overflow-y:auto; -webkit-overflow-scrolling:touch` |
| `pages/favorites/favorites.wxss` | `.tabbar-spacer`：`flex-shrink:0; height:40rpx` → `flex:1; min-height:40rpx`（吸收余量） |
| `pages/detail/detail.wxss` | `.hero`：`height:42vh; max-height:420rpx; min-height:300rpx` → `height:42vh; height:clamp(280px,42vh,360px)`（保留 42vh 兜底；介于纯比例与绝对尺寸之间：小屏封底 280px、大屏封顶 360px） |

**阻断级回归补刀（评审抓出后修复）**：全局 `app.wxss` 的 `.page { min-height:100vh }` 从未被覆盖，导致所有页面在 tall iPhone 仍被撑高 ~200rpx → 幻影滚动。已改为：
```
.page { flex:1; min-height:0; padding:0 31rpx; }
```
使 `.page` 作为 page-shell `.body`（flex 列）的唯一子项靠 `flex:1` 填满、`min-height:0` 抵消溢出。

### Fix 4 — Quick Preference Sheet 优化
| 文件 | 改动 |
|---|---|
| `pages/discover/discover.ts` / `discover.js` | 顶部 `import/require { setTabBarHidden } from '../../utils/ui-bus'`；`onOpenQuickPref` 调 `setTabBarHidden(true)`；`onQpClose`/`onQpConfirm`/`onQpSkip` 调 `setTabBarHidden(false)`（隐藏 tabBar 防叠层，与既有 `more-conditions` 范式一致） |
| `pages/discover/discover.wxss` | `.qp-confirm` 高 `84→96rpx`；`.qp-skip` 高 `84→96rpx`；`.qp-chip` padding `16/26→20/32rpx`、font `26→28rpx`；`.qp-chip--feel` padding `18/34→22/40rpx` |

## 二、双文件同步核验
- `app.ts` ↔ `app.js`：`setBackgroundColor` + try/catch 逐字对应（仅注释行数差异）。
- `discover.ts` ↔ `discover.js`：`ui-bus` import/require + 4 处 `setTabBarHidden` 调用位置/参数一致。
- `node --check` 通过：`app.js`、`discover.js`。
- 7 个页面 `.json` 经 `require()` 解析全部合法。

## 三、独立多 Agent 复核结论（项目铁律）
| 维度 | 结论 | 关键发现 |
|---|---|---|
| 代码逻辑（Agent A） | ✅ 可封板 | favorites/library `.tabbar-spacer` 为死 CSS（wxml 未渲染该元素），不影响运行 |
| 代码质量（Agent B） | ✅ 可封板 | ⚠️ app.ts/js 注释漂移；clamp 用 px 非 rpx（设计意图=绝对高度带，可接受）；z-index 全 magic number；`.qp-mask` z-index:50 靠 JS 隐藏 tabBar 兜底（脆弱但功能安全）；`project.config.json` 的 appid 切换与本次无关 |
| 产品用户流程（Agent C） | 🚫 先判不可封板 → 补 `.page` 修复后复验 ✅ | 抓出全局 `.page{min-height:100vh}` 幻影滚动回归（阻断级） |
| 复验（`page` 修复后，Agent D） | ✅ 可封板 | favorites 空态/ discover/ filter/ detail 短长内容均不再幻影滚动；CTA 完整；无 0 高度塌缩 |

## 四、遗留非阻断项（待定，不阻塞封板）
1. `detail/export/shopping` 的 `.body--detail` `padding-bottom(120rpx+safe)` 与内容内 `.cta-spacer(120rpx+safe)` 叠加 → 滚到绝对底部多约 `120rpx+safe` 留白。建议二选一保留。
2. `.body--detail` 非 flex 容器（`.page{flex:1}` 在该页惰性），与 `.body--tab` 不对称，属结构隐患。
3. block 容器（`.body--detail`）底部 padding 属可滚动溢出区，当内容高度落于窄带时仍可能下滑约 `padBottom`（量级远小于原 200rpx 回归，detail 因内容恒长极少触发）。

## 五、真机验收建议
- 用 iPhone SE(667) / 13·14·15(844+) 各过一遍：切 tab 无白闪；筛选 CTA 完整；首页/酒柜空态不可下滚入空白；Hero 高度随机型在 280~360px 间过渡；发现页点 Hero 打开 QP 时 tabBar 消失、关闭后恢复、按钮/chip 更大易点。
- 真机预览需在微信开发者工具内确认（本环境无法运行微信运行时）。
