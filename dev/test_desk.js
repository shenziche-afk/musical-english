/* 学习工具（desk.js）交互/API 回归：
 * 双剧中英文搜索、跨曲同词、跳具体行、难句收藏、生词本增删回看、持久化与备份。
 * 运行：node dev/test_desk.js
 */
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const ROOT = path.join(__dirname, "..");

const fails = [];
let passed = 0;
function check(name, cond, extra) {
  if (!cond) fails.push(name + (extra ? " :: " + extra : ""));
  else {
    passed++;
    console.log("ok  " + name);
  }
}

const store = {};
const localStorage = {
  getItem: (k) => (k in store ? store[k] : null),
  setItem: (k, v) => { store[k] = String(v); },
  removeItem: (k) => { delete store[k]; }
};

class El {
  constructor(id) {
    this.id = id || "";
    this.innerHTML = "";
    this.textContent = "";
    this.value = "";
    this.hidden = false;
    this.open = false;
    this.style = {};
    this.classList = {
      _s: new Set(),
      add(c) { this._s.add(c); },
      remove(c) { this._s.delete(c); },
      toggle(c, force) {
        if (force === undefined) this._s.has(c) ? this._s.delete(c) : this._s.add(c);
        else force ? this._s.add(c) : this._s.delete(c);
        return this._s.has(c);
      },
      contains(c) { return this._s.has(c); }
    };
    this._l = {};
    this._attrs = {};
  }
  addEventListener(t, f) { (this._l[t] = this._l[t] || []).push(f); }
  dispatch(t, e) { (this._l[t] || []).forEach((f) => f.call(this, e || {})); }
  setAttribute(k, v) { this._attrs[k] = String(v); if (k === "open") this.open = true; }
  getAttribute(k) { return this._attrs[k] === undefined ? null : this._attrs[k]; }
  hasAttribute(k) { return this._attrs[k] !== undefined; }
  removeAttribute(k) { delete this._attrs[k]; if (k === "open") this.open = false; }
  querySelector() { return null; }
  querySelectorAll() { return []; }
  closest() { return null; }
  appendChild(c) {
    if (c && c.id) el(c.id);
    return c;
  }
  removeChild() {}
  click() { this.dispatch("click", { target: this }); }
  focus() {}
  blur() {}
}

const els = new Map();
function el(id) {
  if (!els.has(id)) els.set(id, new El(id));
  return els.get(id);
}
el("finder");
el("toast");
el("deskPanel");
el("deskQuery");
el("deskSearchbar");
el("deskFavCount");
el("deskWordCount");
el("deskImportFile");
const docListeners = {};
const document = {
  documentElement: { setAttribute() {}, style: { setProperty() {} }, scrollTop: 0 },
  getElementById: (id) => (els.has(id) ? els.get(id) : null),
  querySelector: () => null,
  querySelectorAll: () => [],
  createElement: () => new El(""),
  addEventListener: (t, f) => { (docListeners[t] = docListeners[t] || []).push(f); },
  body: new El("body"),
  head: new El("head"),
  activeElement: null
};
document.body.appendChild = (c) => {
  if (c && c.id) els.set(c.id, c);
  return c;
};

const win = {
  console, JSON, Math, Date, Object, Array, String, Number, Boolean, RegExp, Set, Map, Error,
  parseInt, parseFloat, isNaN, encodeURIComponent, decodeURIComponent,
  localStorage, document,
  location: { protocol: "http:", href: "http://127.0.0.1:8765/", pathname: "/", search: "" },
  history: { replaceState() {}, pushState() {} },
  setTimeout: () => 0, clearTimeout: () => {},
  URL: { createObjectURL: () => "blob:x", revokeObjectURL() {} },
  Blob: function () {},
  FileReader: function () {}
};
win.window = win;
global.window = win;
global.document = document;
global.localStorage = localStorage;

function load(rel) {
  const p = path.join(ROOT, rel);
  vm.runInNewContext(fs.readFileSync(p, "utf8"), win, { filename: rel });
}
load("js/core.js");
load("content/shows.js");
load("js/search-data.js");
load("js/desk.js");

const ME = win.ME;
const state = ME.loadState();
let lastNav = null;
let lastToast = "";
const desk = win.makeDesk(() => state, "hamilton", {
  navigate: (show, n, lineId) => { lastNav = { show, n, lineId }; },
  toast: (msg) => { lastToast = msg; }
});

function attrTarget(attrs) {
  return {
    getAttribute: (k) => (attrs && attrs[k] !== undefined ? String(attrs[k]) : null),
    closest(s) { return s === "[data-desk-action]" ? this : null; }
  };
}
function fireDoc(type, e) {
  (docListeners[type] || []).forEach((f) => f(e));
}

/* 1. 打开与渲染 */
el("finder").click();
const dlg = els.get("deskDialog");
check("点击顶栏搜索入口打开学习工具对话框", !!dlg && dlg.hasAttribute("open") && desk.isOpen());
check("空查询显示双剧索引概览", el("deskPanel").innerHTML.includes("67 首") && el("deskPanel").innerHTML.includes("4625 行"));
check("搜索框包含中文提示与备份入口",
  dlg.innerHTML.includes("搜索中英文歌词、词汇与短语") &&
  dlg.innerHTML.includes("导出备份") && dlg.innerHTML.includes("导入备份"));

/* 2. 双剧中英文歌词 + 词汇短语搜索 + 跨曲同词 */
desk.setTab("search");
fireDoc("input", { target: { id: "deskQuery", value: "burn" } });
const burnHtml = el("deskPanel").innerHTML;
const burnRes = desk.search("burn");
check("英文 burn 同时命中词汇与双剧歌词", burnRes.totalTerms >= 1 && burnRes.totalLines > 0 &&
  burnHtml.includes("词汇与短语") && burnHtml.includes("歌词"));
check("burn 词条给出跨剧同词关联", burnHtml.includes("跨剧同词") &&
  burnHtml.includes("汉密尔顿") && burnHtml.includes("歌剧魅影"));
check("搜索结果可跳转到具体行", burnHtml.includes('data-desk-action="jump"') &&
  burnHtml.includes('data-line="l9"'));
const zhRes = desk.search("私生子");
check("中文释义可命中词汇与歌词", zhRes.terms.some((t) => t.term.toLowerCase() === "bastard") && zhRes.lines.length > 0);
const phraseRes = desk.search("turn the tide");
check("短语可搜索并关联两剧出处", phraseRes.terms.some((t) => t.term.toLowerCase() === "turn the tide") &&
  Object.keys(phraseRes.terms[0].shows).sort().join(",") === "hamilton,poto");
const lineOnly = desk.search("how does a bastard");
check("按英文歌词可跳到具体行", lineOnly.lines.some((l) => l.show === "hamilton" && l.n === 1 && l.lineId === "l1"));

/* 3. 从搜索结果加入/移出生词本，持久化 */
const wordTarget = attrTarget({ "data-desk-action": "word-toggle", "data-key": "burn", "data-term": "burn", "data-zh": "燃烧；烧毁", "data-type": "word" });
fireDoc("click", { target: wordTarget });
const saved1 = JSON.parse(store["musical-en.v1"]);
check("搜索词条可加入生词本并持久化", !!saved1.shelf.words.burn && saved1.shelf.words.burn.zh === "燃烧；烧毁");
desk.setTab("words");
const wordsHtml = el("deskPanel").innerHTML;
check("生词本可回看原句与跨曲出处", wordsHtml.includes("burn") && wordsHtml.includes("回看") &&
  wordsHtml.includes("同一词出处") && wordsHtml.includes('data-show="poto"'));
const delTarget = attrTarget({ "data-desk-action": "word-remove", "data-key": "burn", "data-term": "burn" });
fireDoc("click", { target: delTarget });
check("生词本可删除并同步持久化", Object.keys(JSON.parse(store["musical-en.v1"]).shelf.words).length === 0);

/* 4. 正文行内工具：难句收藏 + 词汇/短语加入生词本 */
const toolsHtml = desk.tools(
  { showId: "hamilton", n: 1, title: "Alexander Hamilton" },
  {
    id: "l1",
    text: "How does a bastard, orphan, son of a whore",
    zh: "一个私生子、孤儿、妓女之子",
    words: [{ w: "bastard", zh: "私生子；混蛋" }],
    phrases: [{ p: "son of a whore", zh: "妓女的儿子" }]
  }
);
check("行内工具提供难句收藏与词/短语加入生词本", toolsHtml.includes("收藏难句") &&
  toolsHtml.includes('data-desk-action="word-toggle"') && toolsHtml.includes("bastard") &&
  toolsHtml.includes("son of a whore"));
const favTarget = attrTarget({
  "data-desk-action": "fav-toggle", "data-show": "hamilton", "data-n": "1",
  "data-line": "l1", "data-title": "Alexander Hamilton",
  "data-text": "How does a bastard, orphan, son of a whore", "data-zh": "一个私生子、孤儿、妓女之子"
});
fireDoc("click", { target: favTarget });
const saved2 = JSON.parse(store["musical-en.v1"]);
check("难句收藏持久化", !!saved2.shelf.favorites["hamilton:1:l1"] &&
  saved2.shelf.favorites["hamilton:1:l1"].text.includes("How does a bastard"));
const wordChip = attrTarget({
  "data-desk-action": "word-toggle", "data-desk-chip": "1", "data-show": "hamilton",
  "data-n": "1", "data-line": "l1", "data-term": "bastard", "data-zh": "私生子；混蛋", "data-type": "word"
});
fireDoc("click", { target: wordChip });
const saved3 = JSON.parse(store["musical-en.v1"]);
check("行内词汇可加入生词本并记录原句", !!saved3.shelf.words.bastard &&
  saved3.shelf.words.bastard.lineId === "l1" && saved3.shelf.words.bastard.show === "hamilton");
const toolsHtml2 = desk.tools(
  { showId: "hamilton", n: 1, title: "Alexander Hamilton" },
  { id: "l1", text: "How does a bastard, orphan", zh: "x", words: [{ w: "bastard", zh: "私生子；混蛋" }] }
);
check("行内工具反映已收藏/已在生词本状态", toolsHtml2.includes("已收藏难句") &&
  toolsHtml2.includes('aria-pressed="true"') && toolsHtml2.includes("✓ bastard"));

/* 5. 难句收藏回看与跳具体行 */
desk.setTab("favs");
const favHtml = el("deskPanel").innerHTML;
check("难句收藏页显示原文译文与跳转入口", favHtml.includes("How does a bastard") &&
  favHtml.includes("一个私生子、孤儿、妓女之子") && favHtml.includes("跳到本行") &&
  favHtml.includes("取消收藏"));
const jumpTarget = attrTarget({ "data-desk-action": "jump", "data-show": "poto", "data-n": "9", "data-line": "l9" });
fireDoc("click", { target: jumpTarget });
check("点击跨剧结果跳转到指定剧集的具体行并关闭对话框",
  lastNav && lastNav.show === "poto" && lastNav.n === 9 && lastNav.lineId === "l9" && !desk.isOpen());

/* 6. 持久化重新读取 + 备份导出/导入 + 异常处理 */
const loaded = ME.loadState();
check("重新读取 localStorage 保留难句收藏与生词本", !!loaded.shelf.favorites["hamilton:1:l1"] &&
  !!loaded.shelf.words.bastard);
const backup = desk.buildBackup();
check("备份包含收藏与生词本", backup.shelf && backup.shelf.favorites &&
  backup.shelf.words && backup.shelf.favorites["hamilton:1:l1"]);
desk.removeWord("bastard");
fireDoc("click", { target: favTarget });
check("备份前清空收藏与生词本", Object.keys(state.shelf.words).length === 0 &&
  Object.keys(state.shelf.favorites).length === 0);
const imported = desk.importBackup(JSON.parse(desk.backupJSON ? JSON.stringify(backup) : "{}"));
check("导入备份恢复收藏与生词本", imported.favorites === 1 && imported.words === 1 &&
  !!state.shelf.favorites["hamilton:1:l1"] && !!state.shelf.words.bastard);
const importedFromFull = desk.importBackup({ v: 2, shelf: { favorites: {}, words: { testword: { key: "testword", w: "testword", zh: "测试", show: "hamilton", n: 1, lineId: "l1" } } } });
check("可导入完整进度文件中的 shelf", importedFromFull.words === 1 && !!state.shelf.words.testword);
desk.removeWord("testword");
let badBackup = false;
try { desk.importBackup({ nope: true }); } catch (e) { badBackup = true; }
check("无效备份被拒绝", badBackup);
const noShelfState = { v: 2 };
const stub = win.makeDesk(() => noShelfState, "hamilton");
stub.addWord({ w: "orphan", zh: "孤儿", show: "hamilton", n: 1, lineId: "l1" });
const badShelfState = { v: 2, shelf: [] };
const stub2 = win.makeDesk(() => badShelfState, "hamilton");
stub2.toggleFavorite({ show: "hamilton", n: 1, lineId: "l1" });
check("旧状态/异常 shelf 自动迁移兜底", !!noShelfState.shelf.words.orphan &&
  !!badShelfState.shelf.favorites["hamilton:1:l1"]);

console.log("\n通过 " + passed + " 项");
if (fails.length) {
  console.error("\n失败 " + fails.length + " 项：\n - " + fails.join("\n - "));
  process.exit(1);
}
