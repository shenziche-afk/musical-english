# AGENTS.md — 剧读（Musical English）

给 Codex / 其他 coding agent 的工程约定。先读这一页，再动代码。

## 项目是什么

一个**纯静态**的英语音乐剧精读网站：每首歌逐行英文 + 中文 + 词/短语/语法讲解，配逐句音频、背景阅读、间隔复习。没有后端、没有数据库、没有构建步骤，进度存浏览器 localStorage。

- 线上：https://shenziche-afk.github.io/musical-english/
- 两个剧目：`hamilton`（46 首）、`poto`（21 首）
- 全部内容已完成：每首歌都有精读 pack

## 技术栈

| 层 | 实现 |
|---|---|
| 页面 | `index.html` 单页 + `js/core.js`（状态/工具）+ `js/app.js`（视图与交互） |
| 样式 | `assets/app.css`，每剧主题靠 CSS 变量（`--gold` / `--bg` / `--text-*`） |
| 内容 | `content/<show>/{show,tracks,lyrics,times}.js` + 每首 `content/<show>/<packId>.js` |
| 音频 | `audio/<show>/NN-slug.m4a` |
| 工具链 | `dev/*.py`（Python 3.9+，只用标准库）与 `dev/*.js`（Node 跑校验/冒烟） |
| 部署 | GitHub Actions `pages.yml`，**只有 workflow_dispatch**，不会自动触发 |

## 常用命令

```bash
# 本地起服务（默认 0.0.0.0:8765，手机同 Wi-Fi 可访问）
python3 server.py                 # 或 python3 server.py --local 只监听本机

# 内容校验（改完任何 content/*.js 都要跑）
node dev/validate_packs.js

# 回归冒烟（101 条断言，含状态、快照、干扰项、洗牌、剧目清单）
node dev/smoke.js

# 改完 pack 后把 content 字段写回 tracks.js
node dev/integrate_packs.js hamilton   # 或 poto

# 重新生成剧目清单 / 静态产物
python3 dev/build_shows.py
python3 dev/build_static.py            # 产物在 dist/（已 gitignore）

# 发布
git push origin main
gh workflow run pages.yml              # 必须手动触发
gh run list --workflow=pages.yml --limit 1
```

推 GitHub 偶发 `SSL connection timeout` / `Failed to connect ... port 443`，重试即可；必要时 `GIT_HTTP_VERSION=HTTP/1.1 git push`。

## 目录

```
index.html            # 顶栏、四个 view 容器、dock、support/legal 区块
js/core.js            # ME 命名空间：state、localStorage、快照、格式化、主题
js/app.js             # 全部渲染与交互（约 3.2k 行，按 view 分块）
assets/app.css        # 约 3.8k 行；每剧主题变量在 :root / body[data-show]
content/<show>/       # show.json、tracks.js、lyrics.js、times.js、<packId>.js
audio/<show>/         # m4a，命名 NN-slug.m4a，与 tracks.js 的 audioSrc 对应
dev/                  # Python 生产工具 + JS 校验/冒烟
docs/                 # 截图
NOTICE.md HANDOFF.md README.md SHOWS.md STUDIO.md WINDOWS.md DEPLOY.md MAC_SETUP.md
```

## 数据形状（改动前必看）

**track**（`content/<show>/tracks.js`）

```js
{ n: 1, title: "Alexander Hamilton", audioSrc: "audio/hamilton/01-....m4a",
  dur: 237, act: 1, content: "alexander-hamilton" }   // content 由 integrate_packs 写入
```

**pack**（`content/<show>/<packId>.js`，文件名必须等于 packId，否则懒加载 404）

```js
window.MUSICAL_SONGS["alexander-hamilton"] = {
  showId: "hamilton", n: 1, title: "...", audioSrc: "...",
  tagline: "开场曲 · 一个孤儿如何成为国父",
  intro: "两段中文导语，讲清这首在剧里的位置",
  sections: [{ id: "s1", nameEn: "The Question", nameZh: "提问", lede: "中文导语",
    lines: [{ id: "l1", text: "英文原句", zh: "中文", t: 12.5, end: 18.2,
              note: "这一行的讲解（必填）",
              words: [{ w: "bastard", zh: "私生子；混蛋" }],
              phrases: [{ p: "son of a whore", zh: "妓女的儿子" }],
              grammar: [{ q: "How does ...", a: "疑问句 ..." }] }] }],
  backgrounds: [{ kind: "历史故事", title: "他到底是谁", titleEn: "Who He Was",
                  zh: "中文小标题", body: "≥80 词的英文段落",
                  sources: ["https://..."],
                  quizzes: [{ q: "...", options: ["A","B","C","D"], answer: 0, why: "..." }] }],
  review: [ ... ]   // 若存在，卡片来自这里；否则从 words/phrases/grammar 抽
};
```

**校验规则**（`dev/validate_packs.js` 会全部检查）：行数等于 lyrics.js、行 id 是 `l1..lN`、`text` 与 lyrics 归一化相等、每行 `note` 必填、`showId` 对、`title`/`audioSrc` 与 tracks.js 一致、每篇 background ≥80 词且恰好 2 道 quiz、每题 4 个选项、sources 是合法 http(s)。

## 状态与本地存储

- 键：`musical-en.v1`（`js/core.js` 的 `defaultState()`）
- 结构：`{ v, srs, lines, settings, lyrics, bg, daily, recent }`
  - `lines["<packId>:l3"] = { mastered: true, ts }`（行级「已学」）
  - `srs["p:throw away my shot"] = { ease, interval, reps, lapses, due, last }`
  - `settings = { newPerDay, showZh, rate, shadowGap }`
  - `recent[packId] = timestamp`（打开过即算「学习中」）
- 快照：`musical-en.snap.<YYYY-MM-DD>` + `musical-en.snap.index`，保留 7 天
- 换设备靠「导出进度 JSON / 导入进度 JSON」（设置页）

## 术语（别混用）

| 场景 | 词 | 判定 |
|---|---|---|
| 单行勾选 | **已学** | `state.lines[key].mastered` |
| 整首 | **已学完** | 该曲 pct ≥ 100 |
| 复习卡片 | **已熟练** | SRS interval ≥ 21 天 |

`trackState(t)` 返回 `"new" | "learning" | "done"`：pct≥100 → done；pct>0 或 `state.recent` 有记录 → learning；否则 new。

## 视图与路由

四个 view：`home`（首页）、`library`（曲库）、`study`（精读/背景/短语/复习同一容器内切子页）、`settings`。

URL 参数（`writeRoute()` 同步）：`?show=<id>&n=<trackNo>&view=<view>&line=<lineId>`，另有 `v=<n>` 只用于破缓存。

启动顺序：`loadState()` → 主题 → `switchShow` → `switchView(view || "home")` → 若带 `n`/`line` 再 `switchStudy`。

## 音频（iOS 有坑）

- 元素常驻 DOM 且不可 `display:none`（会播不动），用离屏定位
- 不要 `load()` 后立刻 `play()`；走 `safePlay()`，失败时挂 `canplay` 重试，并 `watchStall()` 兜底
- `preload` 在 iOS 上基本被忽略，首播慢属正常
- Hamilton 已转单声道 AAC 96k；Poto 是 64k 原样，别再加转码损失

## 主题

每剧一套变量：`hamilton` 暖棕金（`--bg:#0e0c0a`、`--gold:#d8b25a`），`poto` 黑蓝（`--bg:#07090e`、`--gold:#78a9e0`）。新增颜色一律用变量，不要写死 hex；新增组件记得在移动端断点（`max-width: 560px`）里检查。

## 改代码时的硬约束

1. **不要引入构建步骤或依赖**。原生 JS + 原生 CSS，双击 `index.html` 也要能跑（除音频需 http）。
2. **content 里的 `text` 必须与 lyrics.js 完全一致**（只忽略空白），否则校验失败。
3. **pack 文件名 = packId**。
4. 改状态结构要写迁移（`loadState` 里对旧数据兜底），并且不要改 `v` 之外的键名。
5. 每个 view 渲染函数保持幂等：`switchView` 可能重复调用。
6. 文案用书面中文，不要口语化按钮（用户明确要求过）。
7. 提交信息用中文一句话；不要把 `dist/`、`audio/` 大文件反复提交。

## 测试

`node dev/smoke.js` 必须全绿再提交。它覆盖：状态读写、快照、SRS 干扰项、洗牌稳定性、剧目清单、pack 形状。改了 `js/app.js` 的渲染函数，记得同步断言里的选择器。

## 已知待办 / 可做

- 把 `dev/validate_packs.js`、`dev/smoke.js` 核心断言翻成 Python（维护者只写 Python）
- 可选：播放器音质档位、PWA 离线、多用户进度后端
