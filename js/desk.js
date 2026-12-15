/* 剧读 · 学习工具：双剧歌词/词汇短语搜索、跨曲同词、难句收藏、生词本与备份 */
(function () {
  "use strict";

  var FALLBACK_SHOWS = {
    hamilton: { zh: "汉密尔顿", title: "Hamilton" },
    poto: { zh: "歌剧魅影", title: "The Phantom of the Opera" }
  };
  var indexState = { src: null, lines: [], terms: [], termMap: {}, lineMap: {}, trackCount: 0 };
  var indexLoading = false;
  var indexFailed = false;

  function esc(s) {
    if (window.ME && typeof window.ME.esc === "function") return window.ME.esc(s);
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (m) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m];
    });
  }

  function pad2(n) {
    return String(n).padStart(2, "0");
  }

  function todayKey() {
    if (window.ME && typeof window.ME.todayKey === "function") return window.ME.todayKey();
    var d = new Date();
    return d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate());
  }

  function normKey(s) {
    return String(s == null ? "" : s)
      .toLowerCase()
      .replace(/[\u2018\u2019`]/g, "'")
      .replace(/\s+/g, " ")
      .trim();
  }

  function searchNorm(s) {
    return String(s == null ? "" : s)
      .toLowerCase()
      .replace(/[\u2018\u2019`]/g, "'")
      .replace(/[\u201c\u201d]/g, '"')
      .replace(/[^a-z0-9'\u4e00-\u9fff]+/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function showMeta(id) {
    var list = (window.MUSICAL_SHOWS || []);
    for (var i = 0; i < list.length; i++) {
      if (list[i] && list[i].id === id) {
        var fb = FALLBACK_SHOWS[id];
        return {
          id: id,
          zh: fb ? fb.zh : (list[i].title || id),
          title: list[i].title || (fb ? fb.title : id)
        };
      }
    }
    var f = FALLBACK_SHOWS[id];
    return { id: id, zh: f ? f.zh : String(id || ""), title: f ? f.title : String(id || "") };
  }

  function showShort(id) {
    return showMeta(id).zh;
  }

  function showFull(id) {
    var m = showMeta(id);
    return m.title && m.title !== m.zh ? m.zh + " · " + m.title : m.zh;
  }

  function lineKey(show, n, lineId) {
    var num = Number(n);
    if (!isFinite(num)) num = 0;
    return String(show || "") + ":" + String(num) + ":" + String(lineId || "");
  }

  function buildIndex(src) {
    var lines = [];
    var terms = [];
    var termMap = {};
    var lineMap = {};
    var trackCount = 0;
    if (!Array.isArray(src)) src = [];
    for (var ti = 0; ti < src.length; ti++) {
      var track = src[ti];
      if (!Array.isArray(track)) continue;
      trackCount++;
      var show = String(track[0] || "");
      var n = Number(track[1]) || 0;
      var title = String(track[2] || "");
      var ls = Array.isArray(track[3]) ? track[3] : [];
      for (var li = 0; li < ls.length; li++) {
        var raw = ls[li];
        if (!Array.isArray(raw)) continue;
        var lineId = String(raw[0] || "");
        var text = String(raw[1] || "");
        var zh = String(raw[2] == null ? "" : raw[2]);
        var items = Array.isArray(raw[3]) ? raw[3] : [];
        var line = {
          show: show,
          n: n,
          title: title,
          lineId: lineId,
          text: text,
          zh: zh,
          _enLower: text.toLowerCase(),
          _enNorm: searchNorm(text),
          _zhLower: zh.toLowerCase(),
          _zhNorm: searchNorm(zh)
        };
        lines.push(line);
        lineMap[lineKey(show, n, lineId)] = line;
        for (var ii = 0; ii < items.length; ii++) {
          var it = items[ii];
          if (!Array.isArray(it) || !it[0]) continue;
          var term = String(it[0]);
          var termZh = String(it[1] == null ? "" : it[1]);
          var key = normKey(term);
          if (!key) continue;
          var rec = termMap[key];
          if (!rec) {
            rec = {
              key: key,
              term: term,
              zh: termZh,
              type: /\s/.test(term.trim()) ? "phrase" : "word",
              occurrences: [],
              _occKeys: {},
              songs: {},
              shows: {},
              _termLower: term.toLowerCase(),
              _termNorm: searchNorm(term),
              _zhLower: termZh.toLowerCase(),
              _zhNorm: searchNorm(termZh)
            };
            termMap[key] = rec;
            terms.push(rec);
          } else {
            if (!rec.zh && termZh) {
              rec.zh = termZh;
              rec._zhLower = termZh.toLowerCase();
              rec._zhNorm = searchNorm(termZh);
            }
            if (/\s/.test(term.trim())) rec.type = "phrase";
          }
          var occKey = lineKey(show, n, lineId);
          rec.shows[show] = true;
          rec.songs[show + ":" + n] = { show: show, n: n, title: title };
          if (!rec._occKeys[occKey]) {
            rec._occKeys[occKey] = true;
            rec.occurrences.push(line);
          }
        }
      }
    }
    indexState = {
      src: src,
      lines: lines,
      terms: terms,
      termMap: termMap,
      lineMap: lineMap,
      trackCount: trackCount
    };
    return indexState;
  }

  function getIndex() {
    var src = window.songIndex;
    if (src && indexState.src === src && indexState.lines.length) return indexState;
    if (src) return buildIndex(src);
    loadSearchData();
    return null;
  }

  function loadSearchData() {
    if (indexLoading || indexFailed) return;
    if (typeof document === "undefined" || !document.createElement) return;
    indexLoading = true;
    try {
      var s = document.createElement("script");
      s.src = "js/search-data.js";
      s.async = true;
      s.onload = function () {
        indexLoading = false;
        if (window.songIndex) {
          indexFailed = false;
          buildIndex(window.songIndex);
        }
        if (typeof window.__deskRenderAll === "function") window.__deskRenderAll();
      };
      s.onerror = function () {
        indexLoading = false;
        indexFailed = true;
        if (typeof window.__deskRenderAll === "function") window.__deskRenderAll();
      };
      var host = document.head || document.body || document.documentElement;
      if (host && host.appendChild) host.appendChild(s);
    } catch (e) {
      indexLoading = false;
      indexFailed = true;
    }
  }

  function searchLines(query) {
    var idx = getIndex();
    if (!idx) return null;
    var lower = String(query || "").trim().toLowerCase();
    var sn = searchNorm(query);
    if (!lower) return [];
    var out = [];
    for (var i = 0; i < idx.lines.length; i++) {
      var l = idx.lines[i];
      var hit = l._enLower.indexOf(lower) >= 0 || l._zhLower.indexOf(lower) >= 0;
      if (!hit && sn) hit = l._enNorm.indexOf(sn) >= 0 || l._zhNorm.indexOf(sn) >= 0;
      if (hit) out.push(l);
    }
    return out;
  }

  function searchTerms(query) {
    var idx = getIndex();
    if (!idx) return null;
    var lower = String(query || "").trim().toLowerCase();
    var sn = searchNorm(query);
    if (!lower) return [];
    var out = [];
    for (var i = 0; i < idx.terms.length; i++) {
      var t = idx.terms[i];
      var hit = t._termLower.indexOf(lower) >= 0 || t._zhLower.indexOf(lower) >= 0;
      if (!hit && sn) hit = t._termNorm.indexOf(sn) >= 0 || t._zhNorm.indexOf(sn) >= 0;
      if (hit) out.push(t);
    }
    out.sort(function (a, b) {
      var ar = a._termLower === lower ? 0 : a._termLower.indexOf(lower) === 0 ? 1 : 2;
      var br = b._termLower === lower ? 0 : b._termLower.indexOf(lower) === 0 ? 1 : 2;
      if (ar !== br) return ar - br;
      if (a.term.length !== b.term.length) return a.term.length - b.term.length;
      return a.term < b.term ? -1 : a.term > b.term ? 1 : 0;
    });
    return out;
  }

  window.makeDesk = function (getState, showId, opts) {
    var options = opts || {};
    var currentShow = showId || "";
    var activeTab = "search";
    var query = "";
    var limits = { lines: 60, terms: 40 };
    var dialogEl = null;
    var openFlag = false;
    var bound = false;

    function now() {
      return Date.now();
    }

    function ensureShelf() {
      var st = getState && getState();
      if (!st || typeof st !== "object") return { favorites: {}, words: {} };
      if (!st.shelf || typeof st.shelf !== "object" || Array.isArray(st.shelf)) st.shelf = {};
      var shelf = st.shelf;
      if (!shelf.favorites || typeof shelf.favorites !== "object" || Array.isArray(shelf.favorites)) {
        shelf.favorites =
          shelf.favs && typeof shelf.favs === "object" && !Array.isArray(shelf.favs) ? shelf.favs : {};
      }
      if (!shelf.words || typeof shelf.words !== "object" || Array.isArray(shelf.words)) {
        shelf.words =
          shelf.vocab && typeof shelf.vocab === "object" && !Array.isArray(shelf.vocab) ? shelf.vocab : {};
      }
      return shelf;
    }

    function persist() {
      var st = getState && getState();
      if (!st) return false;
      if (window.ME && typeof window.ME.saveState === "function") return window.ME.saveState(st);
      try {
        localStorage.setItem("musical-en.v1", JSON.stringify(st));
        return true;
      } catch (e) {
        return false;
      }
    }

    function notify(msg) {
      if (options && typeof options.toast === "function") {
        options.toast(msg);
        return;
      }
      if (typeof document === "undefined" || !document.getElementById) return;
      var t = document.getElementById("toast");
      if (!t) return;
      t.textContent = msg;
      if (t.classList) t.classList.add("is-show");
      setTimeout(function () {
        if (t.classList) t.classList.remove("is-show");
      }, 1900);
    }

    function lookupLine(show, n, lineId) {
      var idx = getIndex();
      if (!idx) return null;
      return idx.lineMap[lineKey(show, n, lineId)] || null;
    }

    function lookupTerm(term) {
      var idx = getIndex();
      if (!idx) return null;
      return idx.termMap[normKey(term)] || null;
    }

    function normalizeFavInput(payload, n, lineId) {
      if (!payload || typeof payload !== "object") {
        payload = { show: payload || currentShow, n: n, lineId: lineId };
      }
      var show = String(payload.show || payload.showId || currentShow || "");
      var num = Number(payload.n != null ? payload.n : payload.trackNo);
      if (!isFinite(num)) num = 0;
      var lid = String(payload.lineId || payload.line || payload.id || "");
      return {
        show: show,
        n: num,
        lineId: lid,
        title: payload.title || "",
        text: payload.text || "",
        zh: payload.zh || "",
        note: payload.note || ""
      };
    }

    function isFavorite(show, n, lineId) {
      var shelf = ensureShelf();
      return !!shelf.favorites[lineKey(show, n, lineId)];
    }

    function toggleFavorite(payload, n, lineId) {
      var p = normalizeFavInput(payload, n, lineId);
      if (!p.show || !p.lineId) return false;
      var shelf = ensureShelf();
      var key = lineKey(p.show, p.n, p.lineId);
      if (shelf.favorites[key]) {
        delete shelf.favorites[key];
        persist();
        notify("已取消收藏难句");
        return false;
      }
      var info = lookupLine(p.show, p.n, p.lineId);
      shelf.favorites[key] = {
        key: key,
        show: p.show,
        n: p.n,
        title: p.title || (info && info.title) || "",
        lineId: p.lineId,
        text: p.text || (info && info.text) || "",
        zh: p.zh || (info && info.zh) || "",
        note: p.note || "",
        ts: now()
      };
      persist();
      notify("已收藏难句");
      return true;
    }

    function removeFavorite(show, n, lineId) {
      var p = normalizeFavInput(
        typeof show === "object" ? show : { show: show, n: n, lineId: lineId }
      );
      var shelf = ensureShelf();
      var key = lineKey(p.show, p.n, p.lineId);
      if (!shelf.favorites[key]) return false;
      delete shelf.favorites[key];
      persist();
      notify("已取消收藏难句");
      return true;
    }

    function listFavorites() {
      var shelf = ensureShelf();
      return Object.keys(shelf.favorites)
        .map(function (k) { return shelf.favorites[k]; })
        .filter(function (x) { return x && typeof x === "object"; })
        .sort(function (a, b) { return (b.ts || 0) - (a.ts || 0); });
    }

    function isInWordbook(term) {
      if (!term) return false;
      var shelf = ensureShelf();
      return !!shelf.words[normKey(term)];
    }

    function addWord(input, zhArg, extraArg) {
      if (typeof input === "string") {
        var extra = extraArg || {};
        input = Object.assign({}, extra, { w: input, zh: zhArg != null ? zhArg : extra.zh });
      }
      var p = input || {};
      var term = String(p.w || p.word || p.term || p.p || p.phrase || "").trim();
      if (!term) return null;
      var key = normKey(term);
      if (!key) return null;
      var shelf = ensureShelf();
      if (shelf.words[key]) return shelf.words[key];
      var info = lookupTerm(key);
      var rec = {
        key: key,
        w: term,
        term: term,
        zh: String(p.zh || (info && info.zh) || ""),
        type: p.type || (info && info.type) || (/\s/.test(term) ? "phrase" : "word"),
        show: String(p.show || p.showId || currentShow || ""),
        n: Number(p.n != null ? p.n : 0) || 0,
        title: String(p.title || ""),
        lineId: String(p.lineId || p.line || ""),
        lineText: String(p.lineText || p.text || ""),
        lineZh: String(p.lineZh || p.lineTranslation || ""),
        ts: now()
      };
      if (info && info.occurrences && info.occurrences.length) {
        var occ = info.occurrences[0];
        if (!rec.show) rec.show = occ.show;
        if (!rec.n) rec.n = occ.n;
        if (!rec.title) rec.title = occ.title;
        if (!rec.lineId) rec.lineId = occ.lineId;
        if (!rec.lineText) rec.lineText = occ.text;
        if (!rec.lineZh) rec.lineZh = occ.zh;
      }
      shelf.words[key] = rec;
      persist();
      notify("已加入生词本");
      return rec;
    }

    function removeWord(input) {
      var term =
        typeof input === "string"
          ? input
          : input && (input.key || input.w || input.term || input.phrase || input.p);
      var key = normKey(term);
      if (!key) return false;
      var shelf = ensureShelf();
      if (!shelf.words[key]) return false;
      delete shelf.words[key];
      persist();
      notify("已移出生词本");
      return true;
    }

    function toggleWord(input, zhArg, extraArg) {
      var term =
        typeof input === "string"
          ? input
          : input && (input.key || input.w || input.term || input.phrase || input.p);
      if (!term) return false;
      if (isInWordbook(term)) {
        removeWord(term);
        return false;
      }
      addWord(input, zhArg, extraArg);
      return true;
    }

    function listWords() {
      var shelf = ensureShelf();
      return Object.keys(shelf.words)
        .map(function (k) { return shelf.words[k]; })
        .filter(function (x) { return x && typeof x === "object"; })
        .sort(function (a, b) { return (b.ts || 0) - (a.ts || 0); });
    }

    function payloadFrom(attrs) {
      return {
        show: attrs("data-show") || currentShow,
        n: Number(attrs("data-n")) || 0,
        title: attrs("data-title") || "",
        lineId: attrs("data-line") || attrs("data-line-id") || "",
        text: attrs("data-text") || "",
        zh: attrs("data-zh") || "",
        lineZh: attrs("data-line-zh") || "",
        note: attrs("data-note") || "",
        w: attrs("data-term") || attrs("data-w") || attrs("data-key") || "",
        key: attrs("data-key") || "",
        type: attrs("data-type") || ""
      };
    }

    function search(queryText) {
      var q = String(queryText == null ? "" : queryText).trim();
      if (!q) {
        return {
          query: "",
          lines: [],
          terms: [],
          totalLines: 0,
          totalTerms: 0,
          loading: !window.songIndex && indexLoading,
          failed: !window.songIndex && indexFailed
        };
      }
      var idx = getIndex();
      if (!idx) {
        return {
          query: q,
          lines: [],
          terms: [],
          totalLines: 0,
          totalTerms: 0,
          loading: !indexFailed,
          failed: indexFailed
        };
      }
      var lines = searchLines(q) || [];
      var terms = searchTerms(q) || [];
      return {
        query: q,
        lines: lines,
        terms: terms,
        totalLines: lines.length,
        totalTerms: terms.length,
        loading: false,
        failed: false
      };
    }

    function termInfo(term) {
      return lookupTerm(term);
    }

    function tools(song, line) {
      if (!song || !line) return "";
      var show = song.showId || currentShow;
      var fav = isFavorite(show, song.n, line.id);
      var shareAttrs =
        ' data-show="' + esc(show) + '" data-n="' + esc(song.n) + '" data-title="' + esc(song.title || "") +
        '" data-line="' + esc(line.id) + '" data-text="' + esc(line.text || "") +
        '" data-line-zh="' + esc(line.zh || "") + '"';
      var out = '<div class="desk-tools" data-desk-tools="' + esc(show + ":" + song.n + ":" + line.id) + '">';
      out +=
        '<button class="ghost-btn small desk-fav-btn' + (fav ? " is-on" : "") +
        '" data-desk-action="fav-toggle"' + shareAttrs + ' data-zh="' + esc(line.zh || "") +
        '" aria-pressed="' + fav + '">' + (fav ? "已收藏难句" : "收藏难句") + "</button>";
      var words = line.words || [];
      var phrases = line.phrases || [];
      if (words.length || phrases.length) out += '<span class="desk-tools-label">生词本</span>';
      words.forEach(function (w) {
        if (!w || !w.w) return;
        var on = isInWordbook(w.w);
        out +=
          '<button class="desk-chip-btn' + (on ? " is-on" : "") +
          '" data-desk-action="word-toggle" data-desk-chip="1"' + shareAttrs +
          ' data-type="word" data-term="' + esc(w.w) + '" data-zh="' + esc(w.zh || "") +
          '" aria-pressed="' + on + '">' + (on ? "✓ " : "＋ ") + esc(w.w) + "</button>";
      });
      phrases.forEach(function (p) {
        if (!p || !p.p) return;
        var on = isInWordbook(p.p);
        out +=
          '<button class="desk-chip-btn' + (on ? " is-on" : "") +
          '" data-desk-action="word-toggle" data-desk-chip="1"' + shareAttrs +
          ' data-type="phrase" data-term="' + esc(p.p) + '" data-zh="' + esc(p.zh || "") +
          '" aria-pressed="' + on + '">' + (on ? "✓ " : "＋ ") + esc(p.p) + "</button>";
      });
      out += "</div>";
      return out;
    }

    function skeletonHtml() {
      return (
        '<div class="desk-shell">' +
        '<header class="desk-head">' +
        '<div><p class="kicker">学习工具</p><h2 class="serif">搜索与收藏</h2></div>' +
        '<button class="ghost-btn icon-btn" data-desk-action="close" aria-label="关闭搜索与收藏" title="关闭">×</button>' +
        "</header>" +
        '<div class="desk-tabs" role="tablist" aria-label="学习工具分类">' +
        '<button class="desk-tab is-active" role="tab" aria-selected="true" data-desk-action="tab" data-tab="search">搜索</button>' +
        '<button class="desk-tab" role="tab" aria-selected="false" data-desk-action="tab" data-tab="favs">难句收藏<em id="deskFavCount">0</em></button>' +
        '<button class="desk-tab" role="tab" aria-selected="false" data-desk-action="tab" data-tab="words">生词本<em id="deskWordCount">0</em></button>' +
        "</div>" +
        '<div class="desk-searchbar" id="deskSearchbar">' +
        '<input id="deskQuery" class="desk-query" type="search" placeholder="搜索中英文歌词、词汇与短语" aria-label="搜索中英文歌词、词汇与短语" autocomplete="off">' +
        '<button class="ghost-btn small" data-desk-action="clear-search">清除</button>' +
        "</div>" +
        '<div class="desk-panel" id="deskPanel"></div>' +
        '<footer class="desk-foot">' +
        '<div class="desk-backup">' +
        '<button class="ghost-btn small" data-desk-action="export-backup">导出备份</button>' +
        '<button class="ghost-btn small" data-desk-action="import-backup">导入备份</button>' +
        '<input type="file" id="deskImportFile" accept="application/json,.json" hidden>' +
        "</div>" +
        '<span class="desk-persist">收藏与生词本自动保存在本机浏览器</span>' +
        "</footer>" +
        "</div>"
      );
    }

    function jumpAttrs(item) {
      return (
        ' data-desk-action="jump" data-show="' + esc(item.show) + '" data-n="' + esc(item.n) +
        '" data-title="' + esc(item.title || "") + '" data-line="' + esc(item.lineId || "") + '"'
      );
    }

    function jumpButton(item, label) {
      return '<button class="ghost-btn small desk-jump"' + jumpAttrs(item) + ">" + esc(label || "跳到本行") + "</button>";
    }

    function favButton(show, n, lineId, title, text, zh) {
      var on = isFavorite(show, n, lineId);
      return (
        '<button class="ghost-btn small desk-fav-toggle' + (on ? " is-on" : "") +
        '" data-desk-action="fav-toggle" data-show="' + esc(show) + '" data-n="' + esc(n) +
        '" data-title="' + esc(title || "") + '" data-line="' + esc(lineId) +
        '" data-text="' + esc(text || "") + '" data-zh="' + esc(zh || "") +
        '" aria-pressed="' + on + '">' + (on ? "已收藏难句" : "收藏难句") + "</button>"
      );
    }

    function occurrenceHtml(occ) {
      return (
        '<div class="desk-occ">' +
        '<div class="desk-occ-meta">' + esc(showShort(occ.show)) + " · 第 " + occ.n + " 首 · " +
        esc(occ.title || "") + " · " + esc(occ.lineId) + "</div>" +
        '<p class="desk-occ-en">' + esc(occ.text) + "</p>" +
        (occ.zh ? '<p class="desk-occ-zh">' + esc(occ.zh) + "</p>" : "") +
        '<div class="desk-occ-actions">' +
        jumpButton(occ, "跳到本行") +
        favButton(occ.show, occ.n, occ.lineId, occ.title, occ.text, occ.zh) +
        "</div></div>"
      );
    }

    function termHtml(t) {
      var inBook = isInWordbook(t.key);
      var songCount = Object.keys(t.songs).length;
      var showIds = Object.keys(t.shows);
      var assocLabel;
      if (songCount > 1) {
        assocLabel =
          (showIds.length > 1 ? "跨剧同词" : "跨曲同词") + " · " + songCount + " 首歌曲" +
          (showIds.length > 1
            ? " · " + showIds.map(function (id) { return showShort(id); }).join(" / ")
            : "");
      } else {
        assocLabel = "同词出处 · 1 首歌曲";
      }
      return (
        '<article class="desk-term" data-term-key="' + esc(t.key) + '">' +
        '<div class="desk-term-head">' +
        '<div class="desk-term-title"><b>' + esc(t.term) + "</b>" +
        '<span class="desk-kind">' + (t.type === "phrase" ? "短语" : "词汇") + "</span>" +
        '<span class="desk-zh">' + esc(t.zh) + "</span></div>" +
        '<button class="ghost-btn small' + (inBook ? " is-on" : "") +
        '" data-desk-action="word-toggle" data-key="' + esc(t.key) + '" data-term="' + esc(t.term) +
        '" data-zh="' + esc(t.zh) + '" data-type="' + esc(t.type) +
        '" aria-pressed="' + inBook + '">' + (inBook ? "移出生词本" : "加入生词本") + "</button>" +
        "</div>" +
        '<p class="desk-assoc">' + esc(assocLabel) + "</p>" +
        '<div class="desk-occ-list">' +
        t.occurrences.map(occurrenceHtml).join("") +
        "</div></article>"
      );
    }

    function lineResultHtml(l) {
      return (
        '<article class="desk-line" data-show="' + esc(l.show) + '" data-n="' + esc(l.n) +
        '" data-line="' + esc(l.lineId) + '">' +
        '<div class="desk-line-meta">' + esc(showShort(l.show)) + " · 第 " + l.n + " 首 · " +
        esc(l.title) + " · " + esc(l.lineId) + "</div>" +
        '<button class="desk-line-text"' + jumpAttrs(l) + ">" +
        '<span class="desk-line-en">' + esc(l.text) + "</span>" +
        (l.zh ? '<span class="desk-line-zh">' + esc(l.zh) + "</span>" : "") +
        "</button>" +
        '<div class="desk-line-actions">' +
        jumpButton(l, "跳到本行") +
        favButton(l.show, l.n, l.lineId, l.title, l.text, l.zh) +
        "</div></article>"
      );
    }

    function searchPanelHtml() {
      var q = query.trim();
      if (!q) {
        if (!window.songIndex) {
          var msg = indexFailed
            ? "搜索索引载入失败，请刷新页面后重试。"
            : "正在载入搜索索引…";
          return '<div class="desk-empty"><p>' + msg + "</p></div>";
        }
        var idx = getIndex();
        return (
          '<div class="desk-empty desk-welcome">' +
          "<p>输入中文或英文，搜索两部音乐剧的歌词、词汇与短语，点击结果可跳到具体行。</p>" +
          '<p class="desk-stats">共 ' + (idx ? idx.trackCount : 0) + " 首 · " +
          (idx ? idx.lines.length : 0) + " 行歌词 · " +
          (idx ? idx.terms.length : 0) + " 个词汇与短语</p>" +
          "</div>"
        );
      }
      var res = search(q);
      if (res.loading) {
        return '<div class="desk-empty"><p>正在载入搜索索引…</p></div>';
      }
      if (res.failed) {
        return '<div class="desk-empty"><p>搜索索引载入失败，请刷新页面后重试。</p></div>';
      }
      var html = "";
      html +=
        '<section class="desk-section" aria-label="词汇与短语搜索结果">' +
        '<h3 class="desk-sec-title"><span>词汇与短语</span><em>' + res.totalTerms + " 条</em></h3>";
      if (!res.totalTerms) {
        html += '<p class="desk-empty">没有匹配的词汇或短语</p>';
      } else {
        res.terms.slice(0, limits.terms).forEach(function (t) {
          html += termHtml(t);
        });
        if (res.totalTerms > limits.terms) {
          html +=
            '<button class="ghost-btn desk-more" data-desk-action="more-terms">显示更多词条（剩余 ' +
            (res.totalTerms - limits.terms) + " 条）</button>";
        }
      }
      html += "</section>";
      html +=
        '<section class="desk-section" aria-label="歌词搜索结果">' +
        '<h3 class="desk-sec-title"><span>歌词</span><em>' + res.totalLines + " 行</em></h3>";
      if (!res.totalLines) {
        html += '<p class="desk-empty">没有匹配的歌词</p>';
      } else {
        res.lines.slice(0, limits.lines).forEach(function (l) {
          html += lineResultHtml(l);
        });
        if (res.totalLines > limits.lines) {
          html +=
            '<button class="ghost-btn desk-more" data-desk-action="more-lines">显示更多歌词（剩余 ' +
            (res.totalLines - limits.lines) + " 行）</button>";
        }
      }
      html += "</section>";
      return html;
    }

    function favsPanelHtml() {
      var list = listFavorites();
      var idx = getIndex();
      if (!list.length) {
        return (
          '<div class="desk-empty"><p>还没有收藏难句。</p>' +
          '<p class="desk-hint">在正文展开任意一行，点击「收藏难句」；也可以在搜索结果中直接收藏。</p></div>'
        );
      }
      var html = '<p class="desk-count">共收藏 ' + list.length + " 条难句</p>";
      list.forEach(function (f) {
        var info = idx ? idx.lineMap[lineKey(f.show, f.n, f.lineId)] : null;
        var text = f.text || (info && info.text) || "";
        var zh = f.zh || (info && info.zh) || "";
        var title = f.title || (info && info.title) || "";
        html +=
          '<article class="desk-fav-card" data-show="' + esc(f.show) + '" data-n="' + esc(f.n) +
          '" data-line="' + esc(f.lineId) + '">' +
          '<div class="desk-line-meta">' + esc(showShort(f.show)) + " · 第 " + f.n + " 首 · " +
          esc(title) + " · " + esc(f.lineId) + "</div>" +
          '<p class="desk-line-en">' + esc(text) + "</p>" +
          (zh ? '<p class="desk-line-zh">' + esc(zh) + "</p>" : "") +
          '<div class="desk-line-actions">' +
          jumpButton({ show: f.show, n: f.n, lineId: f.lineId, title: title }, "跳到本行") +
          '<button class="ghost-btn small" data-desk-action="fav-toggle" data-show="' + esc(f.show) +
          '" data-n="' + esc(f.n) + '" data-line="' + esc(f.lineId) + '" data-title="' + esc(title) +
          '" data-text="' + esc(text) + '" data-zh="' + esc(zh) + '">取消收藏</button>' +
          "</div></article>";
      });
      return html;
    }

    function wordsPanelHtml() {
      var list = listWords();
      var idx = getIndex();
      if (!list.length) {
        return (
          '<div class="desk-empty"><p>生词本还是空的。</p>' +
          '<p class="desk-hint">在正文展开一行点击词条，或在搜索结果中点击「加入生词本」。</p></div>'
        );
      }
      var html = '<p class="desk-count">生词本共 ' + list.length + " 条，可回看原句或跨曲出处。</p>";
      list.forEach(function (w) {
        var key = w.key || normKey(w.w || w.term || "");
        var term = w.w || w.term || key;
        var info = idx ? idx.termMap[key] : null;
        var occs = info && info.occurrences ? info.occurrences.slice() : [];
        if (!occs.length && w.lineId && w.show && w.n) {
          occs = [{
            show: w.show,
            n: w.n,
            title: w.title || "",
            lineId: w.lineId,
            text: w.lineText || "",
            zh: w.lineZh || ""
          }];
        }
        var jump = w.show && w.n && w.lineId
          ? jumpButton({ show: w.show, n: w.n, lineId: w.lineId, title: w.title || "" }, "回看")
          : "";
        html +=
          '<article class="desk-word-card" data-key="' + esc(key) + '">' +
          '<div class="desk-word-head">' +
          '<div class="desk-word-title"><b>' + esc(term) + "</b>" +
          '<span class="desk-kind">' + (w.type === "phrase" ? "短语" : "词汇") + "</span>" +
          '<span class="desk-zh">' + esc(w.zh || "") + "</span></div>" +
          '<div class="desk-word-actions">' +
          jump +
          '<button class="ghost-btn small danger" data-desk-action="word-remove" data-key="' + esc(key) +
          '" data-term="' + esc(term) + '" aria-label="从生词本删除">删除</button>' +
          "</div></div>" +
          (occs.length
            ? '<div class="desk-occ-head">' + (occs.length > 1 ? "同一词出处 · " + occs.length + " 处" : "出处") + "</div>" +
              '<div class="desk-occ-list">' + occs.map(occurrenceHtml).join("") + "</div>"
            : w.lineText
              ? '<p class="desk-word-source">' + esc(w.lineText) +
                (w.lineZh ? "<br><span>" + esc(w.lineZh) + "</span>" : "") + "</p>"
              : "") +
          "</article>";
      });
      return html;
    }

    function renderTabs() {
      if (typeof document === "undefined") return;
      var tabs = document.querySelectorAll ? document.querySelectorAll(".desk-tab") : [];
      for (var i = 0; i < tabs.length; i++) {
        var on = tabs[i].getAttribute("data-tab") === activeTab;
        tabs[i].classList.toggle("is-active", on);
        tabs[i].setAttribute("aria-selected", on ? "true" : "false");
      }
      try {
        var shelf = ensureShelf();
        var fc = document.getElementById("deskFavCount");
        var wc = document.getElementById("deskWordCount");
        if (fc) fc.textContent = String(Object.keys(shelf.favorites).length);
        if (wc) wc.textContent = String(Object.keys(shelf.words).length);
      } catch (e) {}
    }

    function renderPanel() {
      if (typeof document === "undefined" || !document.getElementById) return;
      var panel = document.getElementById("deskPanel");
      if (!panel) return;
      if (activeTab === "favs") panel.innerHTML = favsPanelHtml();
      else if (activeTab === "words") panel.innerHTML = wordsPanelHtml();
      else panel.innerHTML = searchPanelHtml();
    }

    function renderDialog() {
      if (typeof document === "undefined") return;
      var d = dialogEl || (document.getElementById && document.getElementById("deskDialog"));
      if (!d) return;
      dialogEl = d;
      renderTabs();
      var sb = document.getElementById("deskSearchbar");
      if (sb) {
        sb.hidden = activeTab !== "search";
        var clearBtn = sb.querySelector ? sb.querySelector("[data-desk-action=clear-search]") : null;
        if (!clearBtn && document.querySelector) clearBtn = document.querySelector("#deskSearchbar [data-desk-action=clear-search]");
        if (clearBtn) clearBtn.hidden = activeTab !== "search";
      }
      var q = document.getElementById("deskQuery");
      if (q) {
        q.hidden = activeTab !== "search";
        if (q.value !== query) q.value = query;
      }
      renderPanel();
    }

    function ensureDialog() {
      if (dialogEl) return dialogEl;
      if (typeof document === "undefined") return null;
      var existing = document.getElementById && document.getElementById("deskDialog");
      if (existing) {
        dialogEl = existing;
        return dialogEl;
      }
      if (!document.createElement || !document.body) return null;
      var d = document.createElement("dialog");
      d.id = "deskDialog";
      d.className = "reader desk-dialog";
      d.setAttribute && d.setAttribute("aria-label", "搜索与收藏");
      d.innerHTML = skeletonHtml();
      if (document.body.appendChild) document.body.appendChild(d);
      dialogEl = d;
      return d;
    }

    function open(tab) {
      if (tab && (tab === "search" || tab === "favs" || tab === "words")) activeTab = tab;
      if (dialogEl === null) ensureDialog();
      getIndex();
      var d = dialogEl;
      if (d) {
        if (d.hidden) d.hidden = false;
        if (typeof d.showModal === "function") {
          try {
            if (!d.open) d.showModal();
          } catch (e) {
            if (d.setAttribute) d.setAttribute("open", "");
          }
        } else if (d.setAttribute) {
          d.setAttribute("open", "");
        }
        openFlag = true;
      }
      renderDialog();
      if (activeTab === "search") {
        var q = document.getElementById && document.getElementById("deskQuery");
        if (q && q.focus) {
          try { q.focus(); } catch (e) {}
        }
      }
      return api;
    }

    function close() {
      var d = dialogEl || (document.getElementById && document.getElementById("deskDialog"));
      if (!d) return;
      try {
        if (d.open && typeof d.close === "function") d.close();
      } catch (e) {}
      if (d.removeAttribute) d.removeAttribute("open");
      d.hidden = true;
      openFlag = false;
    }

    function isOpen() {
      if (!openFlag) return false;
      var d = dialogEl;
      if (!d) return false;
      if (typeof d.open === "boolean") return d.open || openFlag;
      return true;
    }

    function setTab(tab) {
      if (tab !== "search" && tab !== "favs" && tab !== "words") return;
      activeTab = tab;
      if (tab === "search") limits = { lines: 60, terms: 40 };
      renderDialog();
    }

    function setQuery(q) {
      query = String(q == null ? "" : q);
      limits = { lines: 60, terms: 40 };
      var input = document.getElementById && document.getElementById("deskQuery");
      if (input && input.value !== query) input.value = query;
      renderPanel();
    }

    function navigate(show, n, lineId) {
      var fn =
        (options && (options.navigate || options.onJump || options.jump)) || null;
      if (typeof fn === "function") {
        fn(show, n, lineId);
        return;
      }
      try {
        var path = (typeof location !== "undefined" && location.pathname) || "/";
        var url =
          path + "?show=" + encodeURIComponent(show) + "&n=" + encodeURIComponent(n) +
          "&view=study" + (lineId ? "&line=" + encodeURIComponent(lineId) : "");
        if (typeof location !== "undefined") location.href = url;
      } catch (e) {}
    }

    function updateFavButtons(show, n, lineId, active) {
      if (typeof document === "undefined" || !document.querySelectorAll) return;
      var nodes = document.querySelectorAll('[data-desk-action="fav-toggle"]');
      for (var i = 0; i < nodes.length; i++) {
        var node = nodes[i];
        var ns = node.getAttribute && node.getAttribute("data-show");
        var nn = node.getAttribute && node.getAttribute("data-n");
        var nl = node.getAttribute && node.getAttribute("data-line");
        if (ns === String(show) && Number(nn) === Number(n) && nl === String(lineId)) {
          node.setAttribute("aria-pressed", active ? "true" : "false");
          if (node.classList) node.classList.toggle("is-on", !!active);
          var isTabCancel =
            node.textContent && node.textContent.indexOf("取消收藏") >= 0;
          if (!isTabCancel) node.textContent = active ? "已收藏难句" : "收藏难句";
        }
      }
    }

    function updateWordButtons(term, active) {
      if (typeof document === "undefined" || !document.querySelectorAll) return;
      var key = normKey(term);
      var nodes = document.querySelectorAll('[data-desk-action="word-toggle"]');
      for (var i = 0; i < nodes.length; i++) {
        var node = nodes[i];
        var nt = node.getAttribute && (node.getAttribute("data-term") || node.getAttribute("data-key"));
        if (normKey(nt) !== key) continue;
        node.setAttribute("aria-pressed", active ? "true" : "false");
        if (node.classList) node.classList.toggle("is-on", !!active);
        if (node.getAttribute("data-desk-chip") === "1") {
          var t = node.getAttribute("data-term") || term;
          node.textContent = (active ? "✓ " : "＋ ") + t;
        } else {
          node.textContent = active ? "移出生词本" : "加入生词本";
        }
      }
    }

    function attrReader(target) {
      return function (name) {
        if (!target || typeof target.getAttribute !== "function") return "";
        var v = target.getAttribute(name);
        return v == null ? "" : String(v);
      };
    }

    function handle(action, target, event) {
      if (!action) return;
      var attrs = attrReader(target);
      if (action === "tab") {
        setTab(attrs("data-tab") || "search");
        return activeTab;
      }
      if (action === "close") {
        close();
        return true;
      }
      if (action === "clear-search") {
        setQuery("");
        var q = typeof document !== "undefined" && document.getElementById && document.getElementById("deskQuery");
        if (q && q.focus) {
          try { q.focus(); } catch (e) {}
        }
        return true;
      }
      if (action === "more-terms") {
        limits.terms += 40;
        renderPanel();
        return limits.terms;
      }
      if (action === "more-lines") {
        limits.lines += 60;
        renderPanel();
        return limits.lines;
      }
      if (action === "fav-toggle") {
        var fp = normalizeFavInput(payloadFrom(attrs));
        var faved = toggleFavorite(fp);
        updateFavButtons(fp.show, fp.n, fp.lineId, faved);
        if (openFlag || (dialogEl && !dialogEl.hidden)) renderDialog();
        return faved;
      }
      if (action === "fav-remove") {
        var rp = normalizeFavInput(payloadFrom(attrs));
        var removed = removeFavorite(rp);
        updateFavButtons(rp.show, rp.n, rp.lineId, false);
        if (openFlag || (dialogEl && !dialogEl.hidden)) renderDialog();
        return removed;
      }
      if (action === "word-toggle") {
        var wp = payloadFrom(attrs);
        var term = wp.w || wp.key;
        if (!term) return false;
        var added;
        if (isInWordbook(term)) {
          removeWord(term);
          added = false;
        } else {
          addWord(wp);
          added = true;
        }
        updateWordButtons(term, added);
        if (openFlag || (dialogEl && !dialogEl.hidden)) renderDialog();
        return added;
      }
      if (action === "word-add") {
        var awp = payloadFrom(attrs);
        var arec = addWord(awp);
        if (arec) updateWordButtons(arec.w, true);
        if (openFlag || (dialogEl && !dialogEl.hidden)) renderDialog();
        return arec;
      }
      if (action === "word-remove" || action === "word-delete") {
        var del = payloadFrom(attrs);
        var dterm = del.key || del.w;
        var ok = removeWord(dterm);
        if (ok) updateWordButtons(dterm, false);
        if (openFlag || (dialogEl && !dialogEl.hidden)) renderDialog();
        return ok;
      }
      if (action === "jump") {
        var show = attrs("data-show") || currentShow;
        var n = Number(attrs("data-n")) || 0;
        var lineId = attrs("data-line") || attrs("data-line-id") || "";
        close();
        navigate(show, n, lineId);
        return true;
      }
      if (action === "export-backup") {
        exportBackup();
        return true;
      }
      if (action === "import-backup") {
        var fi =
          typeof document !== "undefined" && document.getElementById && document.getElementById("deskImportFile");
        if (fi && fi.click) fi.click();
        return true;
      }
    }

    function buildBackup() {
      var shelf = ensureShelf();
      return {
        app: "musical-english",
        kind: "desk-shelf",
        v: 1,
        exportedAt: new Date().toISOString(),
        shelf: {
          favorites: JSON.parse(JSON.stringify(shelf.favorites || {})),
          words: JSON.parse(JSON.stringify(shelf.words || {}))
        }
      };
    }

    function backupJSON() {
      return JSON.stringify(buildBackup(), null, 2);
    }

    function exportBackup() {
      var data = buildBackup();
      var json = JSON.stringify(data, null, 2);
      try {
        if (
          typeof Blob !== "undefined" &&
          typeof URL !== "undefined" &&
          URL.createObjectURL &&
          typeof document !== "undefined" &&
          document.createElement &&
          document.body
        ) {
          var blob = new Blob([json], { type: "application/json" });
          var a = document.createElement("a");
          a.href = URL.createObjectURL(blob);
          a.download = "musical-english-desk-" + todayKey() + ".json";
          document.body.appendChild(a);
          if (a.click) a.click();
          document.body.removeChild(a);
          setTimeout(function () {
            try { URL.revokeObjectURL(a.href); } catch (e) {}
          }, 1500);
        }
      } catch (e) {}
      notify("已导出难句与生词本备份");
      return data;
    }

    function extractBackup(data) {
      if (!data || typeof data !== "object" || Array.isArray(data)) throw new Error("格式不对");
      var shelf = data.shelf && typeof data.shelf === "object" ? data.shelf : data;
      var favs = shelf.favorites;
      if (!favs && shelf.favs) favs = shelf.favs;
      var words = shelf.words;
      if (!words && shelf.vocab) words = shelf.vocab;
      if (!favs && !words) throw new Error("没有可导入的收藏或生词本");
      return {
        favorites: favs && typeof favs === "object" && !Array.isArray(favs) ? favs : {},
        words: words && typeof words === "object" && !Array.isArray(words) ? words : {}
      };
    }

    function importBackup(input) {
      var data = input;
      if (typeof input === "string") data = JSON.parse(input);
      var parsed = extractBackup(data);
      var shelf = ensureShelf();
      var fcount = 0;
      var wcount = 0;
      Object.keys(parsed.favorites).forEach(function (k) {
        var rec = parsed.favorites[k];
        if (!rec || typeof rec !== "object") return;
        var item = Object.assign({}, rec);
        if (!item.key) item.key = k;
        shelf.favorites[k] = item;
        fcount++;
      });
      Object.keys(parsed.words).forEach(function (k) {
        var rec = parsed.words[k];
        if (!rec || typeof rec !== "object") return;
        var item = Object.assign({}, rec);
        if (!item.key) item.key = k;
        if (!item.w) item.w = item.term || k;
        shelf.words[k] = item;
        wcount++;
      });
      persist();
      renderDialog();
      notify("已导入 " + fcount + " 条难句、" + wcount + " 个词条");
      return { favorites: fcount, words: wcount };
    }

    function handleImportFile(file) {
      if (!file) return;
      var done = function (text) {
        try {
          importBackup(JSON.parse(String(text)));
        } catch (e) {
          notify("导入失败：不是有效的备份文件");
        }
      };
      try {
        if (typeof FileReader !== "undefined") {
          var reader = new FileReader();
          reader.onload = function () {
            done(reader.result);
          };
          reader.onerror = function () {
            notify("导入失败：无法读取文件");
          };
          reader.readAsText(file);
        } else if (file.text) {
          file.text().then(done, function () {
            notify("导入失败：无法读取文件");
          });
        }
      } catch (e) {
        notify("导入失败：不是有效的备份文件");
      }
    }

    function bindGlobal() {
      if (bound) return;
      bound = true;
      if (typeof document === "undefined") return;
      var finder = document.getElementById && document.getElementById("finder");
      if (finder && finder.addEventListener) {
        finder.addEventListener("click", function (e) {
          if (e && e.preventDefault) e.preventDefault();
          open();
        });
      }
      if (!document.addEventListener) return;
      document.addEventListener("click", function (e) {
        var target = e.target;
        if (target && target.id === "deskDialog" && !target.closest) {
          close();
          return;
        }
        if (target && target.id === "deskDialog") {
          close();
          return;
        }
        var t =
          target && target.closest ? target.closest("[data-desk-action]") : null;
        if (!t) return;
        var action = t.getAttribute("data-desk-action");
        handle(action, t, e);
      });
      document.addEventListener("input", function (e) {
        if (e.target && e.target.id === "deskQuery") {
          query = String(e.target.value == null ? "" : e.target.value);
          limits = { lines: 60, terms: 40 };
          renderPanel();
        }
      });
      document.addEventListener("change", function (e) {
        if (e.target && e.target.id === "deskImportFile") {
          var f = e.target.files && e.target.files[0];
          handleImportFile(f);
          try { e.target.value = ""; } catch (err) {}
        }
      });
      document.addEventListener("keydown", function (e) {
        if (e.key === "Escape" && openFlag) {
          close();
        }
      });
    }

    var api = {
      tools: tools,
      open: open,
      show: open,
      openDialog: open,
      close: close,
      closeDialog: close,
      isOpen: isOpen,
      setTab: setTab,
      setQuery: setQuery,
      handle: handle,
      search: search,
      searchLines: searchLines,
      searchTerms: searchTerms,
      termInfo: termInfo,
      isFavorite: isFavorite,
      toggleFavorite: toggleFavorite,
      favorite: toggleFavorite,
      removeFavorite: removeFavorite,
      listFavorites: listFavorites,
      isInWordbook: isInWordbook,
      addWord: addWord,
      addTerm: addWord,
      removeWord: removeWord,
      deleteWord: removeWord,
      toggleWord: toggleWord,
      listWords: listWords,
      buildBackup: buildBackup,
      backupJSON: backupJSON,
      exportBackup: exportBackup,
      importBackup: importBackup,
      render: renderDialog,
      renderPanel: renderPanel,
      _getIndex: getIndex
    };

    window.__deskRenderAll = function () {
      if (dialogEl && (openFlag || !dialogEl.hidden)) renderDialog();
      renderDialog();
    };

    bindGlobal();
    return api;
  };
})();
