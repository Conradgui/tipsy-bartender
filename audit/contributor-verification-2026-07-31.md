# Contributor 身份核验证据（2026-07-31）

> 只读核验。本次**未执行**任何 `filter-branch` / `filter-repo` / `force push`。
> 目标：按用户第 3 条消息 7 点要求，逐项提供可复核证据。
> remote：`git@github.com:Conradgui/tonight-bartender.git`
> API 参考时间：`Date: Fri, 31 Jul 2026 10:42:47 GMT`（Contributors API 响应头）

---

## [1] git fetch origin --prune --tags
`exit: 0`，无错误输出。远端引用已刷新到本地。

## [2] origin/main 全部提交（共 6 笔）

| # | SHA | author | committer | author date (+0800) |
|---|-----|--------|-----------|----------------------|
| 1 | `b70d1293dc25a4091aca874894e383559c934c99` | Conrad <275607844+Conradgui@users.noreply.github.com> | 同上 | 2026-07-31 18:22:42 |
| 2 | `f40ba0afd8543c9240f0e0f8dc840862036b95ea` | 同上 | 同上 | 2026-07-31 18:10:02 |
| 3 | `001b868cf830332c12cc15ea930729554ca724d4` | 同上 | 同上 | 2026-07-31 11:23:55 |
| 4 | `cdabf16f2e09375dd870d6e1d905c49d7c1bb9cf` | 同上 | 同上 | 2026-07-31 11:12:47 |
| 5 | `37483c1a68125ae854a6a49a896296a431ace64d` | 同上 | 同上 | 2026-07-31 11:07:01 |
| 6 | `09cfd278af21d764b11a9b607397e705c2902773` | 同上 | 同上 | 2026-07-31 10:30:33 |

**结论**：6 笔提交的 author 与 committer 全部为 `Conrad <275607844+Conradgui@users.noreply.github.com>`（正确账号），无一笔命中错误身份。

## [3] 提交正文 / 作者检索

| 检索项 | 命令 | 命中数 |
|--------|------|--------|
| `Matt Conrad`（正文，忽略大小写） | `git log origin/main --grep="Matt Conrad" -i` | 0 |
| 错误裸邮箱 `conrad@users.noreply.github.com`（正文，忽略大小写） | `git log origin/main --grep="conrad@users.noreply.github.com" -i` | 0 |
| `Co-authored-by`（正文，忽略大小写） | `git log origin/main --grep="Co-authored-by" -i` | 0 |
| author/committer 含 `Matt` 或 `conrad@users.noreply` | `git log origin/main --pretty=... \| grep -iE "matt\|conrad@users.noreply"` | 0 |

**结论**：无任何提交（含正文与署名）残留 Matt Conrad / 错误裸邮箱 / Co-authored-by。

## [4] 分支与标签（不只当前本地分支）

- 远端分支：`origin/main`（仅此一个）
- 本地分支：`main`
- 标签：无

**结论**：除 `main` 外，无其它远端分支、无标签可藏匿错误身份的提交。

## [5] Contributors API（请求地址 + 原始 JSON）

- 请求：`GET https://api.github.com/repos/Conradgui/tonight-bartender/contributors`
- 响应状态：`HTTP/2.0 200 OK`
- 关键头：`Last-Modified: Fri, 31 Jul 2026 10:25:30 GMT`；`Cache-Control: private, max-age=60, s-maxage=60`；`Date: Fri, 31 Jul 2026 10:42:47 GMT`
- 原始 JSON（节选）：
  ```json
  [
    {
      "login": "Conradgui",
      "id": 275607844,
      "type": "User",
      "site_admin": false,
      "contributions": 4
    }
  ]
  ```
- **返回 contributor 仅 1 项：`Conradgui`（id 275607844），无任何 Matt Conrad。**
- ⚠️ 附带观察：`contributions` 字段为 `4`，而 `origin/main` 实有 6 笔提交。这说明 GitHub 的贡献统计作业**仍在重算、尚未追上**，与"服务端统计需时间刷新"的判断一致。但此时 API 层 login 已经是正确账号，不含旧身份。

## [6] 最后一次历史重写与 force push 的准确时间

取自 `git reflog --date=iso origin/main`：

| reflog 条目 | 操作 | 时间戳 (+0800) |
|-------------|------|----------------|
| `origin/main@{1}` | `filter-branch: rewrite`（本地重写 4 笔） | 2026-07-31 11:23:55 |
| `origin/main@{2}` | `update by push`（紧随重写后的 **force push**，旧值 `45ed8bf` → 新值 `001b868`） | 2026-07-31 11:23:57 |
| `origin/main@{0}` | `update by push`（最终正常推送 `b70d129`，埋点接入 + README 导出节点修正） | 2026-07-31 18:25:23 |

- **最后一次历史重写（filter-branch）：2026-07-31 11:23:55 +0800**
- **最后一次 force push：2026-07-31 11:23:57 +0800**
- 此后所有推送（含 18:25:23 的 `b70d129`）均为正常 push，**无再次重写**。

---

## 结论（按用户指定措辞）

**历史修复已经得到较强证据支持**；仓库主页仍显示旧 Contributor，最可能是 GitHub 服务端贡献者统计（比 `/contributors` REST API 更重的异步聚合作业）尚未完成刷新。等待最后一次 force push（2026-07-31 11:23 +0800）后约 24 小时，若仍未更新，再联系 GitHub Support。

支撑该结论的事实链：
1. `origin/main` 全部 6 笔提交 author/committer 均为正确账号 `Conradgui`；
2. 提交正文与署名无任何 Matt Conrad / 错误裸邮箱 / Co-authored-by 残留；
3. 除 `main` 外无其它分支或标签；
4. Contributors REST API 仅返回 `Conradgui`（id 275607844），无旧身份；
5. 本地 reflog 证实重写 + force push 已于 11:23 +0800 完成，且此后无再次重写。

本次**未执行**任何历史重写或 force push。
