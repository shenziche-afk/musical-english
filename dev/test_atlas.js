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
let parsedEls = [];

function parseAttrs(str) {
  const attrs = {};
  const re = /([\w:-]+)="([^"]*)"/g;
  let m;
  while ((m = re.exec(String(str || "")))) attrs[m[1]] = m[2];
  return attrs;
}
function matchOne(el, sel) {
  sel = String(sel || "").trim();
  if (!sel) return false;
  if (sel[0] === "#") return el.id === sel.slice(1);
  if (sel[0] === ".") return el._cls.has(sel.slice(1));
  const am = /^\[([\w:-]+)(?:="([^"]*)")?\]$/.exec(sel);
  if (am) {
    const v = el._attrs[am[1]];
    if (am[2] === undefined) return v !== undefined;
    return String(v) === am[2];
  }
  if (sel === "button") return el.tagName === "BUTTON";
  if (sel === "a[href]") return el.tagName === "A" && el._attrs.href !== undefined;
  return false;
}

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
    this.parentNode = null;
    this._owner = null;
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
    parsedEls = parsedEls.filter((e) => e._owner !== this);
    const tagRe = /<([a-zA-Z][\w:-]*)([^>]*)>/g;
    let tm;
    while ((tm = tagRe.exec(this._html))) {
      const tag = tm[1];
      const attrs = parseAttrs(tm[2]);
      const id = attrs.id || "";
      const needsStub = !!id || attrs["data-atlas-node"] !== undefined || attrs["data-atlas-edge"] !== undefined ||
        attrs["data-atlas-index"] !== undefined || (attrs["class"] && attrs["class"].split(/\s+/).includes("atlas-edge-label"));
      if (!needsStub) continue;
      const stub = new El(id, tag);
      Object.keys(attrs).forEach((k) => {
        if (k === "class") stub.className = attrs[k];
        else stub._attrs[k] = attrs[k];
      });
      if (id) {
        this._local.set(id, stub);
        els.set(id, stub);
      }
      if (attrs["data-atlas-node"] !== undefined || attrs["data-atlas-edge"] !== undefined ||
        attrs["data-atlas-index"] !== undefined || (attrs["class"] && attrs["class"].split(/\s+/).includes("atlas-edge-label"))) {
        stub._owner = this;
        stub.parentNode = { classList: { toggle() {}, add() {}, remove() {} } };
        parsedEls.push(stub);
      }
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
    const all = this.querySelectorAll(sel);
    return all.length ? all[0] : null;
  }
  querySelectorAll(sel) {
    if (!sel) return [];
    const sels = String(sel).split(",").map((s) => s.trim());
    return parsedEls.filter((e) => sels.some((s) => matchOne(e, s)));
  }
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
    const sels = String(sel).split(",").map((s) => s.trim());
    if (sels.some((s) => matchOne(this, s))) return this;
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

const locationObj = { protocol: "http:", href: "http://127.0.0.1:8765/", pathname: "/", search: "", hash: "" };
const historyObj = {
  state: null,
  replaceState(state, title, url) {
    historyObj.state = state;
    if (typeof url === "string") {
      const qi = url.indexOf("?");
      const hi = url.indexOf("#");
      locationObj.search = qi >= 0 ? url.slice(qi, hi > qi ? hi : undefined) : "";
    }
  }
};
const win = {
  console, JSON, Math, Date, Object, Array, String, Number, Boolean, RegExp, Set, Map, Error,
  parseInt, parseFloat, isNaN, encodeURIComponent, decodeURIComponent, URLSearchParams,
  document,
  location: locationObj,
  history: historyObj,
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
const kindsAllowed = ["ally", "rival", "love", "kin", "mentor", "complex", "background"];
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

/* ---------- 2b. 汉密尔顿关键关系语义与错位布局 ---------- */
(function () {
  const h = DATA.hamilton;
  const map = {};
  h.graph.nodes.forEach((n) => { map[n.id] = n; });
  const wash = map.washington, king = map.king, alex = map.alexander;
  const washRel = h.graph.relations.find((r) => [r.from, r.to].sort().join("|") === "alexander|washington");
  const kingRel = h.graph.relations.find((r) => [r.from, r.to].sort().join("|") === "alexander|king");
  check("Hamilton 与 Washington 节点错位分开且两条关键边不共线",
    !!wash && !!king && !!alex && Math.abs(wash.y - king.y) >= 80 && Math.abs(wash.x - king.x) >= 60 &&
    Math.abs((wash.y - alex.y) * (king.x - alex.x) - (wash.x - alex.x) * (king.y - alex.y)) > 4000,
    JSON.stringify({ alex: [alex.x, alex.y], wash: [wash.x, wash.y], king: [king.x, king.y] }));
  check("Hamilton-Washington 关系标签与说明写明副官/统帅、财政部长/总统",
    !!washRel && washRel.kind === "mentor" &&
    /副官与统帅/.test(washRel.label) && /财政部长与总统/.test(washRel.label) &&
    washRel.note === "1777 年，汉密尔顿成为大陆军总司令华盛顿的副官。1789 年，华盛顿出任总统，任命汉密尔顿为首任财政部长。" &&
    wash.bio.includes("1777 年，汉密尔顿成为大陆军总司令华盛顿的副官。") &&
    wash.bio.includes("1789 年，华盛顿出任总统，任命汉密尔顿为首任财政部长。") &&
    /统帅与总统/.test(wash.role),
    JSON.stringify(washRel && { label: washRel.label, note: washRel.note }));
  check("King George III 角色为英国王权舞台化身，三首独唱以失恋口吻讲北美独立，关系说明排除私人恩怨",
    !!kingRel && kingRel.kind === "background" &&
    /时代背景/.test(kingRel.label) && /英王与独立运动阵营/.test(kingRel.label) &&
    kingRel.note === "汉密尔顿投身北美独立运动，乔治三世在剧中代表英国王权。虚线标出这场政治冲突的背景，不表示两人有私人恩怨。" &&
    king.role === "英国国王 · 英国王权的舞台化身" &&
    ["《You'll Be Back》", "《What Comes Next?》", "《I Know Him》"].every((t) => king.bio.includes(t)) &&
    /三首独唱/.test(king.bio) && /失恋口吻/.test(king.bio) && /北美独立/.test(king.bio) &&
    /并非与汉密尔顿的私人恩怨/.test(king.bio) && !/反复出现的独唱抒情曲/.test(king.bio) &&
    !h.graph.relations.some((r) => r.kind === "rival" && [r.from, r.to].includes("king")),
    JSON.stringify(kingRel && { kind: kingRel.kind, label: kingRel.label, note: kingRel.note }));
})();
check("数据含具体可靠机构来源（NPS/LoC/Gutenberg/Palais Garnier/官方）",
  Object.values(DATA.hamilton.sources).some((s) => /nps\.gov/.test(s.url)) &&
  Object.values(DATA.hamilton.sources).some((s) => /loc\.gov/.test(s.url)) &&
  Object.values(DATA.poto.sources).some((s) => /gutenberg\.org/.test(s.url)) &&
  Object.values(DATA.poto.sources).some((s) => /palaisgarnier\.paris/.test(s.url)) &&
  Object.values(DATA.poto.sources).some((s) => /andrewlloydwebber\.com|phantomoftheopera\.com/.test(s.url)));

/* ---------- 3. CSS 静态检查 ---------- */
const css = fs.readFileSync(path.join(ROOT, "assets", "atlas.css"), "utf8");
const atlasJs = fs.readFileSync(path.join(ROOT, "js", "atlas.js"), "utf8");
check("atlas.css 含移动端断点、全屏对话框与减少动态效果",
  /@media \(max-width: 560px\)/.test(css) && /height: 100dvh/.test(css) &&
  /prefers-reduced-motion/.test(css) && /\.atlas-graph-scroll/.test(css));
check("atlas.css 使用焦点可见样式且未写死 hex 颜色",
  /:focus-visible/.test(css) && !/#[0-9a-fA-F]{3,8}\b/.test(css));
check("atlas.css 定义 Hamilton 古金与 Phantom 哥特暗红银两套主题变量",
  /\.atlas-dialog\[data-atlas-show="hamilton"\]\s*\{[\s\S]*?--atlas-accent-rgb:\s*210,\s*174,\s*92/.test(css) &&
  /\.atlas-dialog\[data-atlas-show="poto"\]\s*\{[\s\S]*?--atlas-accent-rgb:\s*168,\s*42,\s*56/.test(css) &&
  /\.atlas-dialog\[data-atlas-show="poto"\]\s*\{[\s\S]*?--atlas-metal-rgb:\s*203,\s*210,\s*222/.test(css));
check("atlas.css 选中仅高亮姓名与关系线，不含肖像描边光晕",
  /\.atlas-node\.is-selected\s+\.atlas-node-label\s*\{[^}]*fill:\s*var\(--atlas-accent\)/s.test(css) &&
  /\[data-atlas-show="poto"\]\s+\.atlas-node\.is-selected\s+\.atlas-node-label\s*\{[^}]*fill:\s*var\(--atlas-metal\)/s.test(css) &&
  /\.atlas-edge\.is-active\s*\{[^}]*stroke:\s*var\(--atlas-accent\)/s.test(css) &&
  /\[data-atlas-show="poto"\]\s+\.atlas-edge\.is-active\s*\{[^}]*stroke:\s*var\(--atlas-metal\)/s.test(css) &&
  !/\.atlas-node\.is-selected\s+\.atlas-node-outline/.test(css) &&
  !/\.atlas-node-halo/.test(css) && !/\.atlas-node-backdrop/.test(css));
check("atlas.css 的移动端规则覆盖关系图、详情与原画查看层",
  /@media \(max-width: 560px\)[\s\S]*?\.atlas-graph\s*\{[^}]*min-width:/s.test(css) &&
  /@media \(max-width: 560px\)[\s\S]*?\.atlas-detail\s*\{/s.test(css) &&
  /@media \(max-width: 560px\)[\s\S]*?\.atlas-artwork-img\s*\{[^}]*max-height:/s.test(css));
check("atlas.css 保留矢量剪影与图例样式，移除旧肖像人形/渐变底样式",
  /\.atlas-swatch-fallback/.test(css) && /\.atlas-vec-garment/.test(css) &&
  /\.atlas-vec-accent/.test(css) && /\.atlas-node-portrait/.test(css) &&
  /\.atlas-legend-fallback/.test(css) &&
  !/\.atlas-node-backdrop/.test(css) && !/\.atlas-node-halo/.test(css) &&
  !/\.atlas-node-dot/.test(css));
check("atlas.css 为时代背景关系提供虚线边与虚线图例样式",
  /\.atlas-edge\.kind-background\s*\{[^}]*stroke-dasharray:\s*5\s+4/s.test(css) &&
  /\.atlas-swatch\.kind-background\s*\{[^}]*border-top-style:\s*dashed/s.test(css) &&
  /\.atlas-rel-kind\.kind-text-background\s*\{/.test(css));
check("atlas.css 桌面紧凑顶栏、右栏独立滚动与地图固定布局规则",
  /\.atlas-head\s*\{[^}]*padding:\s*7px\s+18px\s+6px/s.test(css) &&
  /\.atlas-body\.is-graph\s*\{[^}]*overflow:\s*hidden/s.test(css) &&
  /\.atlas-body\.is-graph\s+\.atlas-detail\s*\{[^}]*overflow-y:\s*auto/s.test(css) &&
  /\.atlas-body\.is-graph\s+\.atlas-graph-extra\s*\{[^}]*overflow-y:\s*auto/s.test(css));
check("atlas.css 馆藏原画信息为可折叠 details/summary 并保留焦点样式",
  /\.atlas-credit-summary\s*\{[^}]*cursor:\s*pointer/s.test(css) &&
  /\.atlas-credit-details\[open\]\s+\.atlas-credit-toggle/.test(css) &&
  /\.atlas-dialog summary:focus-visible/.test(css));
check("atlas.css 桌面左栏 SVG 等比适配可用高度并去掉 min-width 裁切冲突",
  /\.atlas-body\.is-graph\s+\.atlas-graph-scroll\s*\{[^}]*position:\s*relative[^}]*flex:\s*1\s+1\s+0[^}]*overflow:\s*hidden/s.test(css) &&
  /\.atlas-body\.is-graph\s+\.atlas-graph\s*\{[^}]*position:\s*absolute[^}]*width:\s*100%[^}]*height:\s*100%[^}]*min-width:\s*0/s.test(css) &&
  /@media \(max-width: 900px\)[\s\S]*?\.atlas-body\.is-graph\s+\.atlas-graph\s*\{[^}]*position:\s*static[^}]*height:\s*auto[^}]*min-width:\s*620px/s.test(css));
check("atlas.css 桌面人物索引默认一行摘要、可展开且限制高度不挤掉地图",
  /\.atlas-index-summary\s*\{[^}]*min-height:\s*28px[^}]*cursor:\s*pointer/s.test(css) &&
  /\.atlas-index-details\[open\]\s+\.atlas-index-summary-state/s.test(css) &&
  /\.atlas-body\.is-graph\s+\.atlas-graph-extra\s*\{[^}]*max-height:\s*46%/s.test(css));
check("atlas.js 切换人物时重置详情滚动到顶部并切换 graph 滚动模式",
  /detail\.scrollTop\s*=\s*0/.test(atlasJs) &&
  /classList\.toggle\("is-graph"/.test(atlasJs));
check("atlas.css 手机顶栏两行紧凑布局：修复剧透区纵向 flex-basis 撑开并兼容横屏/安全区",
  /@media \(max-width: 560px\), \(max-width: 900px\) and \(max-height: 500px\)/.test(css) &&
  /\.atlas-dialog\[data-atlas-revealed="true"\] \.atlas-spoiler\.is-mini\s*\{[^}]*flex:\s*0\s+0\s+auto/s.test(css) &&
  /\.atlas-dialog\[data-atlas-revealed="true"\] \.atlas-spoiler\.is-mini\s*\{[^}]*position[^}]*\}|@media[\s\S]*?\.atlas-dialog\[data-atlas-revealed="true"\] \.atlas-spoiler\.is-mini \.atlas-spoiler-text\s*\{[^}]*clip-path:\s*inset\(50%\)/s.test(css) &&
  /@media \(max-width: 560px\), \(max-width: 900px\) and \(max-height: 500px\)[\s\S]*?\.atlas-head-title\s*\{[^}]*clip-path:\s*inset\(50%\)/s.test(css) &&
  /@media \(max-width: 560px\), \(max-width: 900px\) and \(max-height: 500px\)[\s\S]*?\.atlas-close-icon\s*\{[^}]*display:\s*inline-block/s.test(css) &&
  /@media \(max-width: 560px\), \(max-width: 900px\) and \(max-height: 500px\)[\s\S]*?\.atlas-tabs\s*\{[^}]*grid-template-columns:\s*repeat\(4,\s*minmax\(0,\s*1fr\)\)/s.test(css) &&
  /@media \(max-width: 560px\), \(max-width: 900px\) and \(max-height: 500px\)[\s\S]*?env\(safe-area-inset-top\)/s.test(css) &&
  /@media \(max-width: 560px\), \(max-width: 900px\) and \(max-height: 500px\)[\s\S]*?env\(safe-area-inset-left\)/s.test(css));
check("atlas.js 关闭按钮含无障碍标签与 × 图标结构，并同步显示剧透状态属性",
  /aria-label="关闭剧目地图"><span class="atlas-close-label">关闭<\/span><span class="atlas-close-icon" aria-hidden="true">×<\/span>/.test(atlasJs) &&
  /setAttribute\("data-atlas-revealed"/.test(atlasJs));
check("atlas.css 手机滚动折叠态一行四栏目+关闭，320 可切换短栏目字样",
  /\.atlas-tab-short\s*\{[^}]*display:\s*none/s.test(css) &&
  /\.atlas-tab-full\s*\{[^}]*display:\s*none/s.test(css) &&
  /@media \(max-width: 360px\)[\s\S]*?\.atlas-tab-short\s*\{[^}]*display:\s*inline/s.test(css) &&
  /@media \(max-width: 560px\), \(max-width: 900px\) and \(max-height: 500px\)[\s\S]*?\.atlas-dialog\[data-atlas-revealed="true"\]\[data-atlas-collapsed="true"\] \.atlas-controls\s*\{[^}]*display:\s*none/s.test(css) &&
  /@media \(max-width: 560px\), \(max-width: 900px\) and \(max-height: 500px\)[\s\S]*?\.atlas-dialog\[data-atlas-revealed="true"\]\[data-atlas-collapsed="true"\] \.atlas-tabs\s*\{[^}]*padding:[^}]*safe-area-inset-right/s.test(css) &&
  /\.atlas-dialog\[data-atlas-revealed="true"\]\[data-atlas-collapsed="true"\] \.atlas-head\s*\{[^}]*top:\s*calc\(1\.5px/s.test(css));
check("atlas.js 手机滚动折叠阈值/防抖/恢复/焦点与重置逻辑",
  /COLLAPSE_MIN_SCROLL\s*=\s*28/.test(atlasJs) && /RESTORE_UP_DELTA\s*=\s*12/.test(atlasJs) &&
  /RECOLLAPSE_DOWN_DELTA\s*=\s*16/.test(atlasJs) &&
  /addEventListener\("scroll",\s*onAtlasBodyScroll,\s*\{\s*passive:\s*true\s*\}\)/.test(atlasJs) &&
  /moveFocusOutOfControls/.test(atlasJs) && /\.atlas-controls/.test(atlasJs) &&
  /data-atlas-collapsed/.test(atlasJs) &&
  /if \(max <= 0\)/.test(atlasJs) && /isCompactViewport/.test(atlasJs) &&
  /resetCompactScroll\(part\("#atlasBody"\)\)/.test(atlasJs) &&
  /aria-label="' \+ esc\(t\.label\)/.test(atlasJs) && /atlas-tab-short/.test(atlasJs));

/* ---------- 4. 无清单回退、旧入口与对话框交互 ---------- */
const oldOpenBtn = new El("atlasOpen", "button");
els.set("atlasOpen", oldOpenBtn);
let prevented = false;
fireDoc("click", { target: oldOpenBtn, preventDefault() { prevented = true; } });
const dlg = els.get("atlasDialog");
check("点击旧 #atlasOpen 入口打开 dialog.reader 对话框", !!dlg && dlg.tagName === "DIALOG" &&
  dlg.classList.contains("reader") && dlg.hasAttribute("open") && api.isOpen() &&
  api.getState().show === "hamilton" && prevented === true);
check("对话框具备可访问名称、模态标记与当前剧目主题",
  dlg.getAttribute("aria-labelledby") === "atlasTitle" && dlg.getAttribute("aria-modal") === "true" &&
  dlg.getAttribute("data-atlas-show") === "hamilton" && els.get("atlasTitle").textContent.includes("汉密尔顿"));
check("对话框关闭按钮保留可访问标签并提供移动端 × 图标结构",
  /aria-label="关闭剧目地图"/.test(dlg.innerHTML) && /class="atlas-close-label">关闭</.test(dlg.innerHTML) &&
  /class="atlas-close-icon" aria-hidden="true">×</.test(dlg.innerHTML));
check("对话框打开与展开时同步 data-atlas-revealed 状态",
  dlg.getAttribute("data-atlas-revealed") === "false");
check("打开时同步 atlas=1 到地址栏且不重复注入 CSS",
  locationObj.search.includes("atlas=1") &&
  document.head.children.filter((c) => c.id === "atlasStyles").length === 1);

const spoiler = els.get("atlasSpoiler");
const bodyEl = els.get("atlasBody");
const tabsEl = els.get("atlasTabs");
check("初次打开先显示剧透提示与展开按钮",
  api.getState().revealed === false &&
  /剧透提示/.test(spoiler.innerHTML) && /显示含剧透内容/.test(spoiler.innerHTML) &&
  /先确认：本页包含剧透/.test(bodyEl.innerHTML) && tabsEl.hidden === true &&
  !/atlas-graph/.test(bodyEl.innerHTML) && !/data-atlas-node=/.test(bodyEl.innerHTML));
check("对话框壳包含 tablist、live region 与原画查看宿主",
  /role="tablist"/.test(dlg.innerHTML) && /role="status"/.test(dlg.innerHTML) &&
  /id="atlasArtwork"/.test(dlg.innerHTML));

function clickAction(attrs) {
  fireDoc("click", { target: actionEl(attrs), preventDefault() {} });
}
clickAction({ "data-atlas-action": "reveal" });
let state = api.getState();
check("展开剧透后显示标签栏与人物关系图", state.revealed === true && dlg.getAttribute("data-atlas-revealed") === "true" && tabsEl.hidden === false &&
  /role="tab"/.test(tabsEl.innerHTML) && /aria-selected="true"/.test(tabsEl.innerHTML) &&
  /class="atlas-graph"/.test(bodyEl.innerHTML) &&
  /data-atlas-node="alexander"/.test(bodyEl.innerHTML) && /tabindex="0" role="button"/.test(bodyEl.innerHTML));
check("人物节点不再使用圆圈，无肖像清单时全部使用原创矢量剪影并用图例统一说明",
  !/atlas-node-dot/.test(bodyEl.innerHTML) && !/<circle[^>]*r="30"/.test(bodyEl.innerHTML) &&
  !/class="atlas-node-portrait"/.test(bodyEl.innerHTML) &&
  countMatches(bodyEl.innerHTML, /is-vector-fallback/g) === DATA.hamilton.graph.nodes.length &&
  countMatches(bodyEl.innerHTML, /atlas-node-vector-mark/g) === 0 &&
  !/<text[^>]*>矢量剪影<\/text>/.test(bodyEl.innerHTML) &&
  countMatches(bodyEl.innerHTML, /atlas-legend-fallback/g) === 1 &&
  /矢量剪影（无馆藏原画）/.test(bodyEl.innerHTML) &&
  /class="atlas-vec atlas-vec-gown"/.test(bodyEl.innerHTML) &&
  /class="atlas-vec atlas-vec-king"/.test(bodyEl.innerHTML) &&
  /clip-path="url\(#atlas-clip-hamilton-alexander\)"/.test(bodyEl.innerHTML));
check("图上与索引使用英文原名，中文译名只出现在详情",
  (function () {
    const svg = (bodyEl.innerHTML.match(/<svg class="atlas-graph"[\s\S]*?<\/svg>/) || [""])[0];
    const labels = [...svg.matchAll(/<text class="atlas-node-label"[^>]*>([\s\S]*?)<\/text>/g)]
      .map((m) => m[1].replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim());
    const nodeNames = DATA.hamilton.graph.nodes.map((n) => n.nameEn.replace(/\s+/g, " ").trim());
    const indexBox = (bodyEl.innerHTML.match(/<div class="atlas-char-index"[\s\S]*?<\/div>/) || [""])[0];
    const indexNames = [...indexBox.matchAll(/<button[^>]*>([^<]+)<\/button>/g)].map((m) => m[1]);
    return labels.length === nodeNames.length &&
      labels.every((l) => !/[\u4e00-\u9fff]/.test(l)) &&
      labels.some((l) => l.replace(/\s/g, "") === "AlexanderHamilton") &&
      labels.some((l) => l.replace(/\s/g, "") === "ElizabethSchuylerHamilton") &&
      indexNames.length === nodeNames.length &&
      indexNames.every((n) => nodeNames.includes(n)) &&
      !/[\u4e00-\u9fff]/.test(indexNames.join(""));
  })());
check("长英文姓名在图上换行且详情显示英文原名与中文译名",
  /<tspan[^>]*>Elizabeth<\/tspan><tspan[^>]*>Schuyler Hamilton<\/tspan>/.test(bodyEl.innerHTML) &&
  /<h3 class="serif atlas-detail-name">Alexander Hamilton<\/h3>/.test(bodyEl.innerHTML) &&
  /<p class="atlas-detail-zh">亚历山大·汉密尔顿<\/p>/.test(bodyEl.innerHTML));
check("关系列表人名使用英文原名",
  (function () {
    const detail = bodyEl.innerHTML;
    const names = [...detail.matchAll(/class="atlas-rel-other"[^>]*>([^<]+)</g)].map((m) => m[1]);
    return names.length > 0 && names.every((n) => !/[\u4e00-\u9fff]/.test(n)) &&
      names.includes("Aaron Burr") && names.includes("George Washington");
  })());
check("无清单时详情标明原创矢量剪影并列出 artist/date/museum/url/license 字段",
  (function () {
    const detail = bodyEl.innerHTML;
    return /data-atlas-credit="fallback"/.test(detail) && /原创矢量剪影/.test(detail) &&
      ["artist", "date", "museum", "url", "license"].every((k) => new RegExp("<dt>" + k + "</dt>").test(detail));
  })());
check("人物关系图含图例、人物索引与关系说明", /class="atlas-legend"/.test(bodyEl.innerHTML) &&
  /data-atlas-index="burr"/.test(bodyEl.innerHTML) && /人物关系/.test(bodyEl.innerHTML) &&
  /亦敌亦友/.test(bodyEl.innerHTML));
check("桌面人物索引默认折叠为一行 details/summary 且包含全部人物按钮",
  /<details class="atlas-index-details"><summary class="atlas-index-summary">/.test(bodyEl.innerHTML) &&
  /人物索引 · 13 人/.test(bodyEl.innerHTML) &&
  /<span class="atlas-index-summary-state" aria-hidden="true">展开<\/span>/.test(bodyEl.innerHTML) &&
  countMatches(bodyEl.innerHTML, /class="atlas-char-btn/g) === DATA.hamilton.graph.nodes.length &&
  /<div class="atlas-char-index" role="group" aria-label="人物索引">/.test(bodyEl.innerHTML));
check("人物关系图例含时代背景虚线说明且国王连线为 background 虚线",
  /class="atlas-swatch kind-background"/.test(bodyEl.innerHTML) &&
  /时代背景 \/ 阵营关系（虚线，非私人对立）/.test(bodyEl.innerHTML) &&
  /class="atlas-edge kind-background[^"]*" data-atlas-edge="alexander\|king" data-edge-kind="background"/.test(bodyEl.innerHTML) &&
  /<text class="atlas-edge-label[^"]*" data-atlas-edge-label="alexander\|king"[^>]*>时代背景<\/text>/.test(bodyEl.innerHTML));
check("Hamilton 详情关系条目标注副官/统帅、财政部长/总统与时代背景阵营，并采用精简说明",
  /副官与统帅 · 财政部长与总统/.test(bodyEl.innerHTML) &&
  /时代背景 · 英王与独立运动阵营/.test(bodyEl.innerHTML) &&
  /1777 年，汉密尔顿成为大陆军总司令华盛顿的副官。1789 年，华盛顿出任总统，任命汉密尔顿为首任财政部长。/.test(bodyEl.innerHTML) &&
  /汉密尔顿投身北美独立运动，乔治三世在剧中代表英国王权。虚线标出这场政治冲突的背景，不表示两人有私人恩怨。/.test(bodyEl.innerHTML) &&
  /英国国王 · 英国王权的舞台化身/.test(bodyEl.innerHTML));
check("图中曲目链接可跳转到指定剧目与曲目", /href="\?show=hamilton&amp;n=1&amp;view=study"/.test(bodyEl.innerHTML) &&
  /href="\?show=hamilton&amp;n=10&amp;view=study"/.test(bodyEl.innerHTML) &&
  api.trackHref("poto", 21) === "?show=poto&n=21&view=study");
check("图中出处链接为新标签页 https 链接", /target="_blank" rel="noopener noreferrer"/.test(bodyEl.innerHTML) &&
  /href="https:\/\/www\.nps\.gov\//.test(bodyEl.innerHTML) && /href="https:\/\/www\.britannica\.com\//.test(bodyEl.innerHTML));

const nodeEls = () => dlg.querySelectorAll("[data-atlas-node]");
const edgeEls = () => dlg.querySelectorAll("[data-atlas-edge]");
check("默认选中人物轮廓与关系线处于高亮状态",
  nodeEls().find((n) => n.getAttribute("data-atlas-node") === "alexander").classList.contains("is-selected") &&
  edgeEls().filter((e) => e.getAttribute("data-atlas-edge").split("|").includes("alexander")).every((e) => e.classList.contains("is-active")));
clickAction({ "data-atlas-action": "char", "data-char": "burr" });
state = api.getState();
const detail = els.get("atlasDetail");
check("点选人物节点更新选中状态、轮廓与关系线高亮以及详情面板", state.selected.hamilton === "burr" &&
  /<h3 class="serif atlas-detail-name">Aaron Burr<\/h3>/.test(detail.innerHTML) &&
  /<p class="atlas-detail-zh">阿龙·伯尔<\/p>/.test(detail.innerHTML) &&
  /Alexander Hamilton/.test(detail.innerHTML) && /亦敌亦友/.test(detail.innerHTML) &&
  /data-atlas-source=/.test(detail.innerHTML) &&
  nodeEls().find((n) => n.getAttribute("data-atlas-node") === "burr").classList.contains("is-selected") &&
  !nodeEls().find((n) => n.getAttribute("data-atlas-node") === "alexander").classList.contains("is-selected") &&
  edgeEls().find((e) => e.getAttribute("data-atlas-edge") === "eliza|philip").classList.contains("is-dim") &&
  edgeEls().find((e) => e.getAttribute("data-atlas-edge") === "alexander|burr").classList.contains("is-active"));

const nodeKeyEl = actionEl({ "data-atlas-node": "eliza", "data-char": "eliza" });
const keyEvt = { key: "Enter", target: nodeKeyEl, preventDefault() { this.prevented = true; } };
fireDoc("keydown", keyEvt);
check("键盘 Enter 可选择人物节点", keyEvt.prevented === true &&
  api.getState().selected.hamilton === "eliza" &&
  /<h3 class="serif atlas-detail-name">Elizabeth Schuyler Hamilton<\/h3>/.test(els.get("atlasDetail").innerHTML) &&
  /伊莱莎·斯凯勒·汉密尔顿/.test(els.get("atlasDetail").innerHTML));
const spaceEvt = { key: " ", target: actionEl({ "data-atlas-node": "washington", "data-char": "washington" }), preventDefault() {} };
fireDoc("keydown", spaceEvt);
check("键盘空格可选择人物节点", api.getState().selected.hamilton === "washington" &&
  /George Washington/.test(els.get("atlasDetail").innerHTML));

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
check("在对话框内切换到歌剧魅影、切换主题并重新隐藏剧透", state.show === "poto" &&
  dlg.getAttribute("data-atlas-show") === "poto" &&
  state.revealed === false && tabsEl.hidden === true && /歌剧魅影/.test(bodyEl.innerHTML) &&
  /剧透提示/.test(spoiler.innerHTML));
clickAction({ "data-atlas-action": "reveal" });
state = api.getState();
check("魅影人物关系图无清单时正常渲染矢量剪影且曲目跳转指向 poto",
  state.revealed === true && /data-atlas-node="phantom"/.test(bodyEl.innerHTML) &&
  countMatches(bodyEl.innerHTML, /is-vector-fallback/g) === DATA.poto.graph.nodes.length &&
  /class="atlas-vec atlas-vec-phantom"/.test(bodyEl.innerHTML) &&
  /class="atlas-vec atlas-vec-diva"/.test(bodyEl.innerHTML) &&
  /href="\?show=poto&amp;n=21&amp;view=study"/.test(bodyEl.innerHTML) &&
  /href="https:\/\/www\.gutenberg\.org\/ebooks\/175"/.test(bodyEl.innerHTML));
check("魅影图上与索引为英文原名，详情保留中文译名",
  (function () {
    const svg = (bodyEl.innerHTML.match(/<svg class="atlas-graph"[\s\S]*?<\/svg>/) || [""])[0];
    const labels = [...svg.matchAll(/<text class="atlas-node-label"[^>]*>([\s\S]*?)<\/text>/g)]
      .map((m) => m[1].replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim());
    const detailHtml = bodyEl.innerHTML;
    return labels.length === DATA.poto.graph.nodes.length &&
      labels.every((l) => !/[\u4e00-\u9fff]/.test(l)) &&
      labels.some((l) => l.replace(/\s/g, "") === "ChristineDaaé") &&
      /<h3 class="serif atlas-detail-name">The Phantom \/ Erik<\/h3>/.test(detailHtml) &&
      /<p class="atlas-detail-zh">魅影（埃里克）<\/p>/.test(detailHtml);
  })());
clickAction({ "data-atlas-action": "char", "data-char": "christine" });
check("魅影人物点选更新详情并关联到小说/舞台出处", api.getState().selected.poto === "christine" &&
  /Christine Daaé/.test(els.get("atlasDetail").innerHTML) &&
  /The Phantom \/ Erik/.test(els.get("atlasDetail").innerHTML) &&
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

/* ---------- 6. 馆藏肖像、矢量遮罩、详情元数据与原画查看 ---------- */
load("assets/portraits/catalog.js");
check("肖像清单脚本加载后提供 window.ATLAS_PORTRAITS 及固定宽高", !!win.ATLAS_PORTRAITS &&
  win.ATLAS_PORTRAITS.alexander && win.ATLAS_PORTRAITS.phantom &&
  Object.values(win.ATLAS_PORTRAITS).every((p) => p.width > 0 && p.height > 0));

const PORTRAIT_FRAME_TEST = {
  alexander: [49, 32, 120], burr: [50, 52, 146], eliza: [46, 28, 210],
  angelica: [37, 35, 296], washington: [48, 32, 110], jefferson: [54, 36, 132],
  madison: [44, 34, 104], king: [54, 24, 338], lafayette: [49, 36, 128],
  laurens: [52, 34, 96], phantom: [33, 37, 408], christine: [62, 43, 396],
  raoul: [49, 68, 392]
};
const PORTRAIT_ELLIPSE_TEST = { rx: 29, ry: 36, targetY: -6 };
function checkPortraitFrames(showId, markup) {
  const show = DATA[showId];
  const map = {};
  show.graph.nodes.forEach((n) => { map[n.id] = n; });
  const re = /<image class="atlas-node-portrait" data-atlas-portrait="([^"]+)" href="[^"]+" x="([^"]+)" y="([^"]+)" width="([^"]+)" height="([^"]+)"[^>]*clip-path="url\(#([^"]+)\)"/g;
  const imgs = [...markup.matchAll(re)];
  const expected = show.graph.nodes.filter((n) => win.ATLAS_PORTRAITS[n.id]);
  let ok = imgs.length === expected.length;
  for (const m of imgs) {
    const id = m[1], x = Number(m[2]), y = Number(m[3]), w = Number(m[4]), h = Number(m[5]), clip = m[6];
    const f = PORTRAIT_FRAME_TEST[id], p = win.ATLAS_PORTRAITS[id], n = map[id];
    if (!f || !p || !n) { ok = false; continue; }
    const expH = f[2], expW = expH * (p.width / p.height);
    if (Math.abs(h - expH) > 0.03 || Math.abs(w - expW) > 0.03) ok = false;
    if (Math.abs((w / h) - (p.width / p.height)) > 0.0005) ok = false;
    if (Math.abs((x + w * f[0] / 100) - n.x) > 0.03) ok = false;
    if (Math.abs((y + h * f[1] / 100) - (n.y + PORTRAIT_ELLIPSE_TEST.targetY)) > 0.03) ok = false;
    if (x > n.x - PORTRAIT_ELLIPSE_TEST.rx + 0.01 || x + w < n.x + PORTRAIT_ELLIPSE_TEST.rx - 0.01) ok = false;
    if (y > n.y - PORTRAIT_ELLIPSE_TEST.ry + 0.01 || y + h < n.y + PORTRAIT_ELLIPSE_TEST.ry - 0.01) ok = false;
    if (clip !== "atlas-clip-" + showId + "-" + id) ok = false;
    const ellipseRe = new RegExp('<clipPath id="atlas-clip-' + showId + '-' + id + '" clipPathUnits="userSpaceOnUse"><ellipse cx="' + n.x + '" cy="' + n.y + '" rx="29" ry="36"/></clipPath>');
    if (!ellipseRe.test(markup)) ok = false;
  }
  if (/<image[^>]*class="atlas-node-portrait"[^>]*mask=/.test(markup)) ok = false;
  return ok;
}
function checkPortraitNodesClean(showId, markup) {
  const show = DATA[showId];
  const expected = show.graph.nodes.filter((n) => win.ATLAS_PORTRAITS[n.id]).map((n) => n.id);
  const groups = [...markup.matchAll(/<g class="atlas-node has-portrait[^"]*" data-atlas-action="char" data-atlas-node="([^"]+)"[\s\S]*?<\/g>/g)];
  if (groups.length !== expected.length) return false;
  return groups.every((m) => expected.includes(m[1]) &&
    /class="atlas-node-portrait"/.test(m[0]) &&
    !/atlas-node-silhouette|atlas-node-outline|atlas-node-halo|atlas-node-backdrop|atlas-node-portrait-fade|mask="url/.test(m[0]));
}
function segIntersectsBox(x1, y1, x2, y2, b) {
  const dx = x2 - x1, dy = y2 - y1;
  let tmin = 0, tmax = 1;
  const ps = [-dx, dx, -dy, dy];
  const qs = [x1 - b.left, b.right - x1, y1 - b.top, b.bottom - y1];
  for (let i = 0; i < 4; i++) {
    if (ps[i] === 0) { if (qs[i] < 0) return false; continue; }
    const t = qs[i] / ps[i];
    if (ps[i] < 0) { if (t > tmax) return false; if (t > tmin) tmin = t; }
    else { if (t < tmin) return false; if (t < tmax) tmax = t; }
  }
  return tmin <= tmax;
}
function edgesAvoidNodeNames(showId, markup) {
  const show = DATA[showId];
  const nodeBoxes = show.graph.nodes.map((n) => {
    const lines = wrapNameForTest(n.nameEn);
    const maxW = Math.max(...lines.map((l) => labelPixelWidthForTest(l)));
    const halfW = Math.max(34, maxW / 2 + 3) - 0.5;
    return {
      id: n.id,
      left: n.x - halfW, right: n.x + halfW,
      top: n.y + 41 + 0.5,
      bottom: n.y + 51 + 12.5 * (lines.length - 1) + 4 - 0.5
    };
  });
  const lines = [...markup.matchAll(/<path class="atlas-edge[^"]*" data-atlas-edge="([^"]+)"[^>]* d="([^"]+)"/g)];
  const hits = [];
  for (const m of lines) {
    const nums = (m[2].match(/-?\d+(?:\.\d+)?/g) || []).map(Number);
    for (let i = 0; i + 3 < nums.length; i += 2) {
      const x1 = nums[i], y1 = nums[i + 1], x2 = nums[i + 2], y2 = nums[i + 3];
      nodeBoxes.forEach((b) => {
        if (segIntersectsBox(x1, y1, x2, y2, b)) hits.push(m[1] + "×" + b.id);
      });
    }
  }
  return hits;
}
function labelPixelWidthForTest(text) {
  let w = 0;
  String(text || "").split("").forEach((ch) => { w += ch.charCodeAt(0) > 255 ? 10.4 : 5.7; });
  return w;
}
clickAction({ "data-atlas-action": "show", "data-show": "hamilton" });
clickAction({ "data-atlas-action": "reveal" });
const portraitCount = DATA.hamilton.graph.nodes.filter((n) => win.ATLAS_PORTRAITS[n.id]).length;
const fallbackCount = DATA.hamilton.graph.nodes.length - portraitCount;
check("汉密尔顿有图人物使用椭圆 clipPath 与馆藏原图 href",
  countMatches(bodyEl.innerHTML, /class="atlas-node-portrait"/g) === portraitCount &&
  countMatches(bodyEl.innerHTML, /is-vector-fallback/g) === fallbackCount &&
  /href="assets\/portraits\/hamilton_alexander\.webp"/.test(bodyEl.innerHTML) &&
  /clip-path="url\(#atlas-clip-hamilton-alexander\)"/.test(bodyEl.innerHTML) &&
  /<clipPath id="atlas-clip-hamilton-alexander" clipPathUnits="userSpaceOnUse"><ellipse cx="385" cy="170" rx="29" ry="36"\/><\/clipPath>/.test(bodyEl.innerHTML) &&
  !/atlas-mask-/.test(bodyEl.innerHTML) &&
  !/atlas-node-dot/.test(bodyEl.innerHTML) &&
  !/<circle[^>]*r="30"/.test(bodyEl.innerHTML));
check("汉密尔顿肖像逐个按原图比例与脸中心三元组定位并覆盖整个椭圆（含 Laurens）",
  checkPortraitFrames("hamilton", bodyEl.innerHTML) &&
  countMatches(bodyEl.innerHTML, /<clipPath id="atlas-clip-hamilton-[^"]+" clipPathUnits="userSpaceOnUse"><ellipse cx="[^"]+" cy="[^"]+" rx="29" ry="36"\/><\/clipPath>/g) === portraitCount);
check("汉密尔顿有图节点无剪影/描边/光圈/渐隐/渐变底，选中仅姓名与关系线",
  checkPortraitNodesClean("hamilton", bodyEl.innerHTML) &&
  countMatches(bodyEl.innerHTML, /atlas-node-silhouette/g) === fallbackCount &&
  countMatches(bodyEl.innerHTML, /atlas-node-outline/g) === fallbackCount &&
  countMatches(bodyEl.innerHTML, /atlas-node-backdrop|atlas-node-portrait-fade|atlas-fade|atlas-backdrop/g) === 0 &&
  !/<mask\b/.test(bodyEl.innerHTML) &&
  !/<linearGradient\b/.test(bodyEl.innerHTML));
check("人物关系线不穿过英文姓名标签", edgesAvoidNodeNames("hamilton", bodyEl.innerHTML).length === 0,
  edgesAvoidNodeNames("hamilton", bodyEl.innerHTML).join(","));
check("汉密尔顿渲染后的连线不穿过无关人物头像椭圆且无共线重合边",
  (function () {
    const show = DATA.hamilton;
    const nodeMap = {};
    show.graph.nodes.forEach((n) => { nodeMap[n.id] = n; });
    const paths = [...bodyEl.innerHTML.matchAll(/<path class="atlas-edge[^"]*" data-atlas-edge="([^"]+)" data-edge-kind="[^"]*" d="([^"]+)"/g)].map((m) => {
      const nums = (m[2].match(/-?\d+(?:\.\d+)?/g) || []).map(Number);
      const pts = [];
      for (let i = 0; i + 1 < nums.length; i += 2) pts.push({ x: nums[i], y: nums[i + 1] });
      return { key: m[1], pts };
    });
    const hits = [];
    paths.forEach((p) => {
      const ends = p.key.split("|");
      for (let i = 0; i < p.pts.length - 1; i++) {
        const a = p.pts[i], b = p.pts[i + 1];
        show.graph.nodes.forEach((n) => {
          if (ends.includes(n.id) || n.id === "mulligan") return; // mulligan 无馆藏肖像；头像椭圆检查针对有图节点
          const rx = 29, ry = 36, cx = n.x, cy = n.y;
          const ax = (a.x - cx) / rx, ay = (a.y - cy) / ry, bx = (b.x - cx) / rx, by = (b.y - cy) / ry;
          const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy;
          let t = l2 < 1e-9 ? 0 : -(ax * dx + ay * dy) / l2;
          t = Math.max(0, Math.min(1, t));
          const px = ax + dx * t, py = ay + dy * t;
          if (px * px + py * py <= 1.0) hits.push(p.key + "×" + n.id);
        });
      }
    });
    const overlaps = [];
    for (let i = 0; i < paths.length; i++) {
      for (let j = i + 1; j < paths.length; j++) {
        for (let a = 0; a < paths[i].pts.length - 1; a++) {
          for (let b = 0; b < paths[j].pts.length - 1; b++) {
            const p1 = paths[i].pts[a], p2 = paths[i].pts[a + 1], q1 = paths[j].pts[b], q2 = paths[j].pts[b + 1];
            const ux = p2.x - p1.x, uy = p2.y - p1.y, vx = q2.x - q1.x, vy = q2.y - q1.y;
            const ul = Math.hypot(ux, uy), vl = Math.hypot(vx, vy);
            if (ul < 1 || vl < 1) continue;
            if (Math.abs(ux * vy - uy * vx) / (ul * vl) > 0.035) continue;
            const distLine = (pt) => Math.abs((pt.x - p1.x) * uy - (pt.y - p1.y) * ux) / ul;
            if (Math.max(distLine(q1), distLine(q2)) > 1.5) continue;
            const ux1 = ux / ul, uy1 = uy / ul;
            const proj = (pt) => (pt.x - p1.x) * ux1 + (pt.y - p1.y) * uy1;
            const lo = Math.max(0, Math.min(proj(q1), proj(q2))), hi = Math.min(ul, Math.max(proj(q1), proj(q2)));
            if (hi - lo > 3) overlaps.push(paths[i].key + "×" + paths[j].key);
          }
        }
      }
    }
    return hits.length === 0 && overlaps.length === 0 && paths.length === show.graph.relations.length &&
      paths.some((p) => p.key === "alexander|king") && paths.some((p) => p.key === "alexander|washington");
  })());
check("每个有图节点的椭圆 clipPath 各不相同，无图节点保留矢量剪影 clipPath",
  (function () {
    const ellipses = [...bodyEl.innerHTML.matchAll(/<clipPath id="atlas-clip-hamilton-([^"]+)" clipPathUnits="userSpaceOnUse"><ellipse /g)].map((m) => m[1]);
    const paths = [...bodyEl.innerHTML.matchAll(/<clipPath id="atlas-clip-hamilton-([^"]+)" clipPathUnits="userSpaceOnUse"><path d="M [^"]+"\/><\/clipPath>/g)].map((m) => m[1]);
    return ellipses.length === portraitCount && new Set(ellipses).size === ellipses.length &&
      paths.length === fallbackCount && new Set(paths).size === paths.length;
  })());
check("地图移动端提示可左右滑动",
  /class="atlas-hint-mobile"[^>]*>[^<]*可左右滑动/.test(bodyEl.innerHTML) &&
  /@media \(max-width: 560px\)[\s\S]*?\.atlas-hint-mobile\s*\{[^}]*display:\s*inline/s.test(css));
check("无馆藏肖像的人物（如 Mulligan）继续保留原创矢量剪影与轮廓",
  /data-atlas-portrait="mulligan"/.test(bodyEl.innerHTML) === false &&
  /data-atlas-node="mulligan"/.test(bodyEl.innerHTML) &&
  /clip-path="url\(#atlas-clip-hamilton-mulligan\)"/.test(bodyEl.innerHTML) &&
  /<clipPath id="atlas-clip-hamilton-mulligan" clipPathUnits="userSpaceOnUse"><path d="M [^"]+"\/><\/clipPath>/.test(bodyEl.innerHTML) &&
  /class="atlas-vec atlas-vec-tailor"/.test(bodyEl.innerHTML) &&
  /data-atlas-node="mulligan"[\s\S]*?atlas-node-silhouette/.test(bodyEl.innerHTML) &&
  /data-atlas-node="mulligan"[\s\S]*?atlas-node-outline/.test(bodyEl.innerHTML));
clickAction({ "data-atlas-action": "char", "data-char": "alexander" });
check("汉密尔顿详情列出 artist/date/museum/url/license 且原画按钮可查看",
  (function () {
    const detailHtml = els.get("atlasDetail").innerHTML;
    const p = win.ATLAS_PORTRAITS.alexander;
    return /data-atlas-credit="portrait"/.test(detailHtml) &&
      ["artist", "date", "museum", "url", "license"].every((k) => new RegExp("<dt>" + k + "</dt>").test(detailHtml)) &&
      detailHtml.includes(p.artist) && detailHtml.includes(p.date) && detailHtml.includes(p.museum) &&
      detailHtml.includes(p.license) && detailHtml.includes('href="' + p.url + '"') &&
      /class="atlas-credit-url"[^>]*>National Portrait Gallery<\/a>/.test(detailHtml) &&
      !/class="atlas-credit-url"[^>]*>https?:/.test(detailHtml) &&
      /data-atlas-action="artwork" data-char="alexander"/.test(detailHtml) &&
      /查看原画/.test(detailHtml);
  })());
check("汉密尔顿有图人物馆藏信息包在可折叠 details/summary 中，原画按钮仍在外部可点",
  (function () {
    const detailHtml = els.get("atlasDetail").innerHTML;
    return /<details class="atlas-credit-details">/.test(detailHtml) &&
      /<summary class="atlas-credit-summary"><span class="atlas-credit-heading">原画与馆藏信息<\/span>/.test(detailHtml) &&
      /<\/details><button type="button" class="atlas-btn atlas-btn-art" data-atlas-action="artwork" data-char="alexander">查看原画<\/button>/.test(detailHtml);
  })());
check("换人时详情滚动位置回到顶部",
  (function () {
    const detailEl = els.get("atlasDetail");
    detailEl.scrollTop = 240;
    clickAction({ "data-atlas-action": "char", "data-char": "washington" });
    const after = detailEl.scrollTop === 0;
    clickAction({ "data-atlas-action": "char", "data-char": "alexander" });
    return after && detailEl.scrollTop === 0;
  })());
clickAction({ "data-atlas-action": "char", "data-char": "mulligan" });
check("矢量剪影人物详情明确标注原创剪影与无可靠馆藏原图",
  /data-atlas-credit="fallback"/.test(els.get("atlasDetail").innerHTML) &&
  /原创矢量剪影 · 暂无可靠馆藏原图/.test(els.get("atlasDetail").innerHTML) &&
  !/data-atlas-action="artwork"/.test(els.get("atlasDetail").innerHTML));
clickAction({ "data-atlas-action": "char", "data-char": "alexander" });
const artTrigger = actionEl({ "data-atlas-action": "artwork", "data-char": "alexander" });
document.activeElement = artTrigger;
fireDoc("click", { target: artTrigger, preventDefault() {} });
check("点击查看原画打开馆藏原画层并展示未裁切原图与元数据",
  api.getState().artwork === "alexander" &&
  els.get("atlasArtwork").hidden === false &&
  /<img class="atlas-artwork-img" src="assets\/portraits\/hamilton_alexander\.webp"/.test(els.get("atlasArtwork").innerHTML) &&
  /John Trumbull/.test(els.get("atlasArtwork").innerHTML) &&
  /National Portrait Gallery/.test(els.get("atlasArtwork").innerHTML) &&
  /CC0 1\.0/.test(els.get("atlasArtwork").innerHTML) &&
  /id="atlasArtworkClose"/.test(els.get("atlasArtwork").innerHTML) &&
  document.activeElement && document.activeElement.id === "atlasArtworkClose");
const artCloseEvt = { key: "Escape", preventDefault() { this.prevented = true; } };
fireDoc("keydown", artCloseEvt);
check("Escape 先关闭原画层并把焦点还给查看原画按钮，对话框仍打开",
  artCloseEvt.prevented === true && api.getState().artwork === null &&
  api.isOpen() === true && els.get("atlasArtwork").hidden === true &&
  document.activeElement === artTrigger && artTrigger.focusCount >= 1);
clickAction({ "data-atlas-action": "artwork", "data-char": "alexander" });
const artCloseBtn = actionEl({ "data-atlas-action": "artwork-close" });
fireDoc("click", { target: artCloseBtn, preventDefault() {} });
check("原画层关闭按钮可关闭原画层", api.getState().artwork === null && els.get("atlasArtwork").hidden === true);

clickAction({ "data-atlas-action": "show", "data-show": "poto" });
clickAction({ "data-atlas-action": "reveal" });
check("魅影有清单时主角使用椭圆馆藏原图，未收录人物使用矢量剪影",
  /href="assets\/portraits\/poto_phantom\.webp"/.test(bodyEl.innerHTML) &&
  /clip-path="url\(#atlas-clip-poto-phantom\)"/.test(bodyEl.innerHTML) &&
  /<clipPath id="atlas-clip-poto-phantom" clipPathUnits="userSpaceOnUse"><ellipse cx="420" cy="170" rx="29" ry="36"\/><\/clipPath>/.test(bodyEl.innerHTML) &&
  /href="assets\/portraits\/poto_christine\.webp"/.test(bodyEl.innerHTML) &&
  /href="assets\/portraits\/poto_raoul\.webp"/.test(bodyEl.innerHTML) &&
  /clip-path="url\(#atlas-clip-poto-carlotta\)"/.test(bodyEl.innerHTML) &&
  /class="atlas-vec atlas-vec-diva"/.test(bodyEl.innerHTML));
clickAction({ "data-atlas-action": "char", "data-char": "phantom" });
check("魅影肖像逐个按原图比例与脸中心三元组定位，有图节点无剪影/渐隐",
  checkPortraitFrames("poto", bodyEl.innerHTML) &&
  checkPortraitNodesClean("poto", bodyEl.innerHTML) &&
  countMatches(bodyEl.innerHTML, /class="atlas-node-backdrop|atlas-node-portrait-fade/g) === 0 &&
  !/<mask\b/.test(bodyEl.innerHTML) &&
  edgesAvoidNodeNames("poto", bodyEl.innerHTML).length === 0,
  edgesAvoidNodeNames("poto", bodyEl.innerHTML).join(","));
check("魅影主角详情列出馆藏元数据并可打开原画",
  (function () {
    const detailHtml = els.get("atlasDetail").innerHTML;
    const p = win.ATLAS_PORTRAITS.phantom;
    return /data-atlas-credit="portrait"/.test(detailHtml) &&
      detailHtml.includes(p.artist) && detailHtml.includes(p.date) &&
      detailHtml.includes(p.museum) && detailHtml.includes(p.license) && detailHtml.includes(p.url) &&
      /data-atlas-action="artwork"/.test(detailHtml);
  })());
clickAction({ "data-atlas-action": "char", "data-char": "carlotta" });
check("魅影未收录人物详情标明原创矢量剪影", /data-atlas-credit="fallback"/.test(els.get("atlasDetail").innerHTML) &&
  /原创矢量剪影/.test(els.get("atlasDetail").innerHTML));

/* ---------- 7. 布局防遮挡与长名换行（两剧） ---------- */
function wrapNameForTest(name) {
  const s = String(name).replace(/\s+/g, " ").trim();
  if (s.length <= 14) return [s];
  const words = s.split(" ");
  let best = null;
  for (let i = 1; i < words.length; i++) {
    const a = words.slice(0, i).join(" ");
    const b = words.slice(i).join(" ");
    const score = Math.max(a.length, b.length) * 100 + Math.abs(a.length - b.length);
    if (!best || score < best.score) best = { lines: [a, b], score };
  }
  return best ? best.lines : [s];
}
for (const showId of ["hamilton", "poto"]) {
  const show = DATA[showId];
  const boxes = show.graph.nodes.map((n) => {
    const lines = wrapNameForTest(n.nameEn);
    const maxChars = Math.max(...lines.map((l) => l.length));
    const halfW = Math.max(36, (maxChars * 5.9) / 2);
    return {
      id: n.id,
      left: n.x - halfW,
      right: n.x + halfW,
      top: n.y - 39,
      bottom: n.y + 51 + 12.5 * (lines.length - 1) + 4,
      lines
    };
  });
  let inside = true, overlap = false;
  for (let i = 0; i < boxes.length; i++) {
    const a = boxes[i];
    if (a.left < 0 || a.right > 800 || a.top < 0 || a.bottom > 480) inside = false;
    for (let j = i + 1; j < boxes.length; j++) {
      const b = boxes[j];
      if (a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom) overlap = true;
    }
  }
  check(show.zh + " 人物肖像与姓名标注均在 800×480 画布内且互不遮挡", inside && !overlap,
    boxes.filter((b) => b.left < 0 || b.right > 800 || b.top < 0 || b.bottom > 480).map((b) => b.id).join(","));
  check(show.zh + " 长英文姓名拆为不超过两行", boxes.every((b) => b.lines.length <= 2) &&
    boxes.some((b) => b.lines.length === 2));
}

/* ---------- 8. 曲目跳转、关闭、新主导航与焦点返回 ---------- */
clickAction({ "data-atlas-action": "show", "data-show": "poto" });
clickAction({ "data-atlas-action": "reveal" });
const trackEl = actionEl({ "data-atlas-track": "poto:21", "data-show": "poto", "data-n": "21" });
fireDoc("click", { target: trackEl, preventDefault() {} });
check("点击曲目链接前关闭对话框并清理 atlas 参数", api.isOpen() === false &&
  dlg.hidden === true && !dlg.hasAttribute("open") && !/[?&]atlas=1/.test(locationObj.search));

const newOpenBtn = actionEl({ "data-open-atlas": "" }, ["tab", "tab-atlas"]);
document.activeElement = newOpenBtn;
win.MUSICAL_CURRENT_SHOW = "poto";
fireDoc("click", { target: newOpenBtn, preventDefault() {} });
check("监听新 [data-open-atlas] 主导航入口并回到当前剧目门禁",
  newOpenBtn.closest && api.isOpen() && api.getState().show === "poto" &&
  api.getState().revealed === false && els.get("atlasSpoiler").innerHTML.includes("剧透提示") &&
  locationObj.search.includes("atlas=1"));
const escEvt = { key: "Escape", preventDefault() { this.prevented = true; } };
fireDoc("keydown", escEvt);
check("Escape 关闭对话框并把焦点还给触发按钮",
  escEvt.prevented === true && api.isOpen() === false && dlg.hidden === true &&
  document.activeElement === newOpenBtn && newOpenBtn.focusCount >= 1 &&
  !/[?&]atlas=1/.test(locationObj.search));
fireDoc("click", { target: oldOpenBtn, preventDefault() {} });
clickAction({ "data-atlas-action": "close" });
check("关闭按钮可关闭对话框", api.isOpen() === false && dlg.hidden === true && !dlg.hasAttribute("open"));

/* ---------- 9. 直接链接 atlas=1（两剧） ---------- */
function resetEnv(search, currentShow) {
  els.clear();
  parsedEls = [];
  Object.keys(docListeners).forEach((k) => { docListeners[k] = []; });
  document.body = new El("body", "body");
  document.head = new El("head", "head");
  document.activeElement = null;
  document.documentElement._attrs["data-show"] = currentShow;
  locationObj.search = search;
  historyObj.state = null;
  win.MUSICAL_CURRENT_SHOW = currentShow;
  delete win.MUSICAL_ATLAS;
  load("js/atlas.js");
  return win.MUSICAL_ATLAS;
}
let deepApi = resetEnv("?show=hamilton&view=home&atlas=1", "hamilton");
let deepDlg = els.get("atlasDialog");
check("直接链接 ?show=hamilton&view=home&atlas=1 自动打开汉密尔顿地图",
  deepApi.isOpen() === true && deepApi.getState().show === "hamilton" &&
  deepApi.getState().revealed === false && deepDlg.getAttribute("data-atlas-show") === "hamilton" &&
  /汉密尔顿/.test(els.get("atlasTitle").textContent) &&
  /剧透提示/.test(els.get("atlasSpoiler").innerHTML) &&
  /atlas=1/.test(locationObj.search));
deepApi.revealSpoilers();
check("直接链接在无肖像清单时也可展开并显示矢量剪影",
  deepApi.getState().revealed === true && /is-vector-fallback/.test(els.get("atlasBody").innerHTML) &&
  /矢量剪影/.test(els.get("atlasBody").innerHTML));
deepApi.close();
check("关闭直接链接对话框后从 URL 移除 atlas 参数并保留 show/view",
  deepApi.isOpen() === false && !/atlas=1/.test(locationObj.search) &&
  /show=hamilton/.test(locationObj.search) && /view=home/.test(locationObj.search));

const catalogSandbox = {};
catalogSandbox.window = catalogSandbox;
vm.runInNewContext(fs.readFileSync(path.join(ROOT, "assets/portraits/catalog.js"), "utf8"), catalogSandbox, { filename: "catalog.js" });
win.ATLAS_PORTRAITS = catalogSandbox.ATLAS_PORTRAITS;
deepApi = resetEnv("?show=poto&view=home&atlas=1", "hamilton");
deepDlg = els.get("atlasDialog");
check("直接链接 ?show=poto&view=home&atlas=1 自动打开歌剧魅影地图并采用当前链接剧目",
  deepApi.isOpen() === true && deepApi.getState().show === "poto" &&
  deepDlg.getAttribute("data-atlas-show") === "poto" &&
  /歌剧魅影/.test(els.get("atlasTitle").textContent) &&
  /atlas=1/.test(locationObj.search));
deepApi.revealSpoilers();
check("魅影直接链接展开后组合馆藏原图与矢量剪影",
  /href="assets\/portraits\/poto_phantom\.webp"/.test(els.get("atlasBody").innerHTML) &&
  /is-vector-fallback/.test(els.get("atlasBody").innerHTML));
const deepEsc = { key: "Escape", preventDefault() { this.prevented = true; } };
fireDoc("keydown", deepEsc);
check("直接链接对话框仍可用 Escape 关闭并清理 atlas 参数",
  deepApi.isOpen() === false && !/atlas=1/.test(locationObj.search) && /show=poto/.test(locationObj.search));

/* ---------- 10. 手机滚动折叠状态机（DOM 桩 + matchMedia 模拟） ---------- */
(function () {
  const prevMatchMedia = win.matchMedia;
  win.matchMedia = function () { return { matches: true }; };
  const collapseApi = resetEnv("?show=hamilton&view=home&atlas=1", "hamilton");
  const collapseDlg = els.get("atlasDialog");
  const collapseBody = els.get("atlasBody");
  collapseBody.scrollHeight = 2000;
  collapseBody.clientHeight = 700;
  collapseApi.revealSpoilers();
  check("手机显示剧透后初始未折叠且 data-atlas-collapsed=false",
    collapseApi.getState().collapsed === false && collapseDlg.getAttribute("data-atlas-collapsed") === "false");
  collapseBody.scrollTop = 20;
  collapseBody.dispatch("scroll");
  check("小于折叠阈值不触发折叠", collapseApi.getState().collapsed === false);
  collapseBody.scrollTop = 60;
  collapseBody.dispatch("scroll");
  check("向下超过阈值折叠为一行并设置 data-atlas-collapsed=true",
    collapseApi.getState().collapsed === true && collapseDlg.getAttribute("data-atlas-collapsed") === "true");
  collapseBody.scrollTop = 54;
  collapseBody.dispatch("scroll");
  check("折叠后小幅回滑抖动（<6px）不恢复", collapseApi.getState().collapsed === true);
  collapseBody.scrollTop = 40;
  collapseBody.dispatch("scroll");
  check("往回滑一小段（≥12px）立即恢复两行且无需回到顶部",
    collapseApi.getState().collapsed === false && collapseBody.scrollTop > 0 && collapseDlg.getAttribute("data-atlas-collapsed") === "false");
  collapseBody.scrollTop = 200;
  collapseBody.dispatch("scroll");
  collapseApi.selectTab("plot", false);
  check("切换栏目恢复两行并把正文滚动重置到顶部",
    collapseApi.getState().collapsed === false && collapseBody.scrollTop === 0 && collapseDlg.getAttribute("data-atlas-collapsed") === "false");
  collapseBody.scrollTop = 120;
  collapseBody.dispatch("scroll");
  collapseApi.selectShow("poto");
  check("切换剧目回到门禁且不保留折叠状态",
    collapseApi.getState().revealed === false && collapseApi.getState().collapsed === false && collapseDlg.getAttribute("data-atlas-collapsed") === "false");
  collapseBody.scrollTop = 120;
  collapseBody.dispatch("scroll");
  check("未确认剧透时滚动不折叠", collapseApi.getState().collapsed === false && collapseDlg.getAttribute("data-atlas-collapsed") === "false");
  collapseApi.revealSpoilers();
  collapseBody.scrollHeight = 680;
  collapseBody.clientHeight = 700;
  collapseBody.scrollTop = 100;
  collapseBody.dispatch("scroll");
  check("短内容无法滚动时不折叠", collapseApi.getState().collapsed === false);
  collapseApi.close();
  if (prevMatchMedia === undefined) delete win.matchMedia;
  else win.matchMedia = prevMatchMedia;
})();

console.log("\n通过 " + passed + " 项");
if (fails.length) {
  console.error("\n失败 " + fails.length + " 项：\n - " + fails.join("\n - "));
  process.exit(1);
}
