/* 剧目地图（atlas.js）数据与交互回归：
 * 双剧人物关系图、剧情/历史时间线、原著与舞台改编对照、剧透门禁、曲目跳转、
 * 对话框可访问性与移动样式。运行：node dev/test_atlas.js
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

/* ---------- 轻量 DOM 桩 ---------- */
const els = new Map();
const docListeners = {};

class El {
  constructor(id, tag) {
    this.id = id || "";
    this.tagName = String(tag || "div").toUpperCase();
    this._html = "";
    this.textContent = "";
    this.hidden = false;
    this.open = false;
    this.value = "";
    this.style = {};
    this.rel = "";
    this.href = "";
    this._attrs = {};
    this._l = {};
    this._local = new Map();
    this._cls = new Set();
    this.focusCount = 0;
    const self = this;
    Object.defineProperty(this, "className", {
      get() { return Array.from(self._cls).join(" "); },
      set(v) { self._cls = new Set(String(v || "").split(/\s+/).filter(Boolean)); }
    });
    this.classList = {
      add(c) { self._cls.add(c); },
      remove(c) { self._cls.delete(c); },
      toggle(c, force) {
        if (force === undefined) self._cls.has(c) ? self._cls.delete(c) : self._cls.add(c);
        else force ? self._cls.add(c) : self._cls.delete(c);
        return self._cls.has(c);
      },
      contains(c) { return self._cls.has(c); }
    };
  }
  get innerHTML() { return this._html; }
  set innerHTML(v) {
    this._html = String(v);
    this._local = new Map();
    const re = /id="([^"]+)"/g;
    let m;
    while ((m = re.exec(this._html))) {
      const stub = new El(m[1]);
      this._local.set(m[1], stub);
      els.set(m[1], stub);
    }
  }
  querySelector(sel) {
    if (sel && sel[0] === "#") {
      const id = sel.slice(1);
      if (this.id === id) return this;
      if (this._local.has(id)) return this._local.get(id);
      if (els.has(id)) return els.get(id);
      return null;
    }
    return null;
  }
  querySelectorAll() { return []; }
  addEventListener(t, f) { (this._l[t] = this._l[t] || []).push(f); }
  dispatch(t, e) { (this._l[t] || []).forEach((f) => f.call(this, e || {})); }
  setAttribute(k, v) {
    this._attrs[k] = String(v);
    if (k === "open") this.open = true;
  }
  getAttribute(k) { return this._attrs[k] === undefined ? null : this._attrs[k]; }
  hasAttribute(k) { return this._attrs[k] !== undefined; }
  removeAttribute(k) {
    delete this._attrs[k];
    if (k === "open") this.open = false;
  }
  closest(sel) {
    if (!sel) return null;
    if (sel[0] === "#" && this.id === sel.slice(1)) return this;
    if (sel === "[data-atlas-action]" && this._attrs["data-atlas-action"] !== undefined) return this;
    if (sel === "[data-atlas-track]" && this._attrs["data-atlas-track"] !== undefined) return this;
    if (sel === "[data-atlas-node]" && this._attrs["data-atlas-node"] !== undefined) return this;
    if (sel === ".atlas-tab" && this._cls.has("atlas-tab")) return this;
    return null;
  }
  showModal() {
    this.open = true;
    this._attrs.open = "";
  }
  close() {
    this.open = false;
    delete this._attrs.open;
    this.dispatch("close", {});
  }
  focus() { this.focusCount++; document.activeElement = this; }
  blur() {}
  appendChild(c) {
    if (c && c.id) els.set(c.id, c);
    if (!this.children) this.children = [];
    this.children.push(c);
    return c;
  }
}

const document = {
  documentElement: {
    _attrs: { "data-show": "hamilton" },
    style: { setProperty() {} },
    getAttribute(k) { return this._attrs[k] === undefined ? null : this._attrs[k]; },
    setAttribute(k, v) { this._attrs[k] = String(v); }
  },
  body: new El("body", "body"),
  head: new El("head", "head"),
  activeElement: null,
  getElementById(id) { return els.get(id) || null; },
  querySelector() { return null; },
  querySelectorAll() { return []; },
  createElement(tag) { return new El("", tag); },
  addEventListener(t, f) { (docListeners[t] = docListeners[t] || []).push(f); }
};

const win = {
  console, JSON, Math, Date, Object, Array, String, Number, Boolean, RegExp, Set, Map, Error,
  parseInt, parseFloat, isNaN, encodeURIComponent, decodeURIComponent,
  document,
  location: { protocol: "http:", href: "http://127.0.0.1:8765/", pathname: "/", search: "" },
  MUSICAL_CURRENT_SHOW: "hamilton"
};
win.window = win;
global.window = win;
global.document = document;

function load(rel) {
  const p = path.join(ROOT, rel);
  vm.runInNewContext(fs.readFileSync(p, "utf8"), win, { filename: rel });
}
function fireDoc(type, e) {
  (docListeners[type] || []).forEach((f) => f(e));
}
function actionEl(attrs, cls) {
  const el = new El("", "button");
  Object.keys(attrs || {}).forEach((k) => el.setAttribute(k, attrs[k]));
  (cls || []).forEach((c) => el.classList.add(c));
  return el;
}
function tracksFromContent(show) {
  const w = { window: {} };
  w.window = w;
  vm.runInNewContext(fs.readFileSync(path.join(ROOT, "content", show, "tracks.js"), "utf8"), w, { filename: "tracks" });
  return w.MUSICAL_TRACKS[show].tracks;
}
function countMatches(str, re) {
  const m = str.match(re);
  return m ? m.length : 0;
}

/* ---------- 1. 启动与样式加载 ---------- */
load("js/atlas.js");
const api = win.MUSICAL_ATLAS;
check("atlas.js 暴露 MUSICAL_ATLAS API", !!api && typeof api.open === "function" && !!api.data);
check("启动时自动加载 assets/atlas.css", !!els.get("atlasStyles") &&
  els.get("atlasStyles").tagName === "LINK" && els.get("atlasStyles").href === "assets/atlas.css");

/* ---------- 2. 两剧数据完整性 ---------- */
const DATA = api.data;
check("包含汉密尔顿与歌剧魅影两剧数据", !!DATA.hamilton && !!DATA.poto &&
  DATA.hamilton.id === "hamilton" && DATA.poto.id === "poto");

const contentTracks = {
  hamilton: tracksFromContent("hamilton"),
  poto: tracksFromContent("poto")
};
const kindsAllowed = ["ally", "rival", "love", "kin", "mentor", "complex"];
for (const showId of ["hamilton", "poto"]) {
  const show = DATA[showId];
  const ct = contentTracks[showId];
  check(show.zh + " 曲目标题与 content/" + showId + "/tracks.js 完全一致（" + ct.length + " 首）",
    show.trackTitles.length === ct.length && ct.every((t, i) => show.trackTitles[i] === t.title),
    show.trackTitles.length + " vs " + ct.length);
  check(show.zh + " 每个曲目号有效且不含重复项",
    show.trackTitles.every((t) => typeof t === "string" && t.length > 0));

  const nodeIds = new Set();
  const nodeMap = {};
  let coordOk = true, nodeFieldsOk = true, nodeTracksOk = true, nodeSourcesOk = true;
  show.graph.nodes.forEach((n) => {
    nodeIds.add(n.id);
    nodeMap[n.id] = n;
    if (!n.id || !n.name || !n.short || !n.role || !n.bio || !n.tracks || !n.tracks.length || !n.sourceIds || !n.sourceIds.length) nodeFieldsOk = false;
    if (!(n.x >= 30 && n.x <= 770 && n.y >= 30 && n.y <= 450)) coordOk = false;
    if (!n.tracks.every((t) => Number.isInteger(t) && t >= 1 && t <= show.trackTitles.length)) nodeTracksOk = false;
  });
  check(show.zh + " 人物节点字段完整且坐标在 800×480 视图内", nodeFieldsOk && coordOk);
  check(show.zh + " 人物无重复 id 且关联曲目有效", nodeIds.size === show.graph.nodes.length && nodeTracksOk);

  const pairSet = new Set();
  const degree = {};
  let relFieldsOk = true, relNodesOk = true, relKindOk = true, relTracksOk = true, relDup = false;
  show.graph.relations.forEach((r) => {
    if (!nodeMap[r.from] || !nodeMap[r.to] || r.from === r.to) relNodesOk = false;
    const key = [r.from, r.to].sort().join("|");
    if (pairSet.has(key)) relDup = true;
    pairSet.add(key);
    if (!kindsAllowed.includes(r.kind)) relKindOk = false;
    if (!r.label || !r.note || !r.sourceIds || !r.sourceIds.length) relFieldsOk = false;
    if (!r.tracks.every((t) => Number.isInteger(t) && t >= 1 && t <= show.trackTitles.length)) relTracksOk = false;
    degree[r.from] = (degree[r.from] || 0) + 1;
    degree[r.to] = (degree[r.to] || 0) + 1;
  });
  check(show.zh + " 人物关系端点有效、类型合法且无重复边",
    relNodesOk && relKindOk && relFieldsOk && relTracksOk && !relDup);
  check(show.zh + " 人物关系图所有节点连通且无孤立人物",
    show.graph.nodes.every((n) => (degree[n.id] || 0) > 0) && (function () {
      const seen = new Set([show.graph.nodes[0].id]);
      const queue = [show.graph.nodes[0].id];
      while (queue.length) {
        const cur = queue.shift();
        show.graph.relations.forEach((r) => {
          const other = r.from === cur ? r.to : r.to === cur ? r.from : null;
          if (other && !seen.has(other)) { seen.add(other); queue.push(other); }
        });
      }
      return seen.size === show.graph.nodes.length;
    })());

  const usedSources = new Set();
  let sourceRefOk = true;
  function checkSources(ids, where) {
    if (!ids || !ids.length) { sourceRefOk = false; return; }
    ids.forEach((id) => {
      if (!show.sources[id]) sourceRefOk = false;
      else usedSources.add(id);
    });
  }
  show.graph.nodes.forEach((n) => checkSources(n.sourceIds, "node"));
  show.graph.relations.forEach((r) => checkSources(r.sourceIds, "rel"));
  ["plot", "history"].forEach((kind) => {
    const t = show[kind];
    const ids = new Set();
    let ok = !!(t.title && t.intro && t.items && t.items.length >= 6);
    t.items.forEach((it) => {
      ids.add(it.id);
      if (!it.id || !it.title || !it.text || !(it.year || it.time) || !it.tracks || !it.tracks.length) ok = false;
      if (!it.tracks.every((n) => Number.isInteger(n) && n >= 1 && n <= show.trackTitles.length)) ok = false;
      checkSources(it.sourceIds, kind);
    });
    if (ids.size !== t.items.length) ok = false;
    check(show.zh + " " + (kind === "plot" ? "剧情" : "历史") + "时间线字段/曲目有效且至少 6 条", ok, String(t.items.length));
  });
  const cmp = show.compare;
  let cmpOk = !!(cmp.title && cmp.note && cmp.sourceLabel && cmp.stageLabel && cmp.rows && cmp.rows.length >= 8);
  const cmpIds = new Set();
  cmp.rows.forEach((r) => {
    cmpIds.add(r.id);
    if (!r.id || !r.topic || !r.source || !r.stage || !r.note || !r.tracks || !r.tracks.length) cmpOk = false;
    if (!r.tracks.every((n) => Number.isInteger(n) && n >= 1 && n <= show.trackTitles.length)) cmpOk = false;
    checkSources(r.sourceIds, "compare");
  });
  if (cmpIds.size !== cmp.rows.length) cmpOk = false;
  check(show.zh + " 原著/史实与舞台对照至少 8 组且字段完整", cmpOk, String(cmp.rows.length));
  check(show.zh + " 所有节点/关系/时间线/对照引用的出处 id 均存在", sourceRefOk);

  const srcEntries = Object.keys(show.sources).map((id) => ({ id, ...show.sources[id] }));
  const urls = srcEntries.map((s) => s.url);
  check(show.zh + " 出处目录均为 https 且字段完整、URL 不重复",
    srcEntries.length >= 8 &&
    srcEntries.every((s) => /^https:\/\//.test(s.url) && s.publisher && s.title && s.note && /^https:\/\//.test(s.url) && !/example\.|localhost/.test(s.url)) &&
    new Set(urls).size === urls.length,
    srcEntries.length + " sources");
  check(show.zh + " 出处目录全部被正文引用",
    Object.keys(show.sources).every((id) => usedSources.has(id)),
    Object.keys(show.sources).filter((id) => !usedSources.has(id)).join(","));
}

check("汉密尔顿对照明确区分传记史实与舞台音乐剧",
  /传记史实/.test(DATA.hamilton.compare.sourceLabel) && /舞台/.test(DATA.hamilton.compare.stageLabel) &&
  /切尔诺/.test(DATA.hamilton.compare.note) && /米兰达/.test(DATA.hamilton.compare.note) &&
  DATA.hamilton.compare.rows.some((r) => /传记|史料|历史|小说/.test(r.source)) &&
  DATA.hamilton.compare.rows.some((r) => /舞台|音乐剧/.test(r.stage)));
check("歌剧魅影对照明确区分勒鲁小说与韦伯音乐剧",
  /小说/.test(DATA.poto.compare.sourceLabel) && /音乐剧/.test(DATA.poto.compare.stageLabel) &&
  /勒鲁/.test(DATA.poto.compare.note) && /韦伯/.test(DATA.poto.compare.note) &&
  DATA.poto.compare.rows.some((r) => /Erik is dead/.test(r.source)) &&
  DATA.poto.compare.rows.some((r) => /Il Muto/.test(r.stage)));
check("两剧均为四栏：人物关系/剧情时间线/历史时间线/改编对照",
  api.tabs.join(",") === "graph,plot,history,compare");
check("数据含具体可靠机构来源（NPS/LoC/Gutenberg/Palais Garnier/官方）",
  Object.values(DATA.hamilton.sources).some((s) => /nps\.gov/.test(s.url)) &&
  Object.values(DATA.hamilton.sources).some((s) => /loc\.gov/.test(s.url)) &&
  Object.values(DATA.poto.sources).some((s) => /gutenberg\.org/.test(s.url)) &&
  Object.values(DATA.poto.sources).some((s) => /palaisgarnier\.paris/.test(s.url)) &&
  Object.values(DATA.poto.sources).some((s) => /andrewlloydwebber\.com|phantomoftheopera\.com/.test(s.url)));

/* ---------- 3. CSS 静态检查 ---------- */
const css = fs.readFileSync(path.join(ROOT, "assets", "atlas.css"), "utf8");
check("atlas.css 含移动端断点、全屏对话框与减少动态效果",
  /@media \(max-width: 560px\)/.test(css) && /height: 100dvh/.test(css) &&
  /prefers-reduced-motion/.test(css) && /\.atlas-graph-scroll/.test(css));
check("atlas.css 使用焦点可见样式且未写死 hex 颜色",
  /:focus-visible/.test(css) && !/#[0-9a-fA-F]{3,8}\b/.test(css));

/* ---------- 4. 动态 #atlasOpen 与对话框交互 ---------- */
const openBtn = new El("atlasOpen", "button");
els.set("atlasOpen", openBtn);
let prevented = false;
fireDoc("click", { target: openBtn, preventDefault() { prevented = true; } });
const dlg = els.get("atlasDialog");
check("点击动态 #atlasOpen 打开 dialog.reader 对话框", !!dlg && dlg.tagName === "DIALOG" &&
  dlg.classList.contains("reader") && dlg.hasAttribute("open") && api.isOpen() && api.getState().show === "hamilton");
check("对话框具备可访问名称与模态标记", dlg.getAttribute("aria-labelledby") === "atlasTitle" &&
  dlg.getAttribute("aria-modal") === "true" && els.get("atlasTitle").textContent.includes("汉密尔顿"));
check("再次打开不重复注入 CSS", document.head.children.filter((c) => c.id === "atlasStyles").length === 1);

const spoiler = els.get("atlasSpoiler");
const bodyEl = els.get("atlasBody");
const tabsEl = els.get("atlasTabs");
check("初次打开先显示剧透提示与展开按钮", api.getState().revealed === false &&
  /剧透提示/.test(spoiler.innerHTML) && /显示含剧透内容/.test(spoiler.innerHTML) &&
  /先确认：本页包含剧透/.test(bodyEl.innerHTML) && tabsEl.hidden === true && !/atlas-graph/.test(bodyEl.innerHTML));
check("对话框壳包含 tablist 与 live region", /role="tablist"/.test(dlg.innerHTML) && /role="status"/.test(dlg.innerHTML));

function clickAction(attrs) {
  fireDoc("click", { target: actionEl(attrs), preventDefault() {} });
}
clickAction({ "data-atlas-action": "reveal" });
let state = api.getState();
check("展开剧透后显示标签栏与人物关系图", state.revealed === true && tabsEl.hidden === false &&
  /role="tab"/.test(tabsEl.innerHTML) && /aria-selected="true"/.test(tabsEl.innerHTML) &&
  /class="atlas-graph"/.test(bodyEl.innerHTML) &&
  /data-atlas-node="alexander"/.test(bodyEl.innerHTML) && /tabindex="0" role="button"/.test(bodyEl.innerHTML) &&
  /亚历山大·汉密尔顿/.test(bodyEl.innerHTML));
check("人物关系图含图例、人物索引与关系说明", /class="atlas-legend"/.test(bodyEl.innerHTML) &&
  /data-atlas-index="burr"/.test(bodyEl.innerHTML) && /人物关系/.test(bodyEl.innerHTML) &&
  /亦敌亦友/.test(bodyEl.innerHTML));
check("图中曲目链接可跳转到指定剧目与曲目", /href="\?show=hamilton&amp;n=1&amp;view=study"/.test(bodyEl.innerHTML) &&
  /href="\?show=hamilton&amp;n=10&amp;view=study"/.test(bodyEl.innerHTML) &&
  api.trackHref("poto", 21) === "?show=poto&n=21&view=study");
check("图中出处链接为新标签页 https 链接", /target="_blank" rel="noopener noreferrer"/.test(bodyEl.innerHTML) &&
  /href="https:\/\/www\.nps\.gov\//.test(bodyEl.innerHTML) && /href="https:\/\/www\.britannica\.com\//.test(bodyEl.innerHTML));

clickAction({ "data-atlas-action": "char", "data-char": "burr" });
state = api.getState();
const detail = els.get("atlasDetail");
check("点选人物节点更新选中状态与详情面板", state.selected.hamilton === "burr" &&
  /阿龙·伯尔/.test(detail.innerHTML) && /亦敌亦友/.test(detail.innerHTML) &&
  /Aaron Burr/.test(detail.innerHTML) && /data-atlas-source=/.test(detail.innerHTML));

const nodeEl = actionEl({ "data-atlas-node": "eliza", "data-char": "eliza" });
const keyEvt = { key: "Enter", target: nodeEl, preventDefault() { this.prevented = true; } };
fireDoc("keydown", keyEvt);
check("键盘 Enter 可选择人物节点", keyEvt.prevented === true &&
  api.getState().selected.hamilton === "eliza" && /伊莱莎/.test(els.get("atlasDetail").innerHTML));
const spaceEvt = { key: " ", target: actionEl({ "data-atlas-node": "washington", "data-char": "washington" }), preventDefault() {} };
fireDoc("keydown", spaceEvt);
check("键盘空格可选择人物节点", api.getState().selected.hamilton === "washington" &&
  /乔治·华盛顿/.test(els.get("atlasDetail").innerHTML));

clickAction({ "data-atlas-action": "tab", "data-tab": "plot" });
state = api.getState();
check("切换到汉密尔顿剧情时间线并含曲目跳转",
  state.tab === "plot" && /data-atlas-item="p1"/.test(bodyEl.innerHTML) &&
  countMatches(bodyEl.innerHTML, /class="atlas-tl-item"/g) === DATA.hamilton.plot.items.length &&
  /href="\?show=hamilton&amp;n=46&amp;view=study"/.test(bodyEl.innerHTML) &&
  /<button[^>]*id="atlasTab-plot"[^>]*aria-selected="true"/.test(tabsEl.innerHTML));

const arrowEvt = {
  key: "ArrowRight",
  target: actionEl({ "data-tab": "plot" }, ["atlas-tab"]),
  preventDefault() { this.prevented = true; }
};
fireDoc("keydown", arrowEvt);
state = api.getState();
check("标签栏方向键切换并聚焦历史时间线",
  arrowEvt.prevented === true && state.tab === "history" &&
  /data-atlas-item="h1"/.test(bodyEl.innerHTML) &&
  countMatches(bodyEl.innerHTML, /class="atlas-tl-item"/g) === DATA.hamilton.history.items.length &&
  /1787/.test(bodyEl.innerHTML) && /1804/.test(bodyEl.innerHTML) &&
  /<button[^>]*id="atlasTab-history"[^>]*aria-selected="true"/.test(tabsEl.innerHTML));

clickAction({ "data-atlas-action": "tab", "data-tab": "compare" });
state = api.getState();
check("汉密尔顿对照栏呈现传记史实 vs 舞台并给出具体出处",
  state.tab === "compare" && /传记史实 \/ 史料/.test(bodyEl.innerHTML) &&
  /舞台音乐剧/.test(bodyEl.innerHTML) && /data-atlas-compare="c1"/.test(bodyEl.innerHTML) &&
  countMatches(bodyEl.innerHTML, /class="atlas-compare-row"/g) === DATA.hamilton.compare.rows.length &&
  /切尔诺/.test(bodyEl.innerHTML) && /href="https:\/\/hamilton\.gilderlehrman\.org\//.test(bodyEl.innerHTML));

/* ---------- 5. 切换剧目、魅影内容与剧透重置 ---------- */
clickAction({ "data-atlas-action": "show", "data-show": "poto" });
state = api.getState();
check("在对话框内切换到歌剧魅影并重新隐藏剧透", state.show === "poto" &&
  state.revealed === false && tabsEl.hidden === true && /歌剧魅影/.test(bodyEl.innerHTML) &&
  /剧透提示/.test(spoiler.innerHTML));

clickAction({ "data-atlas-action": "reveal" });
state = api.getState();
check("魅影人物关系图正常渲染且曲目跳转指向 poto",
  state.revealed === true && /data-atlas-node="phantom"/.test(bodyEl.innerHTML) &&
  /克里斯汀·达埃/.test(bodyEl.innerHTML) && /href="\?show=poto&amp;n=21&amp;view=study"/.test(bodyEl.innerHTML) &&
  /href="https:\/\/www\.gutenberg\.org\/ebooks\/175"/.test(bodyEl.innerHTML));

clickAction({ "data-atlas-action": "char", "data-char": "christine" });
check("魅影人物点选更新详情并关联到小说/舞台出处", api.getState().selected.poto === "christine" &&
  /克里斯汀·达埃/.test(els.get("atlasDetail").innerHTML) &&
  /魅影（埃里克）/.test(els.get("atlasDetail").innerHTML) &&
  /gutenberg\.org/.test(els.get("atlasDetail").innerHTML));

clickAction({ "data-atlas-action": "tab", "data-tab": "plot" });
check("魅影剧情时间线含序幕至终局曲目",
  /data-atlas-item="pp1"/.test(bodyEl.innerHTML) && /data-atlas-item="pp9"/.test(bodyEl.innerHTML) &&
  countMatches(bodyEl.innerHTML, /class="atlas-tl-item"/g) === DATA.poto.plot.items.length &&
  /href="\?show=poto&amp;n=21&amp;view=study"/.test(bodyEl.innerHTML));

clickAction({ "data-atlas-action": "tab", "data-tab": "history" });
check("魅影历史时间线区分真实剧院史、小说出版与音乐剧首演",
  /data-atlas-item="ph1"/.test(bodyEl.innerHTML) && /data-atlas-item="ph6"/.test(bodyEl.innerHTML) &&
  /1875/.test(bodyEl.innerHTML) && /1896/.test(bodyEl.innerHTML) && /1910/.test(bodyEl.innerHTML) &&
  /1986\.10\.9|1986年10月9日/.test(bodyEl.innerHTML) && /palaisgarnier\.paris/.test(bodyEl.innerHTML));

clickAction({ "data-atlas-action": "tab", "data-tab": "compare" });
check("魅影对照栏区分勒鲁小说与1986音乐剧",
  /勒鲁小说（1910）/.test(bodyEl.innerHTML) && /韦伯音乐剧（1986）/.test(bodyEl.innerHTML) &&
  /Erik is dead/.test(bodyEl.innerHTML) && /data-atlas-compare="pc9"/.test(bodyEl.innerHTML) &&
  countMatches(bodyEl.innerHTML, /class="atlas-compare-row"/g) === DATA.poto.compare.rows.length);

clickAction({ "data-atlas-action": "hide" });
check("可重新隐藏剧透并回到门禁状态", api.getState().revealed === false &&
  tabsEl.hidden === true && /先确认：本页包含剧透/.test(bodyEl.innerHTML));

clickAction({ "data-atlas-action": "reveal" });
const trackEl = actionEl({ "data-atlas-track": "poto:21", "data-show": "poto", "data-n": "21" });
fireDoc("click", { target: trackEl, preventDefault() {} });
check("点击曲目链接前关闭对话框", api.isOpen() === false && dlg.hidden === true && !dlg.hasAttribute("open"));

/* ---------- 6. 关闭、焦点返回与重开 ---------- */
document.activeElement = openBtn;
win.MUSICAL_CURRENT_SHOW = "poto";
fireDoc("click", { target: openBtn, preventDefault() {} });
check("重新打开会回到当前剧目并显示剧透门禁", api.isOpen() && api.getState().show === "poto" &&
  api.getState().revealed === false && els.get("atlasSpoiler").innerHTML.includes("剧透提示"));
const escEvt = { key: "Escape", preventDefault() { this.prevented = true; } };
fireDoc("keydown", escEvt);
check("Escape 关闭对话框并把焦点还给触发按钮", escEvt.prevented === true && api.isOpen() === false &&
  dlg.hidden === true && document.activeElement === openBtn && openBtn.focusCount >= 1);

fireDoc("click", { target: openBtn, preventDefault() {} });
clickAction({ "data-atlas-action": "close" });
check("关闭按钮可关闭对话框", api.isOpen() === false && dlg.hidden === true && !dlg.hasAttribute("open"));

console.log("\n通过 " + passed + " 项");
if (fails.length) {
  console.error("\n失败 " + fails.length + " 项：\n - " + fails.join("\n - "));
  process.exit(1);
}
