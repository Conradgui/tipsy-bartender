#!/usr/bin/env python3
"""analyze-behavior.py — 读调酒灵感小程序导出的行为 JSON，输出 7 指标 markdown 报告。

用法：python3 scripts/analyze-behavior.py <path-to-export.json>
输出：markdown 报告打印到 stdout（可重定向存档，如 > reports/behavior-YYYYMMDD.md）。

指标（对应 plans/analytics-usage.md §2/§3）：
  M1 概览      ：事件总数 / 去重酒数 / 会话数 / 日期跨度 / 冷→热
  M2 事件分布  ：各 type 计数
  M3 Top 曝光  ：stats 按 impressionCount 降序
  M4 Top 详情  ：stats 按 detailViewCount 降序
  M5 收藏/制作 ：favorite_add/remove、make_start/complete（事件 + stats 累计）
  M6 换走率    ：swapAway / (impression + swapAway) 降序（推了不想要 = 推荐弱项）
  M7 心情矩阵  ：mood → 该心情会话内被曝光/查看最多的酒

零后端、纯本地：本脚本只读你导出的 JSON，不发任何网络请求。
"""

import sys
import json
from collections import Counter, defaultdict
from datetime import datetime, timezone


def parse_ts(ts):
    """ISO 8601 字符串 → datetime（带时区）。兼容 'Z' 与 '±HH:MM'，并兜底 epoch ms。"""
    if ts is None:
        return None
    s = str(ts).strip()
    if s.endswith("Z") or s.endswith("z"):
        s = s[:-1] + "+00:00"
    try:
        return datetime.fromisoformat(s)
    except ValueError:
        try:
            return datetime.fromtimestamp(float(s) / 1000.0, tz=timezone.utc)
        except (ValueError, TypeError, OverflowError):
            return None


def main():
    if len(sys.argv) < 2:
        sys.stderr.write("用法：python3 scripts/analyze-behavior.py <export.json>\n")
        sys.exit(2)

    path = sys.argv[1]
    try:
        with open(path, "r", encoding="utf-8") as f:
            data = json.load(f)
    except FileNotFoundError:
        sys.stderr.write(f"错误：找不到文件 {path}\n")
        sys.exit(1)
    except json.JSONDecodeError as e:
        sys.stderr.write(f"错误：JSON 解析失败：{e}\n")
        sys.exit(1)

    schema = data.get("schemaVersion", "?")
    stats = data.get("stats", {}) or {}
    events = data.get("events", []) or []

    # ── M1 概览 ──
    sessions = set()
    dates = []
    for e in events:
        sid = e.get("sessionId")
        if sid:
            sessions.add(sid)
        dt = parse_ts(e.get("timestamp"))
        if dt:
            dates.append(dt)

    made_events = [e for e in events if e.get("type") == "make_complete"]
    fav_add = [e for e in events if e.get("type") == "favorite_add"]
    fav_remove = [e for e in events if e.get("type") == "favorite_remove"]
    make_start = [e for e in events if e.get("type") == "make_start"]

    any_made = len(made_events) >= 1
    warm = any_made or len(fav_add) >= 2
    date_min = min(dates).astimezone() if dates else None
    date_max = max(dates).astimezone() if dates else None
    span_days = (date_max.date() - date_min.date()).days + 1 if date_min and date_max else 0

    L = []
    L.append("# 调酒灵感 · 行为数据报告")
    L.append("")
    L.append(f"- 导出时间：{data.get('exportedAt', '—')}")
    L.append(f"- schemaVersion：{schema}")
    L.append(f"- 事件总数：{len(events)}")
    L.append(f"- 去重酒数（stats）：{len(stats)}")
    L.append(f"- 会话数：{len(sessions)}")
    if date_min and date_max:
        L.append(f"- 日期跨度：{date_min.date()} ~ {date_max.date()}（{span_days} 天）")
    L.append(f"- 用户冷热：{'热（已调成 ≥1 或 收藏 ≥2）' if warm else '冷（尚未调成且收藏 <2）'}")
    L.append("")

    # ── M2 事件类型分布 ──
    type_counter = Counter(e.get("type") for e in events)
    L.append("## 1. 事件类型分布")
    L.append("")
    L.append("| 类型 | 次数 |")
    L.append("|---|---|")
    if type_counter:
        for t, c in type_counter.most_common():
            L.append(f"| {t} | {c} |")
    else:
        L.append("| — | 0 |")
    L.append("")

    # ── M3 Top 曝光 ──
    imp_sorted = sorted(stats.items(), key=lambda kv: kv[1].get("impressionCount", 0), reverse=True)
    L.append("## 2. Top 曝光酒（impressionCount）")
    L.append("")
    L.append("| 酒 ID | 曝光 | 详情 | 制作完成 | 换走 |")
    L.append("|---|---|---|---|---|")
    if imp_sorted:
        for did, st in imp_sorted[:10]:
            L.append(f"| {did} | {st.get('impressionCount',0)} | {st.get('detailViewCount',0)} | {st.get('makeCompleteCount',0)} | {st.get('swapAwayCount',0)} |")
    else:
        L.append("| — | 0 | 0 | 0 | 0 |")
    L.append("")

    # ── M4 Top 详情 ──
    dv_sorted = sorted(stats.items(), key=lambda kv: kv[1].get("detailViewCount", 0), reverse=True)
    L.append("## 3. Top 详情酒（detailViewCount）")
    L.append("")
    L.append("| 酒 ID | 详情 | 曝光 | 制作完成 |")
    L.append("|---|---|---|---|")
    if dv_sorted:
        for did, st in dv_sorted[:10]:
            L.append(f"| {did} | {st.get('detailViewCount',0)} | {st.get('impressionCount',0)} | {st.get('makeCompleteCount',0)} |")
    else:
        L.append("| — | 0 | 0 | 0 |")
    L.append("")

    # ── M5 收藏 / 制作 ──
    made_by_drink = Counter(e.get("drinkId") for e in made_events if e.get("drinkId"))
    stat_made_total = sum(st.get("makeCompleteCount", 0) for st in stats.values())
    L.append("## 4. 收藏 / 制作完成")
    L.append("")
    L.append(f"- favorite_add 事件：{len(fav_add)}")
    L.append(f"- favorite_remove 事件：{len(fav_remove)}")
    L.append(f"- make_start 事件：{len(make_start)}")
    L.append(f"- make_complete 事件：{len(made_events)}（stats 中累计制作完成计数之和：{stat_made_total}）")
    L.append("")
    L.append("按酒制作完成（来自事件）：")
    L.append("")
    L.append("| 酒 ID | 制作完成事件 |")
    L.append("|---|---|")
    if made_by_drink:
        for did, c in made_by_drink.most_common(10):
            L.append(f"| {did} | {c} |")
    else:
        L.append("| — | 0 |")
    L.append("")

    # ── M6 换走率 ──
    L.append("## 5. 换走率（swapAway / (impression + swapAway)）")
    L.append("")
    swap_rows = []
    for did, st in stats.items():
        sw = st.get("swapAwayCount", 0)
        imp = st.get("impressionCount", 0)
        denom = imp + sw
        if denom > 0:
            swap_rows.append((did, sw, imp, sw / denom))
    swap_rows.sort(key=lambda r: r[3], reverse=True)
    L.append("| 酒 ID | 换走 | 曝光 | 换走率 |")
    L.append("|---|---|---|---|")
    if swap_rows:
        for did, sw, imp, rate in swap_rows[:10]:
            L.append(f"| {did} | {sw} | {imp} | {rate*100:.1f}% |")
    else:
        L.append("| — | 0 | 0 | — |")
    L.append("")

    # ── M7 心情亲和矩阵 ──
    L.append("## 6. 心情亲和矩阵（mood → 该心情会话内被曝光/查看最多的酒）")
    L.append("")
    mood_session = {}
    for e in events:
        if e.get("type") == "mood_select":
            mood_session[e.get("sessionId")] = e.get("mood")
    mood_drink_imp = defaultdict(Counter)
    mood_drink_dv = defaultdict(Counter)
    for e in events:
        if e.get("type") in ("recommendation_impression", "detail_view"):
            mood = mood_session.get(e.get("sessionId"))
            did = e.get("drinkId")
            if mood and did:
                if e.get("type") == "recommendation_impression":
                    mood_drink_imp[mood][did] += 1
                else:
                    mood_drink_dv[mood][did] += 1

    all_moods = sorted(set(list(mood_drink_imp.keys()) + list(mood_drink_dv.keys())))
    if all_moods:
        for mood in all_moods:
            L.append(f"### 心情：{mood or '（空）'}")
            L.append("")
            L.append("| 酒 ID | 曝光 | 详情 |")
            L.append("|---|---|---|")
            combo = Counter()
            for d, c in mood_drink_imp[mood].items():
                combo[d] += c
            for d, c in mood_drink_dv[mood].items():
                combo[d] += c
            for did, _ in combo.most_common(3):
                L.append(f"| {did} | {mood_drink_imp[mood].get(did,0)} | {mood_drink_dv[mood].get(did,0)} |")
            L.append("")
    else:
        L.append("（无 mood_select 事件或无法关联会话，矩阵为空）")
        L.append("")

    # ── M8 冷→热提示（收尾）──
    L.append("## 7. 冷→热转化提示")
    L.append("")
    L.append(f"- 当前导出是否「热用户」：{'是' if warm else '否'}")
    L.append(f"- 制作完成事件：{len(made_events)}；收藏加入事件：{len(fav_add)}")
    L.append("- 热 = 至少调成 1 杯 或 收藏 ≥ 2。跨多次导出对比可观察冷→热转化趋势（注意 FIFO 300 截断与冷启动去重置会低估长周期）。")
    L.append("")
    L.append("> 数据解读与决策翻译见 **plans/analytics-usage.md**。Phase D 未解禁：本指标不反哺推荐排序，swap-away 降权等动作目前仅能手动落到目录编辑。")
    L.append("")

    sys.stdout.write("\n".join(L))


if __name__ == "__main__":
    main()
