#!/usr/bin/env python3
"""从现有 content 生成首页摘要与按曲懒加载数据。

生成物：
  content/summary.js                首页行数/复习卡片键摘要（不加载整剧歌词、时间与 pack）
  content/<show>/lazy/<n>.js        单曲歌词 + 时间轴，按需加载

内容维护流程：修改 lyrics/times/pack 后运行本脚本（dev/build_static.py 也会自动调用）。
用法：
  python3 dev/build_lazy.py          # 生成/更新
  python3 dev/build_lazy.py --check  # 只校验是否与源内容一致，不一致退出 1
"""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CONTENT = ROOT / "content"
SUMMARY = CONTENT / "summary.js"

def read_assignment(path, marker_re):
    text = path.read_text(encoding="utf-8")
    m = re.search(marker_re, text)
    if not m:
        raise SystemExit("无法解析内容文件: " + str(path))
    body = text[m.end():].strip()
    if body.endswith(";"):
        body = body[:-1].rstrip()
    return json.loads(body)

def pack_files(show_dir):
    manifest = json.loads((show_dir / "show.json").read_text(encoding="utf-8"))
    core = {"lyrics.js", "times.js", "tracks.js"}
    out = []
    for rel in manifest.get("files", []):
        p = ROOT / rel
        if p.suffix == ".js" and p.parent == show_dir and p.name not in core:
            out.append(p)
    return out

def parse_pack(path):
    text = path.read_text(encoding="utf-8")
    m = re.search(r"window\.MUSICAL_SONGS\[[^\]]+\]\s*=\s*", text)
    if not m:
        return None
    body = text[m.end():].strip()
    if body.endswith(";"):
        body = body[:-1].rstrip()
    return json.loads(body)

def card_keys(pack):
    keys = []
    seen = set()
    for sec in pack.get("sections", []):
        for line in sec.get("lines", []):
            for w in line.get("words") or []:
                key = "w:" + str(w.get("w", "")).lower()
                if key not in seen:
                    seen.add(key)
                    keys.append(key)
            for p in line.get("phrases") or []:
                key = "p:" + str(p.get("p", "")).lower()
                if key not in seen:
                    seen.add(key)
                    keys.append(key)
            for g in line.get("grammar") or []:
                card = g.get("card")
                if not card:
                    continue
                front = (card.get("front") if isinstance(card, dict) else None) or g.get("t", "")
                key = "g:" + str(front).lower()
                if key not in seen:
                    seen.add(key)
                    keys.append(key)
    return keys

def build():
    shows = {}
    lazy_expected = {}
    show_dirs = sorted(
        d for d in CONTENT.iterdir()
        if d.is_dir() and (d / "show.json").is_file()
    )
    for show_dir in show_dirs:
        show_id = show_dir.name
        lyrics_all = read_assignment(
            show_dir / "lyrics.js", r"window\.MUSICAL_LYRICS\s*=\s*") if (show_dir / "lyrics.js").is_file() else {}
        times_all = read_assignment(
            show_dir / "times.js", r"window\.MUSICAL_TIMES\s*=\s*") if (show_dir / "times.js").is_file() else {}
        lyrics = lyrics_all.get(show_id, {})
        times = times_all.get(show_id, {})
        lines = {}
        nums = set(str(n) for n in lyrics.keys()) | set(str(n) for n in times.keys())
        for n in sorted(nums, key=lambda x: int(x) if x.isdigit() else 0):
            lines[n] = len((lyrics.get(n) or {}).get("lines") or [])
            lyr = lyrics.get(str(n))
            tim = times.get(str(n))
            js = (
                "/* 剧读 · " + show_id + " 第 " + n + " 首歌词与时间轴（自动生成，勿手改） */\n"
                "window.MUSICAL_LYRICS = window.MUSICAL_LYRICS || {};\n"
                "window.MUSICAL_LYRICS[" + json.dumps(show_id, ensure_ascii=False) + "] = window.MUSICAL_LYRICS[" + json.dumps(show_id, ensure_ascii=False) + "] || {};\n"
                "window.MUSICAL_LYRICS[" + json.dumps(show_id, ensure_ascii=False) + "][" + json.dumps(str(n)) + "] = " + json.dumps(lyr, ensure_ascii=False) + ";\n"
                "window.MUSICAL_TIMES = window.MUSICAL_TIMES || {};\n"
                "window.MUSICAL_TIMES[" + json.dumps(show_id, ensure_ascii=False) + "] = window.MUSICAL_TIMES[" + json.dumps(show_id, ensure_ascii=False) + "] || {};\n"
                "window.MUSICAL_TIMES[" + json.dumps(show_id, ensure_ascii=False) + "][" + json.dumps(str(n)) + "] = " + json.dumps(tim if tim is not None else [], ensure_ascii=False) + ";\n"
            )
            lazy_expected[show_dir / "lazy" / (n + ".js")] = js
        cards = {}
        for pf in pack_files(show_dir):
            pack = parse_pack(pf)
            if not pack:
                continue
            pid = pack.get("id") or pf.stem
            cards[pid] = card_keys(pack)
        shows[show_id] = {"lines": lines, "cards": cards}
    summary_data = {
        "version": 1,
        "generator": "dev/build_lazy.py",
        "shows": shows,
    }
    summary_js = (
        "/* 剧读 · 首页摘要（自动生成，勿手改）：每曲行数与复习卡片键，避免首页载入整剧歌词/时间/pack */\n"
        "window.MUSICAL_SUMMARY = " + json.dumps(summary_data, ensure_ascii=False, separators=(",", ":")) + ";\n"
    )
    return summary_js, lazy_expected

def main():
    check = "--check" in sys.argv
    summary_js, lazy_expected = build()
    mismatches = []
    targets = dict(lazy_expected)
    targets[SUMMARY] = summary_js
    # 清理不再存在的旧 lazy 文件
    for show_dir in sorted(d for d in CONTENT.iterdir() if d.is_dir()):
        lazy_dir = show_dir / "lazy"
        if lazy_dir.is_dir():
            for old in lazy_dir.glob("*.js"):
                if old not in targets:
                    if check:
                        mismatches.append(str(old.relative_to(ROOT)) + " (多余文件)")
                    else:
                        old.unlink()
    for path, content in sorted(targets.items()):
        current = path.read_text(encoding="utf-8") if path.is_file() else None
        if current == content:
            continue
        if check:
            mismatches.append(str(path.relative_to(ROOT)))
        else:
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_text(content, encoding="utf-8")
    if check:
        if mismatches:
            print("内容摘要/懒加载数据不一致：\n - " + "\n - ".join(mismatches))
            return 1
        print("lazy data in sync:", len(lazy_expected), "tracks")
        return 0
    print("lazy data ready:", len(lazy_expected), "tracks; summary:", SUMMARY.relative_to(ROOT))
    return 0

if __name__ == "__main__":
    sys.exit(main())
