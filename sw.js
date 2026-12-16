/* 剧读 · 原生 Service Worker 离线缓存
 *
 * 设计约束：
 * - 作用域跟随 sw.js 所在目录，兼容 GitHub Pages 的 /musical-english/ 与本地根路径。
 * - 首次安装不主动抓取页面壳：由页面加载后的资源上报机制在后台补缓存，不抢首屏带宽、不强制重复下载。
 * - 更新安装只刷新旧壳里实际缓存过的壳资源（带条件请求，未变化复用），新旧应用版本分属不同壳缓存。
 * - 壳页面/脚本、已访问学习内容均走 stale-while-revalidate：已缓存快速返回，后台条件校验更新；
 *   版本更新时由页面重载切到新壳，避免新旧应用脚本混用；学习内容缓存跨版本保留但有界。
 * - 只处理同源 GET、非 Range、200 成功响应；跨站、音频、错误响应与未列入白名单的私有资源不拦截、不缓存。
 * - 不读写 localStorage 等学习进度，也不清理其它缓存；仅清理本 SW 旧版本的壳缓存。
 * - 构建时 dev/build_static.py 会把 BUILD_VERSION 替换为产物哈希，以失效旧壳并触发更新。
 */
"use strict";

const BUILD_VERSION = "local-2026-12-15";
const CACHE_PREFIX = "musical-en-sw-";
const SHELL_CACHE = CACHE_PREFIX + "shell-" + BUILD_VERSION;
const SHELL_CACHE_PREFIX = CACHE_PREFIX + "shell-";
const CONTENT_CACHE = CACHE_PREFIX + "content-v1";
const META_CACHE = CACHE_PREFIX + "meta-v1";

const MAX_CONTENT_ENTRIES = 120;
const MAX_CONTENT_BYTES = 12 * 1024 * 1024;
const MAX_VISITED_URLS = 200;

const SW_ROOT = new URL("./", self.location.href);
const SCOPE_PATH = SW_ROOT.pathname;
const INDEX_KEY = new URL("index.html", SW_ROOT).href;
const META_KEY = new URL("__cache_meta__", SW_ROOT).href;

/* 只预缓存打开首页所需的基本壳；两剧的轻量曲目清单也在内，不含任何学习正文。 */
const SHELL_PATHS = [
  "index.html",
  "assets/app.css",
  "assets/hamilton.svg",
  "assets/poto.svg",
  "js/core.js",
  "js/app.js",
  "content/shows.js",
  "content/summary.js",
  "content/hamilton/tracks.js",
  "content/poto/tracks.js"
];
const SHELL_PATH_SET = new Set(
  SHELL_PATHS.map(function (rel) {
    return new URL(rel, SW_ROOT).pathname;
  })
);
const SHELL_ROOT_PATH = SCOPE_PATH;
const SHELL_INDEX_PATH = new URL("index.html", SW_ROOT).pathname;

function scopeUrl(rel) {
  return new URL(rel, SW_ROOT).href;
}

/* 解析同源、作用域内的相对路径；拒绝解码后的目录穿越。 */
function scopedPath(urlString) {
  let u;
  try {
    u = new URL(urlString, SW_ROOT.href);
  } catch (e) {
    return null;
  }
  if (u.origin !== SW_ROOT.origin) return null;
  if (u.pathname.indexOf(SCOPE_PATH) !== 0) return null;
  let rel;
  try {
    rel = decodeURIComponent(u.pathname.slice(SCOPE_PATH.length));
  } catch (e2) {
    return null;
  }
  if (rel.indexOf("\\") >= 0 || rel.indexOf("\0") >= 0) return null;
  const segs = rel ? rel.split("/") : [];
  for (let i = 0; i < segs.length; i++) {
    if (segs[i] === ".." || segs[i] === ".") return null;
  }
  return { url: u, rel: rel };
}

function isShellPath(rel) {
  return SHELL_PATH_SET.has(SCOPE_PATH + rel);
}

function isAudioPath(rel) {
  return /^audio\//.test(rel) || /\.(m4a|m4b|mp3|wav|aac|ogg|flac|mp4|webm)$/i.test(rel);
}

/* 运行时允许缓存的“实际访问过的学习内容”白名单。 */
function isAllowedContentPath(rel) {
  if (!rel || rel.charAt(rel.length - 1) === "/") return false;
  if (isAudioPath(rel)) return false;
  if (rel === "assets/support-qr.png") return false;
  if (rel === "js/journey.js" || rel === "js/desk.js" || rel === "js/search-data.js") return true;
  if (rel === "js/atlas.js" || rel === "assets/atlas.css") return true;
  if (rel === "assets/portraits/catalog.js") return true;
  if (/^assets\/portraits\/[a-z0-9_-]+\.(webp|png|jpg|jpeg)$/i.test(rel)) return true;
  if (rel === "content/burn-readings.js") return true;
  if (/^content\/[a-z0-9_-]+-guide\.js$/.test(rel)) return true;
  if (/^content\/[a-z0-9_-]+\/lazy\/\d+\.js$/.test(rel)) return true;
  if (/^content\/[a-z0-9_-]+\/[a-z0-9-]+\.js$/.test(rel)) {
    const file = rel.split("/").pop();
    if (file === "tracks.js" || file === "lyrics.js" || file === "times.js") return false;
    return true;
  }
  return false;
}

/* 跟随应用版本的运行时脚本/样式不跨版本混用；学习内容保留。 */
function isVersionedRuntimeRel(rel) {
  if (!rel) return false;
  if (rel.indexOf("js/") === 0) return true;
  if (rel === "assets/atlas.css") return true;
  if (rel === "assets/portraits/catalog.js") return true;
  return false;
}

function contentTypeMatches(rel, response) {
  const raw = (response.headers.get("content-type") || "").toLowerCase();
  if (!raw) return true;
  if (/\.html?$/i.test(rel)) return raw.indexOf("text/html") >= 0 || raw.indexOf("application/xhtml") >= 0;
  if (raw.indexOf("text/html") === 0) return false; // 200 的错误页/重定向页不能冒充资源
  if (/\.js$/i.test(rel)) return raw.indexOf("javascript") >= 0 || raw.indexOf("ecmascript") >= 0;
  if (/\.css$/i.test(rel)) return raw.indexOf("text/css") >= 0;
  if (/\.svg$/i.test(rel)) return raw.indexOf("image/svg") >= 0;
  if (/\.webp$/i.test(rel)) return raw.indexOf("image/webp") >= 0;
  if (/\.png$/i.test(rel)) return raw.indexOf("image/png") >= 0;
  if (/\.jpe?g$/i.test(rel)) return raw.indexOf("image/jpeg") >= 0;
  return true;
}

function isCacheableResponse(response, rel) {
  if (!response || !response.ok || response.status !== 200) return false;
  if (response.type !== "basic" && response.type !== "default") return false;
  if (response.redirected) return false;
  if (response.headers.has("content-range")) return false;
  let finalUrl;
  try {
    finalUrl = new URL(response.url || SW_ROOT.href);
  } catch (e) {
    return false;
  }
  if (finalUrl.origin !== SW_ROOT.origin) return false;
  if (finalUrl.pathname.indexOf(SCOPE_PATH) !== 0) return false;
  const ct = (response.headers.get("content-type") || "").toLowerCase();
  if (ct.indexOf("audio/") === 0 || ct.indexOf("video/") === 0) return false;
  return contentTypeMatches(rel, response);
}

function isNavigationRequest(request, pathname) {
  return (
    request.mode === "navigate" ||
    request.destination === "document" ||
    pathname === SHELL_ROOT_PATH ||
    pathname === SHELL_INDEX_PATH
  );
}

/* 供全部内容写入串行化，避免元数据与淘汰竞态。 */
let contentQueue = Promise.resolve();
function enqueueContent(task) {
  const next = contentQueue.then(task, task);
  contentQueue = next.catch(function () {});
  return next;
}

async function readMeta() {
  try {
    const cache = await caches.open(META_CACHE);
    const res = await cache.match(META_KEY);
    if (!res) return { entries: [] };
    const data = await res.json();
    if (data && Array.isArray(data.entries)) return data;
  } catch (e) {}
  return { entries: [] };
}

async function writeMeta(meta) {
  const cache = await caches.open(META_CACHE);
  await cache.put(
    META_KEY,
    new Response(JSON.stringify(meta), {
      headers: { "Content-Type": "application/json" }
    })
  );
}

async function trimAndWriteMeta(contentCache, meta) {
  meta.entries.sort(function (a, b) {
    return (a.ts || 0) - (b.ts || 0);
  });
  let total = 0;
  meta.entries.forEach(function (e) {
    total += Number(e.size) || 0;
  });
  while (meta.entries.length > MAX_CONTENT_ENTRIES || total > MAX_CONTENT_BYTES) {
    const old = meta.entries.shift();
    if (!old) break;
    total -= Number(old.size) || 0;
    try {
      await contentCache.delete(old.url);
    } catch (e) {}
  }
  await writeMeta(meta);
}

async function storeContent(url, rel, response) {
  let size = 0;
  try {
    size = (await response.clone().blob()).size;
  } catch (e) {
    return;
  }
  if (size > MAX_CONTENT_BYTES) return;
  await enqueueContent(async function () {
    const cache = await caches.open(CONTENT_CACHE);
    try {
      await cache.put(url, response);
    } catch (e) {
      return;
    }
    const meta = await readMeta();
    meta.entries = meta.entries.filter(function (e) {
      return e.url !== url;
    });
    meta.entries.push({ url: url, rel: rel, size: size, ts: Date.now() });
    await trimAndWriteMeta(cache, meta);
  });
}

async function pruneRuntimeCodeFromContent() {
  await enqueueContent(async function () {
    const meta = await readMeta();
    const remove = meta.entries.filter(function (e) {
      return isVersionedRuntimeRel(e.rel);
    });
    if (!remove.length) return;
    const removeUrls = new Set(remove.map(function (e) { return e.url; }));
    const cache = await caches.open(CONTENT_CACHE);
    for (const url of removeUrls) {
      try {
        await cache.delete(url);
      } catch (e) {}
    }
    meta.entries = meta.entries.filter(function (e) {
      return !removeUrls.has(e.url);
    });
    await writeMeta(meta);
  });
}

/* 带条件请求的校验：优先复用 HTTP 校验器（ETag/Last-Modified），未变化时服务器只回 304。 */
function conditionalHeaders(cached) {
  const headers = new Headers({ Accept: "*/*" });
  if (cached) {
    const etag = cached.headers.get("etag");
    if (etag) headers.set("If-None-Match", etag);
    const lm = cached.headers.get("last-modified");
    if (lm) headers.set("If-Modified-Since", lm);
  }
  return headers;
}

async function revalidateShell(cache, key, rel, cached) {
  try {
    const resp = await fetch(
      new Request(key, {
        method: "GET",
        mode: "same-origin",
        credentials: "same-origin",
        cache: "no-store",
        headers: conditionalHeaders(cached)
      })
    );
    if (resp.status === 304) return;
    if (!isCacheableResponse(resp, rel)) return;
    await cache.put(key, resp);
  } catch (e) {}
}

async function revalidateContent(cache, key, rel, cached) {
  try {
    const resp = await fetch(
      new Request(key, {
        method: "GET",
        mode: "same-origin",
        credentials: "same-origin",
        cache: "no-store",
        headers: conditionalHeaders(cached)
      })
    );
    if (resp.status === 304) return;
    if (!isCacheableResponse(resp, rel)) return;
    await storeContent(key, rel, resp);
  } catch (e) {}
}

async function handleNavigation(event, request, url) {
  const isRoot = url.pathname === SHELL_ROOT_PATH || url.pathname === SHELL_INDEX_PATH;
  if (!isRoot) {
    try {
      return await fetch(request);
    } catch (e) {
      return offlineHtmlResponse();
    }
  }
  const shell = await caches.open(SHELL_CACHE);
  const cached = await shell.match(INDEX_KEY, { ignoreSearch: true });
  if (cached) {
    event.waitUntil(revalidateShell(shell, INDEX_KEY, "index.html", cached));
    return cached;
  }
  try {
    const resp = await fetch(request);
    if (isCacheableResponse(resp, "index.html")) {
      await shell.put(INDEX_KEY, resp.clone());
    }
    return resp;
  } catch (e) {
    return offlineHtmlResponse();
  }
}

async function handleShell(event, request, url, rel) {
  const shell = await caches.open(SHELL_CACHE);
  const key = scopeUrl(rel);
  const cached = await shell.match(key, { ignoreSearch: true });
  if (cached) {
    event.waitUntil(revalidateShell(shell, key, rel, cached));
    return cached;
  }
  try {
    const resp = await fetch(request);
    if (isCacheableResponse(resp, rel)) {
      await shell.put(key, resp.clone());
    }
    return resp;
  } catch (e) {
    return new Response("", { status: 503, statusText: "Offline" });
  }
}

async function handleContent(event, request, url, rel) {
  const key = url.href;
  const cache = await caches.open(CONTENT_CACHE);
  const cached = await cache.match(key);
  if (cached) {
    event.waitUntil(revalidateContent(cache, key, rel, cached));
    return cached;
  }
  try {
    const resp = await fetch(request);
    if (isCacheableResponse(resp, rel)) {
      event.waitUntil(storeContent(key, rel, resp.clone()).catch(function () {}));
    }
    return resp;
  } catch (e) {
    return new Response("", { status: 503, statusText: "Offline" });
  }
}

function offlineHtmlResponse() {
  const html =
    '<!doctype html><html lang="zh-CN"><head><meta charset="utf-8">' +
    '<meta name="viewport" content="width=device-width, initial-scale=1">' +
    "<title>离线 · 剧读</title>" +
    "<style>body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;" +
    "background:#0e0c0a;color:#f1e9dc;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif}" +
    "main{max-width:420px;padding:32px 24px;text-align:center}h1{font-size:22px;margin:0 0 12px}" +
    "p{line-height:1.8;color:#c3b39c;margin:0 0 20px}button,a{display:inline-block;margin:0 6px;" +
    "padding:10px 20px;border-radius:8px;border:1px solid #8d7230;background:#d8b25a;color:#1a1408;" +
    "font-size:15px;text-decoration:none;cursor:pointer}a{background:transparent;color:#f1e9dc}</style>" +
    "</head><body><main><h1>当前离线，这个页面尚未缓存</h1>" +
    "<p>请连接网络后重试；已访问过的首页和学习内容可以离线打开。</p>" +
    '<button type="button" onclick="location.reload()">重试</button>' +
    '<a href="./">返回首页</a></main></body></html>';
  return new Response(html, {
    status: 503,
    statusText: "Offline",
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store"
    }
  });
}

function isTrustedSource(source) {
  if (!source || !source.url) return false;
  let u;
  try {
    u = new URL(source.url);
  } catch (e) {
    return false;
  }
  return u.origin === SW_ROOT.origin && u.pathname.indexOf(SCOPE_PATH) === 0;
}

/* 页面加载后的资源上报：把首访未受控时实际访问过的壳与学习内容在后台补进各自缓存。
 * 只处理白名单资源；已缓存的跳过，避免重复下载。 */
async function cacheVisited(urls) {
  const shellCache = await caches.open(SHELL_CACHE);
  const contentCache = await caches.open(CONTENT_CACHE);
  const seen = {};
  const list = [];
  (Array.isArray(urls) ? urls : []).slice(0, MAX_VISITED_URLS).forEach(function (raw) {
    if (typeof raw !== "string") return;
    let u;
    try {
      u = new URL(raw, SW_ROOT.href);
    } catch (e) {
      return;
    }
    const info = scopedPath(u.href);
    if (!info) return;
    let kind = "";
    let rel = info.rel;
    let key = "";
    if (u.pathname === SHELL_ROOT_PATH || u.pathname === SHELL_INDEX_PATH) {
      kind = "shell";
      rel = "index.html";
      key = INDEX_KEY;
    } else if (isShellPath(info.rel)) {
      kind = "shell";
      key = scopeUrl(info.rel);
    } else if (isAllowedContentPath(info.rel)) {
      if (info.url.search) return;
      kind = "content";
      key = info.url.href;
    } else {
      return;
    }
    if (seen[key]) return;
    seen[key] = true;
    list.push({ kind: kind, rel: rel, key: key });
  });
  if (!list.length) return;
  for (let i = 0; i < list.length; i++) {
    const item = list[i];
    const cache = item.kind === "shell" ? shellCache : contentCache;
    try {
      if (await cache.match(item.key)) continue;
      const resp = await fetch(
        new Request(item.key, {
          method: "GET",
          mode: "same-origin",
          credentials: "same-origin",
          cache: "default",
          headers: { Accept: "*/*" }
        })
      );
      if (!isCacheableResponse(resp, item.rel)) continue;
      if (item.kind === "shell") await shellCache.put(item.key, resp);
      else await storeContent(item.key, item.rel, resp);
    } catch (e) {}
  }
}

async function cacheStats() {
  const shellCache = await caches.open(SHELL_CACHE);
  const contentCache = await caches.open(CONTENT_CACHE);
  const shellKeys = (await shellCache.keys()).map(function (r) {
    return r.url;
  });
  const contentKeys = (await contentCache.keys()).map(function (r) {
    return r.url;
  });
  const meta = await readMeta();
  let bytes = 0;
  meta.entries.forEach(function (e) {
    bytes += Number(e.size) || 0;
  });
  const allNames = await caches.keys();
  return {
    version: BUILD_VERSION,
    scope: SW_ROOT.href,
    shellCache: SHELL_CACHE,
    contentCache: CONTENT_CACHE,
    cacheNames: allNames,
    shell: shellKeys,
    content: contentKeys,
    entries: meta.entries,
    entriesCount: meta.entries.length,
    bytes: bytes,
    maxEntries: MAX_CONTENT_ENTRIES,
    maxBytes: MAX_CONTENT_BYTES
  };
}

self.addEventListener("install", function (event) {
  event.waitUntil(
    (async function () {
      const names = await caches.keys();
      const oldShells = names.filter(function (name) {
        return name.indexOf(SHELL_CACHE_PREFIX) === 0 && name !== SHELL_CACHE;
      });
      /* 首次安装不预取任何文件：页面 load 后再注册，由后台上报按实际访问补缓存。 */
      if (!oldShells.length) {
        await self.skipWaiting();
        return;
      }
      /* 更新安装：只刷新旧壳里实际缓存过的壳资源，带 ETag/Last-Modified 条件请求复用未变化文件，
       * 新版本写入独立壳缓存，保证新旧应用版本不混用。 */
      const oldCache = await caches.open(oldShells[oldShells.length - 1]);
      const oldKeys = await oldCache.keys();
      const relSet = new Set();
      oldKeys.forEach(function (r) {
        const info = scopedPath(r.url);
        if (!info) return;
        if (info.url.pathname === SHELL_ROOT_PATH || info.url.pathname === SHELL_INDEX_PATH) {
          relSet.add("index.html");
        } else if (isShellPath(info.rel)) {
          relSet.add(info.rel);
        }
      });
      const rels = Array.from(relSet);
      if (!rels.length) {
        rels.push.apply(rels, SHELL_PATHS);
      } else if (rels.indexOf("index.html") < 0) {
        rels.unshift("index.html");
      }
      const cache = await caches.open(SHELL_CACHE);
      await Promise.all(
        rels.map(async function (rel) {
          const key = scopeUrl(rel);
          const old = await oldCache.match(key, { ignoreSearch: true });
          const headers = conditionalHeaders(old);
          const resp = await fetch(
            new Request(key, {
              method: "GET",
              mode: "same-origin",
              credentials: "same-origin",
              cache: "no-store",
              headers: headers
            })
          );
          if (resp.status === 304 && old) {
            await cache.put(key, old);
            return;
          }
          if (!isCacheableResponse(resp, rel)) {
            throw new Error("offline shell fetch failed: " + rel + " " + (resp && resp.status));
          }
          await cache.put(key, resp);
        })
      );
      await self.skipWaiting();
    })()
  );
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    (async function () {
      const names = await caches.keys();
      const oldShells = names.filter(function (name) {
        return name.indexOf(SHELL_CACHE_PREFIX) === 0 && name !== SHELL_CACHE;
      });
      if (oldShells.length) {
        await pruneRuntimeCodeFromContent();
      }
      await Promise.all(
        oldShells.map(function (name) {
          return caches.delete(name);
        })
      );
      await self.clients.claim();
    })()
  );
});

self.addEventListener("fetch", function (event) {
  const request = event.request;
  if (!request || request.method !== "GET") return;
  if (request.headers.has("range")) return;
  let url;
  try {
    url = new URL(request.url);
  } catch (e) {
    return;
  }
  if (url.origin !== SW_ROOT.origin) return;
  const info = scopedPath(url.href);
  if (!info) return;

  if (isNavigationRequest(request, url.pathname)) {
    if (
      url.pathname === SHELL_ROOT_PATH ||
      url.pathname === SHELL_INDEX_PATH ||
      request.mode === "navigate" ||
      request.destination === "document"
    ) {
      event.respondWith(handleNavigation(event, request, url));
    }
    return;
  }
  if (isShellPath(info.rel)) {
    event.respondWith(handleShell(event, request, url, info.rel));
    return;
  }
  if (isAllowedContentPath(info.rel)) {
    event.respondWith(handleContent(event, request, url, info.rel));
    return;
  }
  /* 音频、赞赏码、文档、未知路径等一律不拦截、不缓存。 */
});

self.addEventListener("message", function (event) {
  const data = event.data;
  if (!data || typeof data !== "object") return;
  if (data.type === "ME_CACHE_VISITED") {
    if (!isTrustedSource(event.source)) return;
    event.waitUntil(cacheVisited(data.urls));
    return;
  }
  if (data.type === "ME_CACHE_STATS") {
    if (!isTrustedSource(event.source)) return;
    const port = event.ports && event.ports[0];
    if (!port) return;
    event.waitUntil(
      cacheStats()
        .then(function (stats) {
          port.postMessage(stats);
        })
        .catch(function () {})
    );
  }
});
