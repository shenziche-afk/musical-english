/* V5 回归：67 曲学习旅程、自由精读、器乐题、Burn 分层阅读、词表与字数、
 * 旧旅程进度恢复、点击查词、背景栏目标签。运行：node dev/test_v5.js */
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const ROOT = path.join(__dirname, "..");

const fails = [];
let passed = 0;
function check(name, cond, extra) {
  if (!cond) fails.push(name + (extra ? " :: " + extra : ""));
  else { passed++; console.log("ok  " + name); }
}
function load(rel) {
  const p = path.join(ROOT, rel);
  vm.runInThisContext(fs.readFileSync(p, "utf8"), { filename: p });
}
function readJson(rel) {
  return JSON.parse(fs.readFileSync(path.join(ROOT, rel), "utf8"));
}

/* ---------- 1. 67 曲旅程（纯数据层 + journey.js） ---------- */
global.window = {};
load("content/shows.js");
const showDirs = ["hamilton", "poto"];
for (const show of showDirs) {
  const meta = readJson("content/" + show + "/show.json");
  meta.files.filter((f) => /content\//.test(f)).forEach(load);
}
load("content/hamilton-guide.js");
load("content/poto-guide.js");
load("content/burn-readings.js");
load("js/journey.js");

const fakeJourneyEl = { innerHTML: "" };
global.document = { getElementById: (id) => (id === "view-journey" ? fakeJourneyEl : null) };

const jCtx = {
  esc: (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m])),
  shuffle: (a) => a.slice().reverse(),
  save() {}, go() {}, line() {}, cue: () => undefined,
  duration: () => "3:00", pause() {}, play() {}
};
const journey = global.window.makeJourney(jCtx);
const allSongs = Object.values(global.window.MUSICAL_SONGS || {});
check("67 首 pack 全部载入", allSongs.length === 67 && Object.keys(global.window.MUSICAL_SONGS).length === 67, String(allSongs.length));

let renderFails = 0;
for (const song of allSongs) {
  const j = journey.setup(song);
  if (!j || j.words.length < 4) { renderFails++; continue; }
  for (let pos = 0; pos <= 5; pos++) {
    const state = { journey: { [j.key]: pos } };
    try {
      journey.render(song, state);
      const html = fakeJourneyEl.innerHTML;
      const shown = Math.min(pos, 4) + 1;
      if (!html.includes("听前导读 · 第 " + shown + " 步 / 共 5 步")) renderFails++;
      if (!html.includes('data-action="journey-study"')) renderFails++;
      if (!html.includes('data-action="journey-step"')) renderFails++;
    } catch (e) { renderFails++; }
  }
}
check("67 曲 × 5 步均可渲染且含自由精读/步骤按钮", renderFails === 0, String(renderFails));
check("普通曲 5 个步骤标签齐全", ["开幕前", "初听", "选句试读", "挑战", "谢幕"].every((x) => {
  journey.render(global.window.MUSICAL_SONGS["alexander-hamilton"], { journey: {} });
  return fakeJourneyEl.innerHTML.includes(x);
}));

/* 两剧 67 曲：排序词库洗牌、优先不同歌词、防泄题与重听行匹配 */
const allJourney = global.window.makeJourney(jCtx);
const escHtml = jCtx.esc;
let bankFails = 0, focusSameFails = 0, q2LeakFails = 0, replayFails = 0;
for (const song of allSongs) {
  const j = allJourney.setup(song);
  if (!j || j.words.length < 4) { bankFails++; continue; }
  const bankSorted = j.bank.slice().sort().join(" ");
  const wordsSorted = j.words.slice().sort().join(" ");
  if (bankSorted !== wordsSorted || j.bank.join(" ") === j.words.join(" ")) bankFails++;
  const state = { journey: { [j.key]: 3 } };
  if (j.focus) {
    if (!j.orderPick) { focusSameFails++; continue; }
    if (j.orderPick.i === j.focus.i || j.orderPick.tokens.join(" ").toLowerCase() === j.focus.tokens.join(" ").toLowerCase()) focusSameFails++;
    const right = j.options.findIndex((w) => w === j.answer);
    allJourney.handle(song, state, "choose", String(right));
    const html = fakeJourneyEl.innerHTML;
    if (!html.includes("填空已答对") || !html.includes("按演唱顺序还原歌词")) q2LeakFails++;
    if (html.includes('data-action="journey-choose"') || html.includes("听音填空") || html.includes("______")) q2LeakFails++;
    if (html.includes(escHtml(j.focus.text)) || html.includes(escHtml(j.focus.line.zh))) q2LeakFails++;
    if (html.includes(escHtml(j.orderPick.text)) || html.includes(escHtml(j.orderPick.line.zh))) q2LeakFails++;
    const playButtons = html.match(/data-action="play-line" data-n="(\d+)" data-i="(\d+)"/g) || [];
    if (playButtons.length !== 1 || playButtons[0] !== 'data-action="play-line" data-n="' + song.n + '" data-i="' + j.orderPick.i + '"') replayFails++;
  } else {
    const right = j.options.findIndex((w) => w === j.answer);
    allJourney.handle(song, state, "choose", String(right));
    const html = fakeJourneyEl.innerHTML;
    if (!html.includes("答对了") || !html.includes("用英文拼出") || html.includes("两幕之间由乐队演奏的间奏曲")) q2LeakFails++;
    if (html.includes('data-action="journey-choose"') || html.includes('data-action="play-line"')) replayFails++;
  }
}
check("67 曲排序词库均为洗牌且完整保留重复词", bankFails === 0, String(bankFails));
check("67 曲排序题优先使用另一句不同词序歌词", focusSameFails === 0, String(focusSameFails));
check("67 曲填空答对后不渲染上题且不提前泄露排序原文译文", q2LeakFails === 0, String(q2LeakFails));
check("67 曲排序题重听行与排序句一致", replayFails === 0, String(replayFails));

/* Hamilton 1：答错留第一题、答对切第2题、防照抄、重复词撤回、顺序判定 */
const h1Song = global.window.MUSICAL_SONGS["alexander-hamilton"];
const h1Journey = global.window.makeJourney(jCtx);
const h1 = h1Journey.setup(h1Song);
const h1State = { journey: { [h1.key]: 3 } };
check("Hamilton 1 填空句与排序句为不同歌词且非同词序",
  h1.focus && h1.orderPick && h1.orderPick.i !== h1.focus.i &&
  h1.orderPick.tokens.join(" ").toLowerCase() !== h1.focus.tokens.join(" ").toLowerCase(),
  h1.focus && h1.orderPick ? h1.focus.i + " / " + h1.orderPick.i : "missing");
h1Journey.render(h1Song, h1State);
const h1Q1Html = fakeJourneyEl.innerHTML;
check("Hamilton 1 填空第1题显示题干、选项与对应音频",
  h1Q1Html.includes("听音填空") && h1Q1Html.includes("______") &&
  (h1Q1Html.match(/data-action="journey-choose"/g) || []).length === h1.options.length &&
  h1Q1Html.includes('data-action="play-line" data-n="' + h1Song.n + '" data-i="' + h1.focus.i + '"'));
check("Hamilton 1 挑战第1题突出选项，未完成时跳过仅为文字按钮",
  (h1Q1Html.match(/class="j-choice" data-action="journey-choose"/g) || []).length === h1.options.length &&
  /class="link-btn" data-action="journey-step" data-v="4"[^>]*>跳过挑战 · 谢幕/.test(h1Q1Html) &&
  !/class="primary" data-action="journey-step" data-v="4"/.test(h1Q1Html) &&
  (h1Q1Html.match(/class="primary"/g) || []).length === 0);
const h1Wrong = h1.options.findIndex((w) => w !== h1.answer);
h1Journey.handle(h1Song, h1State, "choose", String(h1Wrong));
const h1WrongHtml = fakeJourneyEl.innerHTML;
check("Hamilton 1 填空答错留在第1题且不泄露排序题",
  h1WrongHtml.includes("听音填空") && h1WrongHtml.includes("______") && h1WrongHtml.includes("再试一次") &&
  !h1WrongHtml.includes("填空已答对") && !h1WrongHtml.includes("按演唱顺序还原歌词") &&
  !h1WrongHtml.includes(escHtml(h1.orderPick.text)) && !h1WrongHtml.includes(escHtml(h1.orderPick.line.zh)) &&
  !h1WrongHtml.includes(escHtml(h1.focus.line.zh)));
const h1Right = h1.options.findIndex((w) => w === h1.answer);
h1Journey.handle(h1Song, h1State, "choose", String(h1Right));
const h1Q2Html = fakeJourneyEl.innerHTML;
check("Hamilton 1 填空答对直接切第2题且绝不渲染上题题干/选项/译文",
  h1Q2Html.includes("填空已答对") && h1Q2Html.includes("按演唱顺序还原歌词") &&
  !h1Q2Html.includes('data-action="journey-choose"') && !h1Q2Html.includes("听音填空") &&
  !h1Q2Html.includes("______") && !h1Q2Html.includes(h1.answer) &&
  !h1Q2Html.includes(escHtml(h1.focus.text)) && !h1Q2Html.includes(escHtml(h1.focus.line.zh)) &&
  !h1Q2Html.includes(escHtml(h1.orderPick.text)) && !h1Q2Html.includes(escHtml(h1.orderPick.line.zh)));
const h1Replay = h1Q2Html.match(/data-action="play-line" data-n="(\d+)" data-i="(\d+)"/);
check("Hamilton 1 排序题仅显示排序句对应音频重听",
  !!h1Replay && Number(h1Replay[1]) === h1Song.n && Number(h1Replay[2]) === h1.orderPick.i &&
  Number(h1Replay[2]) !== h1.focus.i);
check("排序未选满时检查顺序为禁用次按钮，下一步仍只是跳过文字",
  /class="ghost-btn" data-action="journey-check" data-v="0" disabled/.test(h1Q2Html) &&
  !/class="primary" data-action="journey-check"/.test(h1Q2Html) &&
  /class="link-btn" data-action="journey-step" data-v="4"[^>]*>跳过挑战 · 谢幕/.test(h1Q2Html) &&
  !/class="primary" data-action="journey-step" data-v="4"/.test(h1Q2Html));

const dupWord = h1.words.find((w, i) => h1.words.indexOf(w) !== i);
const dup1 = dupWord ? h1.bank.findIndex((w) => w === dupWord) : -1;
const dup2 = dupWord ? h1.bank.findIndex((w, i) => i !== dup1 && w === dupWord) : -1;
check("Hamilton 1 排序句含重复词", !!dupWord && dup1 >= 0 && dup2 >= 0);
h1Journey.handle(h1Song, h1State, "pick", String(dup1));
h1Journey.handle(h1Song, h1State, "pick", String(dup2));
h1Journey.handle(h1Song, h1State, "undo", "0");
check("重复词按所选位置撤回而非按词面全删",
  h1.order.length === 1 && h1.order[0] === dup2 &&
  fakeJourneyEl.innerHTML.includes('data-action="journey-undo" data-v="0"'));
h1Journey.handle(h1Song, h1State, "undo", "0");

for (let i = 0; i < h1.bank.length; i++) h1Journey.handle(h1Song, h1State, "pick", String(i));
const h1FullHtml = fakeJourneyEl.innerHTML;
check("选满排序词后检查顺序成为主按钮，下一步仍未突出",
  /class="primary" data-action="journey-check" data-v="0"/.test(h1FullHtml) &&
  !/class="primary" data-action="journey-step"/.test(h1FullHtml) &&
  /class="link-btn" data-action="journey-step" data-v="4"[^>]*>跳过挑战 · 谢幕/.test(h1FullHtml));
h1Journey.handle(h1Song, h1State, "check", "0");
const h1WrongOrderHtml = fakeJourneyEl.innerHTML;
check("Hamilton 1 排序错误不泄露正确顺序与原句译文",
  h1WrongOrderHtml.includes("顺序还差一点") && !h1WrongOrderHtml.includes("顺序正确") &&
  !h1WrongOrderHtml.includes(escHtml(h1.orderPick.text)) && !h1WrongOrderHtml.includes(escHtml(h1.orderPick.line.zh)) &&
  h1WrongOrderHtml.includes("跳过挑战 · 谢幕") &&
  /class="link-btn" data-action="journey-step" data-v="4"[^>]*>跳过挑战 · 谢幕/.test(h1WrongOrderHtml) &&
  !/class="primary" data-action="journey-step"/.test(h1WrongOrderHtml));
for (let i = 0; i < h1.bank.length; i++) h1Journey.handle(h1Song, h1State, "undo", "0");
const usedIdx = new Set();
const h1CorrectIdx = h1.words.map((w) => {
  const idx = h1.bank.findIndex((b, i) => !usedIdx.has(i) && b === w);
  usedIdx.add(idx);
  return idx;
});
h1CorrectIdx.forEach((idx) => h1Journey.handle(h1Song, h1State, "pick", String(idx)));
h1Journey.handle(h1Song, h1State, "check", "0");
const h1RightOrderHtml = fakeJourneyEl.innerHTML;
check("Hamilton 1 排序正确后才显示排序句原文译文并突出下一步谢幕",
  h1RightOrderHtml.includes("顺序正确") &&
  h1RightOrderHtml.includes(escHtml(h1.orderPick.text)) && h1RightOrderHtml.includes(escHtml(h1.orderPick.line.zh)) &&
  !h1RightOrderHtml.includes(escHtml(h1.focus.text)) && !h1RightOrderHtml.includes(escHtml(h1.focus.line.zh)) &&
  h1RightOrderHtml.includes("下一步 · 谢幕") && !h1RightOrderHtml.includes("跳过挑战") &&
  /class="primary" data-action="journey-step" data-v="4"[^>]*>下一步 · 谢幕/.test(h1RightOrderHtml) &&
  (h1RightOrderHtml.match(/class="primary"/g) || []).length === 1);

/* 器乐题：Entr'acte */
const entr = global.window.MUSICAL_SONGS["entr-acte"];
const ej = journey.setup(entr);
check("器乐曲识别为无重点句", ej.focus === undefined && ej.picks.length === 0 && ej.orderPick === undefined);
check("器乐题选项含 entr’acte", ej.options.includes("entr’acte") && ej.answer === "entr’acte", JSON.stringify(ej.options));
const est = { journey: { [ej.key]: 3 } };
journey.render(entr, est);
check("器乐挑战题渲染", fakeJourneyEl.innerHTML.includes("幕间术语") && fakeJourneyEl.innerHTML.includes("两幕之间由乐队演奏的间奏曲"));
const entrRight = ej.options.indexOf("entr’acte");
const entrWrong = ej.options.findIndex((w) => w !== "entr’acte");
journey.handle(entr, est, "choose", String(entrWrong));
check("器乐题答错留在第1题", fakeJourneyEl.innerHTML.includes("幕间术语") && fakeJourneyEl.innerHTML.includes("再试一次") &&
  !fakeJourneyEl.innerHTML.includes("用英文拼出"));
journey.handle(entr, est, "choose", String(entrRight));
check("器乐题答对反馈", fakeJourneyEl.innerHTML.includes("答对了") && fakeJourneyEl.innerHTML.includes("用英文拼出") &&
  !fakeJourneyEl.innerHTML.includes("两幕之间由乐队演奏的间奏曲") && !fakeJourneyEl.innerHTML.includes('data-action="journey-choose"') &&
  !fakeJourneyEl.innerHTML.includes('data-action="play-line"'));
for (let i = 0; i < ej.bank.length; i++) journey.handle(entr, est, "pick", String(i));
journey.handle(entr, est, "check", "0");
check("器乐题排序错误不显示正确结果", fakeJourneyEl.innerHTML.includes("顺序还差一点") && !fakeJourneyEl.innerHTML.includes("顺序正确"));
for (let i = 0; i < ej.bank.length; i++) journey.handle(entr, est, "undo", "0");
const orderIdx = ej.words.map((w) => ej.bank.indexOf(w));
orderIdx.forEach((idx) => journey.handle(entr, est, "pick", String(idx)));
journey.handle(entr, est, "check", "0");
check("器乐题排序判定正确并突出下一步谢幕",
  fakeJourneyEl.innerHTML.includes("顺序正确") &&
  /class="primary" data-action="journey-step" data-v="4"[^>]*>下一步 · 谢幕/.test(fakeJourneyEl.innerHTML) &&
  (fakeJourneyEl.innerHTML.match(/class="primary"/g) || []).length === 1);

/* ---------- 2. 浏览器层模拟（app.js） ---------- */
const store = {};
const localStorage = {
  getItem: (k) => (k in store ? store[k] : null),
  setItem: (k, v) => { store[k] = String(v); },
  removeItem: (k) => { delete store[k]; }
};
const savedState = {
  v: 2, srs: {}, lines: {}, lyrics: {}, bg: {},
  settings: { newPerDay: 12, showZh: false, rate: 1, shadowGap: 2500 },
  journey: { "hamilton/alexander-hamilton": 1 }, daily: {}, recent: {}
};
store["musical-en.v1"] = JSON.stringify(savedState);
store["musical-en.pos"] = JSON.stringify({ "1": 90 });

class ClassList {
  constructor() { this.s = new Set(); }
  add(...c) { c.forEach((x) => this.s.add(x)); }
  remove(...c) { c.forEach((x) => this.s.delete(x)); }
  toggle(c, force) {
    if (force === undefined) this.s.has(c) ? this.s.delete(c) : this.s.add(c);
    else force ? this.s.add(c) : this.s.delete(c);
    return this.s.has(c);
  }
  contains(c) { return this.s.has(c); }
}
class El {
  constructor(id) {
    this.id = id; this.innerHTML = ""; this.textContent = ""; this.value = "";
    this.hidden = false; this.style = {}; this.classList = new ClassList(); this._l = {}; this._attrs = {};
  }
  addEventListener(t, f) { (this._l[t] = this._l[t] || []).push(f); }
  dispatch(t, e) { (this._l[t] || []).forEach((f) => f.call(this, e || {})); }
  setAttribute(k, v) { this._attrs[k] = String(v); }
  getAttribute(k) { return this._attrs[k] === undefined ? null : this._attrs[k]; }
  querySelector() { return null; }
  querySelectorAll() { return []; }
  closest() { return null; }
  appendChild() {}
  removeChild() {}
  click() { this.dispatch("click", { target: this }); }
  scrollIntoView() {}
  matches() { return false; }
  focus() {}
  blur() {}
}
const els = new Map();
const el = (id) => {
  if (!els.has(id)) els.set(id, new El(id));
  return els.get(id);
};
const docListeners = { click: [], input: [], change: [], keydown: [] };
const document = {
  documentElement: { setAttribute() {}, style: { setProperty() {} } },
  getElementById: el,
  querySelector: () => null,
  querySelectorAll: () => [],
  createElement: () => Object.assign(new El("created"), { appendChild() {}, removeChild() {}, remove() {} }),
  addEventListener: (t, f) => { (docListeners[t] = docListeners[t] || []).push(f); },
  body: new El("body"),
  activeElement: null,
  head: new El("head")
};
class FakeAudio {
  constructor() {
    this.paused = true; this.duration = 0; this.currentTime = 0; this.playbackRate = 1;
    this.src = ""; this.style = {}; this._l = {}; this.readyState = 0;
    FakeAudio.instances.push(this);
  }
  addEventListener(t, f) { (this._l[t] = this._l[t] || []).push(f); }
  dispatch(t, e) { (this._l[t] || []).slice().forEach((f) => f.call(this, e || {})); }
  setAttribute() {}
  getAttribute() { return null; }
  removeEventListener(t, f) { this._l[t] = (this._l[t] || []).filter((x) => x !== f); }
  play() { this.paused = false; return Promise.resolve(); }
  pause() { this.paused = true; }
  load() {}
}
FakeAudio.instances = [];
const win = {
  scrollTo() {}, addEventListener() {}, removeEventListener() {},
  MUSICAL_SONGS: global.window.MUSICAL_SONGS,
  MUSICAL_TRACKS: {}, MUSICAL_LYRICS: {}, MUSICAL_TIMES: {},
  HAM_BG_TAGS: global.window.HAM_BG_TAGS,
  POTO_BG_TAGS: global.window.POTO_BG_TAGS,
  BURN_READINGS: global.window.BURN_READINGS,
  MUSICAL_CURRENT_SHOW: "hamilton"
};
global.window = win;
global.document = document;
global.localStorage = localStorage;
global.location = { protocol: "http:", href: "http://127.0.0.1:8765/", pathname: "/", search: "" };
global.history = { replaceState() {}, pushState() {} };
global.Audio = FakeAudio;
global.confirm = () => false;
global.setTimeout = (fn) => 0;
global.clearTimeout = () => {};
global.setInterval = () => 0;
global.clearInterval = () => {};
global.URL = { createObjectURL: () => "blob:x", revokeObjectURL() {} };
global.Blob = function () {};
global.FileReader = function () {};

load("js/core.js");
load("content/shows.js");
win.MUSICAL_CURRENT_SHOW = "hamilton";
readJson("content/hamilton/show.json").files.forEach(load);
load("js/journey.js");
load("js/app.js");

function act(action, attrs) {
  const btn = {
    getAttribute: (k) => (k === "data-action" ? action : attrs && attrs[k] !== undefined ? attrs[k] : null)
  };
  docListeners.click.forEach((f) => f({ target: { closest: (s) => (s === "[data-action]" ? btn : null) } }));
}
const plain = (s) => String(s || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");

/* 首页主次入口 + 旧导读进度恢复 + 导读进入正文精读 + 主线跳转 */
const h1Pack = win.MUSICAL_SONGS["alexander-hamilton"];
const h1Lines = h1Pack.sections.reduce((sum, sec) => sum + sec.lines.length, 0);
const indexSrc = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
const subNav = [...indexSrc.matchAll(/<button class="([^"]*subtab[^"]*)" data-sub="([^"]+)"[^>]*>([\s\S]*?)<\/button>/g)]
  .map((m) => ({ cls: m[1], sub: m[2], label: m[3].replace(/<[^>]+>/g, "").trim() }));
check("曲内导航顺序统一为导读/正文/背景/复习，短语以分隔线保留在末尾",
  subNav.map((x) => x.label).join(",") === "导读,正文,背景,复习,短语" &&
  subNav.map((x) => x.sub).join(",") === "journey,study,story,review,phrases" &&
  subNav[4].cls.includes("subtab-aux"));
function subClick(sub) {
  const target = { closest: (s) => (s === ".subtab" ? { getAttribute: (k) => (k === "data-sub" ? sub : null) } : null) };
  el("subtabs").dispatch("click", { target });
}
act("tab", { "data-view": "home" });
const homeHtml = el("view-home").innerHTML;
check("首页主按钮为听前导读，次按钮为正文精读并保留进度与选曲",
  /class="primary" data-action="open-journey" data-n="1"[^>]*>\s*听前导读 →/.test(homeHtml) &&
  /class="ghost-btn" data-action="open-song" data-n="1"[^>]*>\s*正文精读/.test(homeHtml) &&
  homeHtml.includes('class="bill-flow">导读 → 正文 → 背景 → 复习') &&
  homeHtml.includes('id="homeSongSelect"') && homeHtml.includes("已学 0 / " + h1Lines + " 行"),
  homeHtml.slice(homeHtml.indexOf("bill-actions"), homeHtml.indexOf("bill-actions") + 500));
act("open-journey", { "data-n": "1" });
const introHtml = el("view-journey").innerHTML;
check("旧进度恢复到初听，次按钮播放、主按钮下一步选句试读",
  introHtml.includes("听前导读 · 第 2 步 / 共 5 步") && introHtml.includes("先听一遍") &&
  /class="primary" data-action="journey-step" data-v="2"[^>]*>下一步 · 选句试读/.test(introHtml) &&
  /class="ghost-btn j-secondary" data-action="journey-start"/.test(introHtml) &&
  /class="link-btn" data-action="journey-study"/.test(introHtml) &&
  !introHtml.includes("进入正文精读 · 共") &&
  !introHtml.includes("可选引子") && !introHtml.includes("随时"));
act("journey-step", { "data-v": "0" });
const intro0 = el("view-journey").innerHTML;
check("开幕前仅下一步初听为唯一主按钮，并保留页脚正文与返回首页入口",
  intro0.includes("听前导读 · 第 1 步 / 共 5 步") &&
  /class="primary" data-action="journey-step" data-v="1"[^>]*>下一步 · 初听/.test(intro0) &&
  (intro0.match(/class="primary"/g) || []).length === 1 &&
  !intro0.includes("进入正文精读 · 共") &&
  /class="link-btn" data-action="journey-study"/.test(intro0) &&
  intro0.includes('data-action="journey-home"') &&
  !intro0.includes("可选引子") && !intro0.includes("随时"));
act("journey-step", { "data-v": "2" });
const trialHtml = el("view-journey").innerHTML;
check("选句试读唯一主按钮为下一步挑战",
  trialHtml.includes("听前导读 · 第 3 步 / 共 5 步") &&
  /class="primary" data-action="journey-step" data-v="3"[^>]*>下一步 · 挑战/.test(trialHtml) &&
  (trialHtml.match(/class="primary"/g) || []).length === 1 &&
  /class="link-btn" data-action="journey-study"/.test(trialHtml));
act("journey-step", { "data-v": "4" });
const endHtml = el("view-journey").innerHTML;
check("谢幕以进入正文精读为主按钮，不再直接导流复习",
  endHtml.includes("听前导读 · 第 5 步 / 共 5 步") &&
  new RegExp('class="primary" data-action="journey-study"[^>]*>进入正文精读 · 共 ' + h1Lines + ' 行').test(endHtml) &&
  (endHtml.match(/class="primary"/g) || []).length === 1 &&
  !endHtml.includes('data-action="journey-review"') &&
  !endHtml.includes("去本曲复习"));
act("journey-step", { "data-v": "1" });
const au = FakeAudio.instances[0];
au.currentTime = 90;
au.readyState = 0;
act("journey-start", { "data-v": "0" });
check("初听从 0 开始而不沿用旧进度", au.currentTime === 0 && au.paused === false, String(au.currentTime));
au.dispatch("loadedmetadata");
check("初听元数据加载后仍从 0 开始", au.currentTime === 0, String(au.currentTime));
act("journey-study", { "data-v": "0" });
check("导读页脚正文链接进入正文精读视图", plain(el("view-study").innerHTML).includes("How does a bastard") && el("view-study").classList.contains("is-active"));
const h1StudyHtml = el("view-study").innerHTML;
check("正文末尾主入口为阅读背景，下一首降为次要入口",
  h1StudyHtml.includes("下一步 · 阅读背景") &&
  /class="primary" data-action="tab" data-view="story"/.test(h1StudyHtml) &&
  !/class="primary[^"]*" data-action="next-song"/.test(h1StudyHtml) &&
  h1StudyHtml.includes('class="link-btn next-song-aux" data-action="next-song"'));
subClick("story");
check("背景末尾主入口进入本曲复习",
  el("view-story").classList.contains("is-active") &&
  /class="primary" data-action="tab" data-view="review"[^>]*>下一步 · 本曲复习/.test(el("view-story").innerHTML));
subClick("review");
check("四步主线可跳到复习", el("view-review").classList.contains("is-active") && el("view-review").innerHTML.includes("复习"));
subClick("journey");
check("四步主线可回到导读", el("view-journey").classList.contains("is-active"));
subClick("study");
check("四步主线可回到正文", el("view-study").classList.contains("is-active"));
subClick("phrases");
check("短语辅助入口仍可进入", el("view-phrases").classList.contains("is-active") && el("view-phrases").innerHTML.includes("短语库"));
subClick("study");
act("master", { "data-id": "l1" });
act("tab", { "data-view": "home" });
const homeProgressHtml = el("view-home").innerHTML;
check("有已学进度时首页仍以导读为主、次按钮改继续精读",
  /class="primary" data-action="open-journey" data-n="1"[^>]*>\s*听前导读 →/.test(homeProgressHtml) &&
  /class="ghost-btn" data-action="open-song" data-n="1"[^>]*>\s*继续精读/.test(homeProgressHtml) &&
  homeProgressHtml.includes("已学 1 / " + h1Lines + " 行") &&
  homeProgressHtml.includes('id="homeSongSelect"'));
act("open-song", { "data-n": "1" });

/* Burn 三层阅读 */
act("open-song", { "data-n": "38" });
act("tab", { "data-view": "story" });
check("Burn 默认显示原有故事", el("view-story").innerHTML.includes("Who He Was") === false && el("view-story").innerHTML.includes("那些信件") && !el("view-story").innerHTML.includes("伊莱莎为什么伤心"));
act("burn-level", { "data-level": "B1" });
const b1Html = el("view-story").innerHTML;
check("Burn B1 切换只显示 B1", b1Html.includes("伊莱莎为什么伤心") && b1Html.includes('data-card="burn-b1"') && !b1Html.includes('data-card="burn-b2"'));
check("分层阅读词表带可点击查词标记", (b1Html.match(/class="w"/g) || []).length >= 5 && b1Html.includes("data-tip="));
const wordTarget = { classList: new ClassList(), focus() {}, blur() {} };
wordTarget.closest = (s) => (s === ".w" ? wordTarget : null);
docListeners.click.forEach((f) => f({ target: wordTarget }));
check("点击分层阅读生词可打开释义", wordTarget.classList.contains("is-open"));
docListeners.click.forEach((f) => f({ target: { closest: (s) => (s === ".w" ? wordTarget : null) } }));
check("再次点击可关闭释义", !wordTarget.classList.contains("is-open"));

const burnState = () => JSON.parse(store["musical-en.v1"]);
const optionOf = (html, card, q, o) => html.includes('data-action="bg-answer" data-card="' + card + '" data-q="' + q + '" data-o="' + o + '"');
check("B1 题目按钮存在", optionOf(b1Html, "burn-b1", 0, 0));
act("bg-answer", { "data-card": "burn-b1", "data-q": "0", "data-o": "0" });
check("B1 答案单独保存", burnState().bg["burn:burn-b1:0"] === 0 && burnState().bg["burn:burn-b2:0"] === undefined);
act("burn-level", { "data-level": "B2" });
const b2Html = el("view-story").innerHTML;
check("Burn B2 只显示 B2 且无 B1 答案串入", b2Html.includes('data-card="burn-b2"') && !b2Html.includes('data-card="burn-b1"') && burnState().bg["burn:burn-b2:0"] === undefined);
act("bg-answer", { "data-card": "burn-b2", "data-q": "0", "data-o": "2" });
check("B2 答案不覆盖 B1", burnState().bg["burn:burn-b2:0"] === 2 && burnState().bg["burn:burn-b1:0"] === 0);
act("burn-level", { "data-level": "B1" });
check("切回 B1 保留 B1 自身作答", el("view-story").innerHTML.includes("bq-exp") && burnState().bg["burn:burn-b1:0"] === 0);

/* 三篇字数、词表与等级 */
const levels = win.BURN_READINGS.map((b) => b.level);
check("Burn 分层阅读含 B1/B2/C1 三篇", levels.join(",") === "B1,B2,C1" && win.BURN_READINGS.length === 3);
const wordCount = (b) => ((b.bodyEn || "").match(/[A-Za-zÀ-ÿ0-9]+(?:[’'-][A-Za-zÀ-ÿ0-9]+)*/g) || []).length;
check("Burn 三篇字数", wordCount(win.BURN_READINGS[0]) === 117 && wordCount(win.BURN_READINGS[1]) === 221 && wordCount(win.BURN_READINGS[2]) === 448,
  win.BURN_READINGS.map(wordCount).join(","));
check("Burn 三篇词表与中文导读", win.BURN_READINGS.every((b) => b.glossary.length >= 5 && b.body && b.body.length > 20 && b.quiz.length === 2));
for (const b of win.BURN_READINGS) {
  const plainBody = plain("<p>" + b.bodyEn + "</p>").toLowerCase();
  const missing = b.glossary.filter((g) => {
    const w = g.w.toLowerCase();
    return !plainBody.includes(w);
  });
  check(b.level + " 词表词条均可在正文查到", missing.length === 0, missing.map((x) => x.w).join(","));
}

/* 五个固定栏目标签，各至少 2 篇，未分类保持原标签 */
const FIVE = ["历史与舞台", "原著与改编", "一句歌词的诞生", "走进档案馆", "人物的另一面"];
const tagCounts = {};
const allTagged = [];
for (const mapName of ["HAM_BG_TAGS", "POTO_BG_TAGS"]) {
  const map = win[mapName] || {};
  for (const key of Object.keys(map)) {
    const [packId, bgId] = key.split("/");
    const pack = win.MUSICAL_SONGS[packId];
    const bg = pack && (pack.background || []).find((x) => x.id === bgId);
    if (!bg) fails.push("标签指向不存在的背景：" + mapName + "/" + key);
    for (const t of map[key]) {
      tagCounts[t] = (tagCounts[t] || 0) + 1;
      allTagged.push(t);
    }
  }
}
check("五个固定栏目标签各至少 2 篇", FIVE.every((t) => (tagCounts[t] || 0) >= 2), JSON.stringify(tagCounts));
check("标签只使用五个固定名称", allTagged.every((t) => FIVE.includes(t)));
act("open-song", { "data-n": "9" });
act("tab", { "data-view": "story" });
const taggedHtml = el("view-story").innerHTML;
check("已分类背景显示栏目标签", taggedHtml.includes("历史与舞台") && taggedHtml.includes('class="bg-tag"'));
act("open-song", { "data-n": "1" });
act("tab", { "data-view": "story" });
const untaggedHtml = el("view-story").innerHTML;
check("未分类背景保留原标签", untaggedHtml.includes("历史故事") && !untaggedHtml.includes('class="bg-tag"'));

/* ---------- 3. 第二剧目 Phantom：四步主线、进度与短语入口 ---------- */
(function () {
  const sbStore = {};
  const sbLS = {
    getItem: (k) => (k in sbStore ? sbStore[k] : null),
    setItem: (k, v) => { sbStore[k] = String(v); },
    removeItem: (k) => { delete sbStore[k]; }
  };
  sbStore["musical-en.v1"] = JSON.stringify({
    v: 2, srs: {}, lyrics: {}, bg: {},
    lines: { "prologue:l1": { mastered: true, ts: Date.now() } },
    settings: { newPerDay: 12, showZh: false, rate: 1, shadowGap: 2500 },
    journey: {}, daily: {}, recent: { "prologue": Date.now() }
  });
  const sbEls = new Map();
  const sbEl = (id) => {
    if (!sbEls.has(id)) sbEls.set(id, new El(id));
    return sbEls.get(id);
  };
  const sbDocListeners = { click: [], input: [], change: [], keydown: [] };
  const sbDocument = {
    documentElement: { setAttribute() {}, style: { setProperty() {} }, scrollTop: 0 },
    getElementById: sbEl,
    querySelector: () => null,
    querySelectorAll: () => [],
    createElement: () => Object.assign(new El("created"), { appendChild() {}, removeChild() {}, remove() {} }),
    addEventListener: (t, f) => { (sbDocListeners[t] = sbDocListeners[t] || []).push(f); },
    body: new El("body"),
    activeElement: null,
    head: new El("head")
  };
  const sb = {
    console, JSON, Math, Date, Object, Array, String, Number, Boolean, RegExp, Set, Map, Error,
    parseInt, parseFloat, isNaN, encodeURIComponent, decodeURIComponent,
    URLSearchParams, URL: { createObjectURL: () => "blob:x", revokeObjectURL() {} },
    Blob: function () {}, FileReader: function () {}, confirm: () => false,
    localStorage: sbLS, document: sbDocument,
    location: { protocol: "http:", href: "http://127.0.0.1:8765/", pathname: "/", search: "" },
    history: { replaceState() {}, pushState() {} },
    navigator: { userAgent: "", maxTouchPoints: 0 },
    scrollTo() {}, scrollY: 0, addEventListener() {}, removeEventListener() {},
    setTimeout: () => 0, clearTimeout() {}, setInterval: () => 0, clearInterval() {},
    Audio: FakeAudio
  };
  sb.window = sb;
  vm.createContext(sb);
  const runIn = (rel) => vm.runInContext(fs.readFileSync(path.join(ROOT, rel), "utf8"), sb, { filename: rel });
  runIn("js/core.js");
  runIn("content/shows.js");
  sb.MUSICAL_CURRENT_SHOW = "poto";
  readJson("content/poto/show.json").files.forEach(runIn);
  runIn("js/journey.js");
  runIn("js/app.js");
  const sbAct = (action, attrs) => {
    const btn = { getAttribute: (k) => (k === "data-action" ? action : attrs && attrs[k] !== undefined ? attrs[k] : null) };
    sbDocListeners.click.forEach((f) => f({ target: { closest: (s) => (s === "[data-action]" ? btn : null) } }));
  };
  const sbSub = (sub) => {
    const target = { closest: (s) => (s === ".subtab" ? { getAttribute: (k) => (k === "data-sub" ? sub : null) } : null) };
    sbEl("subtabs").dispatch("click", { target });
  };
  const potoPack = sb.MUSICAL_SONGS["prologue"];
  const potoLines = potoPack.sections.reduce((sum, sec) => sum + sec.lines.length, 0);
  const potoHome = sbEl("view-home").innerHTML;
  check("Phantom 首页同样以导读为主、有进度显示继续精读",
    /class="primary" data-action="open-journey" data-n="1"[^>]*>\s*听前导读 →/.test(potoHome) &&
    /class="ghost-btn" data-action="open-song" data-n="1"[^>]*>\s*继续精读/.test(potoHome) &&
    potoHome.includes("已学 1 / " + potoLines + " 行") &&
    potoHome.includes("导读 → 正文 → 背景 → 复习"));
  sbAct("open-journey", { "data-n": "1" });
  const potoIntro = sbEl("view-journey").innerHTML;
  check("Phantom 导读按序号引导，开幕前主按钮为下一步初听",
    potoIntro.includes("听前导读 · 第 1 步 / 共 5 步") &&
    /class="primary" data-action="journey-step" data-v="1"[^>]*>下一步 · 初听/.test(potoIntro) &&
    (potoIntro.match(/class="primary"/g) || []).length === 1 &&
    /class="link-btn" data-action="journey-study"/.test(potoIntro) &&
    !potoIntro.includes("进入正文精读 · 共"));
  sbAct("journey-step", { "data-v": "4" });
  const potoEnd = sbEl("view-journey").innerHTML;
  check("Phantom 谢幕主按钮进入正文并标注本曲行数",
    new RegExp('class="primary" data-action="journey-study"[^>]*>进入正文精读 · 共 ' + potoLines + ' 行').test(potoEnd) &&
    (potoEnd.match(/class="primary"/g) || []).length === 1);
  sbAct("journey-study", { "data-v": "0" });
  check("Phantom 导读可进入正文且正文末尾接背景",
    sbEl("view-study").classList.contains("is-active") &&
    sbEl("view-study").innerHTML.includes("下一步 · 阅读背景"));
  sbSub("story");
  check("Phantom 正文可跳到背景且背景末尾接复习",
    sbEl("view-story").classList.contains("is-active") &&
    sbEl("view-story").innerHTML.includes("下一步 · 本曲复习"));
  sbSub("review");
  check("Phantom 背景可跳到本曲复习", sbEl("view-review").classList.contains("is-active"));
  sbSub("journey");
  check("Phantom 可回到导读", sbEl("view-journey").classList.contains("is-active"));
  sbSub("study");
  check("Phantom 可回到正文", sbEl("view-study").classList.contains("is-active"));
  sbSub("phrases");
  check("Phantom 短语辅助入口可进入", sbEl("view-phrases").classList.contains("is-active") && sbEl("view-phrases").innerHTML.includes("短语库"));
})();

console.log("\n通过 " + passed + " 项");
if (fails.length) {
  console.error("\n失败 " + fails.length + " 项：\n - " + fails.join("\n - "));
  process.exit(1);
}
