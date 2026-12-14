# 剧读 · Musical English

**用音乐剧练英语，从听懂一句到读懂一场戏。**

[打开剧读](https://shenziche-afk.github.io/musical-english/) · [汉密尔顿](https://shenziche-afk.github.io/musical-english/?show=hamilton) · [歌剧魅影](https://shenziche-afk.github.io/musical-english/?show=poto) · [本地运行](#本地运行)

**67 首歌** · **4,625 行讲解** · **204 篇英文故事** · **408 道阅读题**

听不清的唱段可以降速、逐句循环。点开歌词读中文讲解，再到「背景」里追一追人物的故事。下次打开时，「复习」会按学习进度安排练习。

[![汉密尔顿 · Burn 精读页，逐句播放与循环](docs/burn-study.png)](https://shenziche-afk.github.io/musical-english/?show=hamilton&n=38&view=study)

## 从一首歌开始

- [**Burn**](https://shenziche-afk.github.io/musical-english/?show=hamilton&n=38&view=story)　伊莱莎烧掉了谁写的信？对照两份史料，看看档案留下了什么，舞台又改写了什么。
- [**Angel of Music**](https://shenziche-afk.github.io/musical-english/?show=poto&n=4&view=story)　为什么克里斯汀会相信一位看不见的老师？读读勒鲁原著里父亲许诺后的那一声咳嗽。

打开任一篇故事，开启「分句助读」，先读英文，遇到生词再看词表。这两篇都附有可展开的中文导读。读完做两道题，再切回「精读」听一遍。

| 想练什么 | 可以这样用 |
| --- | --- |
| 听力与跟唱 | 在「精读」点 ▶ 单听一句，点「环」反复听，跟着高亮歌词唱 |
| 词汇与语法 | 对照逐行译文和讲解，在「短语」里搜索用法 |
| 英文阅读 | 在「背景」按难度和篇幅选文章，点下划线查词，答题后看解析 |
| 长期记忆 | 在「复习」完成当天到期的卡片，用选择题和默写巩固表达 |

手机和电脑浏览器都能用，音频按需加载。学习进度只保存在当前浏览器，换设备前可在设置里导出 JSON，再到新设备导入。仅供个人学习。

[![歌剧魅影 · Angel of Music 背景页，英文故事与分句助读入口](docs/angel-of-music-story.png)](https://shenziche-afk.github.io/musical-english/?show=poto&n=4&view=story)

## 收录内容

| 剧目 | 曲目 | 逐行讲解 | 英文背景故事 | 含中文导读 | 阅读题 |
| --- | ---: | ---: | ---: | ---: | ---: |
| 汉密尔顿 · Hamilton | 46 | 3,416 | 154 | 37 | 308 |
| 歌剧魅影 · The Phantom of the Opera（原伦敦卡司） | 21 | 1,209 | 50 | 7 | 100 |
| **合计** | **67** | **4,625** | **204** | **44** | **408** |

背景故事附参考链接。页面依据英文句长和长词比例估算阅读难度，分为「轻松」「进阶」「挑战」三档，仅供选读参考。

## 使用提示

- **换设备或清理浏览器前**，先从设置导出学习进度 JSON。进度保存在本机浏览器，换设备后需手动导入。
- **逐句播放**依赖歌词时间码。多人合唱、抢拍和短促感叹处的切分仍可能有偏差。
- **点词查义**覆盖文章中标有下划线的词。44 篇故事附中文导读，开启「分句助读」后可展开。

## 本地运行

安装 Python 3 后，在仓库根目录运行以下命令。

```bash
python3 server.py --local
```

在浏览器打开 [本机站点](http://127.0.0.1:8765/)。请通过本地服务播放音频，直接打开 `index.html` 可能无法播放。完整体验需要 `audio/` 目录中的音频文件。

也可以在 Windows 双击 `start.bat`，或在 macOS 双击 `start.command`。用手机预览时，让手机与电脑接入同一 Wi-Fi，再打开终端显示的局域网地址。

## 内容维护与发布

站点使用原生 HTML、CSS 和 JavaScript。每部剧的曲目、歌词、时间码和精读内容位于 `content/<剧目 ID>/`，音频位于 `audio/<剧目 ID>/`。

| 任务 | 入口 |
| --- | --- |
| 编辑断句、译文和阅读题 | [本地工作台](STUDIO.md) · `python3 dev/studio.py` |
| 新增剧目与主题 | [剧目配置说明](SHOWS.md) |
| 校验内容和交互 | `node dev/validate_packs.js` 和 `node dev/smoke.js` |
| 构建静态站点 | `python3 dev/build_static.py`，输出到 `dist/` |
| 发布到 GitHub Pages | 推送到 `main` 后，在 [Deploy to GitHub Pages](https://github.com/shenziche-afk/musical-english/actions/workflows/pages.yml) 手动选择 **Run workflow** |

<details>
<summary>背景故事与阅读题写作约定</summary>

每篇按记叙文组织，尽量讲清一个历史事件：

- **场景**：时间、地点、谁在场
- **冲突**：他想要什么，什么挡着他
- **转折**：那件事改变了什么
- **结局**：留下什么，和这首歌有什么关系

`kind: "story"` 是历史故事，`kind: "craft"` 是创作手记（讲写法，不是事件）。

英文正文写入 `bodyEn`，可选的中文导读写入 `body`，开启分句助读后可展开。`glossary` 里的词会在正文中自动加下划线，悬停/点击显示中文；要扩大可查词范围，往 `glossary` 里加 `{ w, zh }` 即可。

区分史料、原著情节和舞台改编。资料有分歧时，交代各自的说法，避免把推测写成唯一正确答案。改写题意或更换答案后，更新该篇的 `quizVersion`，让新题与旧作答记录分开保存。

</details>

## 版权与使用

本项目**仅用于个人英语学习，请勿商用、请勿再分发**。歌词、录音、剧照等版权归 Lin-Manuel Miranda、Atlantic Records 及相关权利人所有；本项目不主张相关权利，也未获得授权。

如有侵权，请联系 **shenziche@gmail.com**，核实后 48 小时内下架。完整声明见 [NOTICE.md](NOTICE.md)。

## 投喂

如果这个项目对你有帮助，欢迎投喂 🥺 我会继续努力更新。完全自愿，不影响任何功能。

<img src="assets/support-qr.png" alt="微信赞赏码" width="220">

微信扫码 · 感谢投喂
