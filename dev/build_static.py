#!/usr/bin/env python3
"""生成 dist/：只包含运行所需的静态文件（不含 dev / server / 启动脚本）。

支持多剧目：扫描 content/<id>/show.json，按其中的 files 列表复制。
用法：python dev/build_static.py
GitHub Actions / Cloudflare Pages 也用这个脚本构建。
"""
import hashlib
import json
import re
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DIST = ROOT / "dist"

if DIST.exists():
    shutil.rmtree(DIST)
DIST.mkdir()

# 首页摘要、按曲懒加载数据与包内容保持一致（CI 构建时同样执行）
subprocess.run([sys.executable, str(ROOT / "dev" / "build_lazy.py")], cwd=str(ROOT), check=True)

PORTRAIT_DIR = ROOT / "assets" / "portraits"
PORTRAIT_REFS = set()
catalog = PORTRAIT_DIR / "catalog.js"
if catalog.is_file():
    PORTRAIT_REFS = set(re.findall(
        r"src\s*:\s*['\"]([^'\"]+)['\"]", catalog.read_text(encoding="utf-8")))


def ignore_unreferenced_portraits(src_dir, names):
    if Path(src_dir).resolve() != PORTRAIT_DIR.resolve():
        return set()
    ignored = set()
    for name in names:
        if Path(name).suffix.lower() in (".jpg", ".jpeg"):
            rel = (PORTRAIT_DIR / name).relative_to(ROOT).as_posix()
            if rel not in PORTRAIT_REFS:
                ignored.add(name)
    return ignored


for name in ("index.html", "assets", "js"):
    src = ROOT / name
    if src.is_dir():
        ignore = ignore_unreferenced_portraits if name == "assets" else None
        shutil.copytree(src, DIST / name, ignore=ignore)
    else:
        shutil.copy2(src, DIST / name)

# 原生 Service Worker：与页面同目录，作用域自动跟随子路径；构建时写入产物哈希版本
sw_src = ROOT / "sw.js"
if not sw_src.is_file():
    raise SystemExit("MISSING: sw.js")
shutil.copy2(sw_src, DIST / "sw.js")

content = DIST / "content"
content.mkdir()
shutil.copy2(ROOT / "content" / "shows.js", content / "shows.js")
if (ROOT / "content" / "summary.js").is_file():
    shutil.copy2(ROOT / "content" / "summary.js", content / "summary.js")

for lesson in ("hamilton-guide.js", "poto-guide.js", "burn-readings.js"):
    shutil.copy2(ROOT / "content" / lesson, content / lesson)
shows = []
for folder in sorted((ROOT / "content").iterdir()):
    manifest = folder / "show.json"
    if not folder.is_dir() or not manifest.is_file():
        continue
    data = json.loads(manifest.read_text(encoding="utf-8"))
    shows.append((folder.name, data))
    for rel in data.get("files", []):
        src = ROOT / rel
        dest = DIST / rel
        if not src.is_file():
            print("MISSING:", rel)
            continue
        dest.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(src, dest)
    lazy = ROOT / "content" / folder.name / "lazy"
    if lazy.is_dir():
        shutil.copytree(lazy, DIST / "content" / folder.name / "lazy")
    audio = ROOT / "audio" / folder.name
    if audio.is_dir():
        shutil.copytree(audio, DIST / "audio" / folder.name)

# 声明文件与 Cloudflare Pages 响应头（GitHub Pages 会忽略 _headers，不影响）
for name in ("NOTICE.md", "_headers"):
    src = ROOT / name
    if src.is_file():
        shutil.copy2(src, DIST / name)

# GitHub Pages 不跑 Jekyll；robots 只是减少被搜索引擎收录，不是访问控制
(DIST / ".nojekyll").write_text("", encoding="utf-8")
(DIST / "robots.txt").write_text("User-agent: *\nDisallow: /\n", encoding="utf-8")

# 构建版本 = 产物（不含音频与已替换的 sw.js）加 sw.js 源码的内容哈希。
# 任何页面/样式/脚本/内容变化都会让 sw.js 字节变化，从而触发 SW 更新并换新壳缓存。
h = hashlib.sha256()
h.update(b"sw.js\0")
h.update(sw_src.read_bytes())
h.update(b"\0")
for path in sorted(DIST.rglob("*")):
    if not path.is_file():
        continue
    rel = path.relative_to(DIST).as_posix()
    if rel == "sw.js" or rel.startswith("audio/"):
        continue
    h.update(rel.encode("utf-8"))
    h.update(b"\0")
    h.update(path.read_bytes())
    h.update(b"\0")
build_version = "b-" + h.hexdigest()[:12]
sw_dist = DIST / "sw.js"
sw_text = sw_dist.read_text(encoding="utf-8")
sw_new, count = re.subn(
    r'const BUILD_VERSION = "[^"]*";',
    'const BUILD_VERSION = "' + build_version + '";',
    sw_text,
    count=1,
)
if count != 1:
    raise SystemExit("sw.js missing BUILD_VERSION marker")
sw_dist.write_text(sw_new, encoding="utf-8")

# 校验预缓存壳文件在产物中存在（不含地图/歌词/时间/pack）
for rel in (
    "index.html", "assets/app.css", "assets/hamilton.svg", "assets/poto.svg",
    "js/core.js", "js/app.js", "content/shows.js", "content/summary.js",
    "content/hamilton/tracks.js", "content/poto/tracks.js",
):
    if not (DIST / rel).is_file():
        raise SystemExit("SW shell missing in dist: " + rel)

files = [p for p in DIST.rglob("*") if p.is_file()]
size = sum(p.stat().st_size for p in files)
print("shows:", len(shows), [s[0] for s in shows])
print("sw version:", build_version)
print("dist ready: %d files, %.1f MB" % (len(files), size / 1024 / 1024))
print("index:", DIST / "index.html")
