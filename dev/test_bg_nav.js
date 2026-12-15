/* 背景阅读卡片与主导航回归：静态检查结构、顺序与样式关键规则。
 * 运行：node dev/test_bg_nav.js */
const fs = require("fs");
const path = require("path");
const ROOT = path.join(__dirname, "..");

const fails = [];
let passed = 0;
function check(name, cond, extra) {
  if (!cond) fails.push(name + (extra ? " :: " + extra : ""));
  else { passed++; console.log("ok  " + name); }
}

const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
const css = fs.readFileSync(path.join(ROOT, "assets", "app.css"), "utf8");
const js = fs.readFileSync(path.join(ROOT, "js", "app.js"), "utf8");

const nav = html.match(/<nav class="tabs"[\s\S]*?<\/nav>/);
const navHtml = nav ? nav[0] : "";
const labels = [...navHtml.matchAll(/<button[^>]*>([\s\S]*?)<\/button>/g)].map((m) => m[1].trim());
check("主导航顺序为首页/曲库/剧目地图/歌词", labels.join(",") === "首页,曲库,剧目地图,歌词", labels.join(","));
check("剧目地图为独立 data-open-atlas 按钮且不带 data-view",
  /<button[^>]*class="[^"]*\btab-atlas\b[^"]*"[^>]*data-open-atlas[^>]*>剧目地图<\/button>/.test(navHtml) &&
  !/data-open-atlas[^>]*data-view|data-view[^>]*data-open-atlas/.test(navHtml));
check("保留背景页原剧目地图入口与背景子导航",
  js.includes('id="atlasOpen"') && /data-sub="story"[^>]*>背景<\/button>/.test(html));
check("主导航点击只处理带 data-view 的标签",
  /var tabView = tab\.getAttribute\("data-view"\);\s*if \(!tabView\) return;/.test(js));

check("背景卡片按左右列区分底色与侧边主题色",
  /\.bg-card:nth-child\(odd\)/.test(css) && /\.bg-card:nth-child\(even\)/.test(css) &&
  /inset 3px 0 0 rgba\(var\(--gold-rgb\)/.test(css) &&
  /inset -3px 0 0 rgba\(var\(--gold-rgb\)/.test(css));
check("背景卡片加大间距并提升边界对比",
  /\.bg-grid\s*\{[^}]*gap:\s*clamp\(20px,\s*2\.6vw,\s*30px\)/s.test(css) &&
  /\.bg-card\s*\{[^}]*border:\s*1px solid var\(--line-strong\)/s.test(css));
check("卡片顶部含克制主题色装饰线与栏目标签",
  /\.bg-card::before\s*\{[^}]*background:\s*var\(--gold\)/s.test(css) &&
  /\.bg-kind-label,\s*\.bg-card \.bg-tag/.test(css) &&
  js.includes('class="bg-kind-label"'));
check("读后自测有独立底色与边框",
  /\.bg-card \.bg-quiz\s*\{[^}]*background:\s*rgba\(var\(--gold-rgb\),\s*0\.055\)/s.test(css) &&
  /\.bg-card \.bg-quiz\s*\{[^}]*border:\s*1px solid rgba\(var\(--gold-rgb\),\s*0\.2\)/s.test(css));
check("手机导航在 560px 以下独立成行并四等分标签",
  /@media \(max-width: 560px\)[\s\S]*?\.topbar-inner\s*\{[^}]*display:\s*grid/s.test(css) &&
  /grid-template-areas:\s*"brand actions"\s*"tabs tabs"/.test(css) &&
  /\.tabs\s*\{[^}]*grid-template-columns:\s*repeat\(4,\s*minmax\(0,\s*1fr\)\)/s.test(css) &&
  /\.tabs \.tab\s*\{[^}]*min-width:\s*0/s.test(css));

console.log("\n通过 " + passed + " 项");
if (fails.length) {
  console.error("\n失败 " + fails.length + " 项：\n - " + fails.join("\n - "));
  process.exit(1);
}
