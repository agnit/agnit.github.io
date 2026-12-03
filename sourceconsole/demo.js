(() => {
"use strict";
    const S = '<' + 'script';
    const E = '</' + 'script>';
    const SRC = {
      html: [
        { name: 'Rendered DOM', kb: 52, src: [
          '<!DOCTYPE html>',
          '<html lang="en" class="js theme-light">',
          '<head>',
          '  <meta charset="utf-8">',
          '  <meta name="viewport" content="width=device-width, initial-scale=1">',
          '  <title>Reading the tide · Tidewater Notes</title>',
          '  <link rel="stylesheet" href="/css/site.css">',
          '  <link rel="stylesheet" href="/css/vendor.css">',
          '  <link rel="preload" href="/fonts/inter.woff2" as="font" crossorigin>',
          '</head>',
          '<body class="article">',
          '  <header class="masthead">',
          '    <a class="brand" href="/">Tidewater Notes</a>',
          '    <nav class="nav">',
          '      <a href="/journal">Journal</a>',
          '      <a href="/charts">Charts</a>',
          '      <a href="/about">About</a>',
          '    </nav>',
          '  </header>',
          '  <main id="content">',
          '    <figure class="hero">',
          '      <img src="/img/hero-tide.jpg" alt="Low water at the old quay" width="1200" height="800">',
          '      <figcaption>Low water at the old quay, just after dawn.</figcaption>',
          '    </figure>',
          '    <article class="post">',
          '      <p class="kicker">Field log · No. 41</p>',
          '      <h1>Reading the tide before the tide tables</h1>',
          '      <p class="byline">The harbour desk · 6 min read</p>',
          '      <div id="tide-chart" data-station="8443970" data-state="error">',
          '        <strong>Tide chart unavailable</strong>',
          '      </div>',
          '      <h2>The wet line</h2>',
          '    </article>',
          '  </main>',
          '  ' + S + ' type="module" src="/js/app.js">' + E,
          '</body>',
          '</html>'
        ].join('\n') },
        { name: 'Original response', kb: 48, src: [
          '<!DOCTYPE html>',
          '<html lang="en">',
          '<head>',
          '  <meta charset="utf-8">',
          '  <title>Reading the tide · Tidewater Notes</title>',
          '  <link rel="stylesheet" href="/css/site.css">',
          '</head>',
          '<body class="article">',
          '  <main id="content">',
          '    <article class="post">',
          '      <h1>Reading the tide before the tide tables</h1>',
          '      <div id="tide-chart" data-station="8443970" data-state="loading"></div>',
          '    </article>',
          '  </main>',
          '</body>',
          '</html>'
        ].join('\n') }
      ],
      css: [
        { name: 'site.css', kb: 112, src: [
          '/* Tidewater Notes · site.css v3.2 */',
          ':root {',
          '  --ink: #1d1d1f;',
          '  --paper: #fbfaf7;',
          '  --tide: #0e6e73;',
          '  --measure: 38rem;',
          '}',
          'body {',
          '  margin: 0;',
          '  background: var(--paper);',
          '  color: var(--ink);',
          '  font: 400 17px/1.55 Inter, system-ui, sans-serif;',
          '}',
          '.masthead {',
          '  position: sticky;',
          '  top: 0;',
          '  display: flex;',
          '  justify-content: space-between;',
          '  padding: 14px 20px;',
          '  backdrop-filter: blur(12px);',
          '}',
          '.brand {',
          '  font-weight: 700;',
          '  color: var(--tide);',
          '}',
          '.hero img {',
          '  width: 100%;',
          '  height: auto;',
          '  aspect-ratio: 3 / 2;',
          '  object-fit: cover;',
          '}',
          '.post {',
          '  max-width: var(--measure);',
          '  margin: 0 auto;',
          '  padding: 24px 20px 96px;',
          '}',
          '.post h1 {',
          '  font: 600 34px/1.1 Newsreader, Georgia, serif;',
          '  letter-spacing: -0.01em;',
          '}',
          '#tide-chart {',
          '  min-height: 180px;',
          '  border: 1px dashed #c7c7cc;',
          '  border-radius: 16px;',
          '}'
        ].join('\n') },
        { name: 'vendor.css', kb: 86, src: [
          '/* reset.css 2.1 */',
          '*, *::before, *::after {',
          '  box-sizing: border-box;',
          '}',
          'img, svg, video {',
          '  display: block;',
          '  max-width: 100%;',
          '}',
          'button, input {',
          '  font: inherit;',
          '  color: inherit;',
          '}',
          'h1, h2, h3, p {',
          '  margin: 0;',
          '  text-wrap: pretty;',
          '}'
        ].join('\n') }
      ],
      js: [
        { name: 'app.js', kb: 58, src: [
          'import { registerWorker } from "./sw-client.js";',
          'import { renderChart } from "./charts.js";',
          '',
          'const HERO_LIMIT = 500 * 1024;',
          '',
          'async function boot() {',
          '  await registerWorker("/sw.js");',
          '  console.info("Tidewater Notes v3.2 · service worker registered");',
          '',
          '  const list = await syncReadingList();',
          '  console.log(`Reading list synced (${list.length} items)`);',
          '',
          '  checkHero(document.querySelector(".hero img"));',
          '',
          '  const tides = await fetch("/api/tides?station=8443970")',
          '    .then((res) => res.json())',
          '    .catch(() => ({}));',
          '  renderChart(document.getElementById("tide-chart"), tides);',
          '}',
          '',
          'function checkHero(img) {',
          '  const entry = performance.getEntriesByName(img.currentSrc)[0];',
          '  const size = entry ? entry.encodedBodySize : 0;',
          '  if (size > HERO_LIMIT) {',
          '    console.warn(`Image hero-tide.jpg is ${Math.round(size / 1024)} KB`);',
          '  }',
          '}',
          '',
          'boot();'
        ].join('\n') },
        { name: 'charts.js', kb: 34, src: [
          'export function renderChart(el, data) {',
          '  const rows = data.tideTable.map((row) => ({',
          '    t: new Date(row.time),',
          '    h: Number(row.height),',
          '  }));',
          '  el.dataset.state = "ready";',
          '  drawLine(el, rows);',
          '}',
          '',
          'function drawLine(el, rows) {',
          '  const max = Math.max(...rows.map((r) => r.h));',
          '  el.style.setProperty("--peak", max);',
          '}'
        ].join('\n') }
      ]
    };
function tokenize(lang, src) {
    const out = [];
    let m;
    if (lang === 'css') {
      const re = /\/\*[\s\S]*?\*\/|"[^"]*"|'[^']*'|\s+|[{}:;,()]|[^\s{}:;,()"']+/g;
      let depth = 0;
      let val = false;
      while ((m = re.exec(src))) {
        const t = m[0];
        let c;
        if (t.indexOf('/*') === 0) c = 'c';
        else if (/^\s+$/.test(t)) c = 'ws';
        else if (t[0] === '"' || t[0] === "'") c = 's';
        else if (t === '{') { depth++; val = false; c = 'p'; }
        else if (t === '}') { depth = Math.max(0, depth - 1); val = false; c = 'p'; }
        else if (t === ';') { val = false; c = 'p'; }
        else if (t === ':') { if (depth > 0) { val = true; c = 'p'; } else c = 'sel'; }
        else if (t.length === 1 && ',()'.indexOf(t) >= 0) c = depth > 0 ? 'p' : 'sel';
        else if (depth === 0) c = 'sel';
        else if (!val) c = 'prop';
        else if (/^#[0-9a-f]{3,8}$/i.test(t) || /^-?\d*\.?\d+[a-z%]*$/i.test(t)) c = 'num';
        else c = 'val';
        out.push([t, c]);
      }
    } else if (lang === 'html') {
      const re = /<!DOCTYPE[^>]*>|<\/?[A-Za-z][\w-]*|\/?>|[\w:-]+(?==)|=|"[^"]*"|\s+|[^<>"=\s]+|[<>"=]/gi;
      let inTag = false;
      while ((m = re.exec(src))) {
        const t = m[0];
        let c;
        if (/^<!/.test(t)) c = 'c';
        else if (t[0] === '<' && t.length > 1) {
          inTag = true;
          const close = t[1] === '/';
          out.push([close ? '</' : '<', 'p']);
          out.push([t.slice(close ? 2 : 1), 'tag']);
          continue;
        }
        else if (t === '>' || t === '/>') { inTag = false; c = 'p'; }
        else if (/^\s+$/.test(t)) c = 'ws';
        else if (inTag && t === '=') c = 'p';
        else if (inTag && t[0] === '"') c = 's';
        else if (inTag) c = 'attr';
        else c = 'txt';
        out.push([t, c]);
      }
    } else {
      const KW = /^(import|from|export|const|let|var|function|async|await|return|if|else|new|true|false|null|undefined|typeof)$/;
      const re = /\/\/[^\n]*|\/\*[\s\S]*?\*\/|`(?:\\.|[^`])*`|"(?:\\.|[^"])*"|'(?:\\.|[^'])*'|\d+(?:\.\d+)?|[A-Za-z_$][\w$]*|\s+|[^\sA-Za-z_$\d]/g;
      while ((m = re.exec(src))) {
        const t = m[0];
        let c;
        if (t.indexOf('//') === 0 || t.indexOf('/*') === 0) c = 'c';
        else if (/^[`"']/.test(t)) c = 's';
        else if (/^\d/.test(t)) c = 'num';
        else if (/^\s+$/.test(t)) c = 'ws';
        else if (/^[A-Za-z_$]/.test(t)) c = KW.test(t) ? 'kw' : (src[re.lastIndex] === '(' ? 'fn' : 'id');
        else c = 'p';
        out.push([t, c]);
      }
    }
    return out;
  }

function minify(lang, src) {
    if (lang === 'css') return src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s*([{};:,])\s*/g, '$1').replace(/\n/g, '').trim();
    if (lang === 'html') return src.replace(/>\s+</g, '><').replace(/\n\s*/g, ' ').trim();
    return src.replace(/\n\s*/g, '').trim();
  }

    const LOGS = [
      { id: 'e1', level: 'info', msg: 'Tidewater Notes v3.2 · service worker registered', src: 'app.js:8', time: '12:39:02.881' },
      { id: 'e2', level: 'log', msg: 'Reading list synced (12 items)', src: 'app.js:11', time: '12:39:03.104' },
      { id: 'e3', level: 'warn', msg: 'Image hero-tide.jpg is 640 KB', src: 'app.js:25', time: '12:39:03.412',
        explain: 'The hero is a 1200×800 JPEG shown 390 px wide on this screen. Serve AVIF or WebP with a srcset so phones download a smaller file.' },
      { id: 'e4', level: 'warn', msg: 'The resource /fonts/inter.woff2 was preloaded but not used soon after the page loaded', src: 'index:9', time: '12:39:04.020' },
      { id: 'e5', level: 'error', msg: "TypeError: undefined is not an object (evaluating 'data.tideTable.map')", src: 'charts.js:2', time: '12:39:04.388',
        stack: 'renderChart  charts.js:2:30\nboot         app.js:18:3',
        explain: 'GET /api/tides returned 503, so the .catch() in app.js passed renderChart an empty object and data.tideTable is undefined. Check res.ok before parsing and give renderChart an error state.' }
    ];
    const NET = [
      { name: 'tidewater.example/notes/reading-the-tide', type: 'doc', status: 200, kb: 48, start: 0, dur: 182 },
      { name: '/css/site.css', type: 'css', status: 200, kb: 112, start: 196, dur: 214 },
      { name: '/css/vendor.css', type: 'css', status: 200, kb: 86, start: 198, dur: 251 },
      { name: '/fonts/inter.woff2', type: 'font', status: 200, kb: 96, start: 205, dur: 320 },
      { name: '/js/app.js', type: 'js', status: 200, kb: 58, start: 210, dur: 188 },
      { name: '/js/charts.js', type: 'js', status: 200, kb: 34, start: 404, dur: 162 },
      { name: '/img/hero-tide.jpg', type: 'img', status: 200, kb: 640, start: 402, dur: 880 },
      { name: '/sw.js', type: 'js', status: 200, kb: 4, start: 1120, dur: 46 },
      { name: '/api/tides?station=8443970', type: 'xhr', status: 503, kb: 1, start: 1190, dur: 410 },
      { name: '/favicon.svg', type: 'img', status: 200, kb: 2, start: 1610, dur: 38 }
    ];
    const TC = { doc: '#ff8fb0', css: '#67d4ff', js: '#ffd60a', img: '#ffb340', font: '#d7a6ff', xhr: '#8cc4ff' };
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const TABS = ['html', 'css', 'js', 'console', 'network', 'perf'];
const LABEL = ['HTML', 'CSS', 'JS', 'Console', 'Network', 'Stats'];
const MED = 470, LG = 790;
const fmt = (kb) => kb >= 1000 ? (kb / 1024).toFixed(1) + ' MB' : kb + ' KB';
const total = NET.reduce((a, r) => a + r.kb, 0);
const end = Math.max(...NET.map((r) => r.start + r.dur));
const group = (l) => l === 'error' || l === 'warn' ? l : 'info';
const svg = (d, n = 17) => `<svg viewBox="0 0 24 24" width="${n}" height="${n}" aria-hidden="true"><path d="${d}"/></svg>`;
const LOGO = 'M8 7l-5 5 5 5M16 7l5 5-5 5M13.5 4l-3 16';
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

// Visitors' code runs in an opaque-origin iframe, away from the page and its forms.
let box, calls = new Map(), callId = 0;
function sandbox() {
  box = document.createElement('iframe');
  box.setAttribute('sandbox', 'allow-scripts'); box.hidden = true; box.title = 'Demo JavaScript sandbox';
  const page = '<title>Reading the tide · Tidewater Notes</title><h1>Reading the tide before the tide tables</h1><h2>The wet line</h2><h2>Weed on the chain</h2><div id="tide-chart" data-state="error"></div>';
  const code = `addEventListener('message', async (e) => { let out, ok = true; try { let v = await (0, eval)(e.data.code); if (v instanceof Element) v = v.outerHTML; out = v !== null && typeof v === 'object' ? JSON.stringify(v) : typeof v === 'string' ? JSON.stringify(v) : String(v); } catch (x) { ok = false; out = String(x); } parent.postMessage({ demo: e.data.id, ok, out }, '*'); });`;
  box.srcdoc = page + '<' + 'script>' + code + '</' + 'script>';
  const f = box;
  f.ready = new Promise((r) => { f.onload = r; });
  document.body.append(f);
}
addEventListener('message', (e) => {
  if (!box || e.source !== box.contentWindow || !e.data || !calls.has(e.data.demo)) return;
  const done = calls.get(e.data.demo); calls.delete(e.data.demo); done(e.data);
});
async function run(code) {
  if (!box) sandbox();
  const f = box; await f.ready;
  return new Promise((resolve) => {
    const id = ++callId;
    const t = setTimeout(() => { calls.delete(id); f.remove(); if (box === f) box = null; resolve({ ok: false, out: 'Stopped: the script ran longer than 2 seconds' }); }, 2000);
    calls.set(id, (d) => { clearTimeout(t); resolve(d); });
    f.contentWindow.postMessage({ id, code }, '*');
  });
}

const PAGE = `<div class="tw" ><div class="tw-head"><b data-line="13">Tidewater Notes</b><span><span data-line="15">Journal</span><span data-line="16">Charts</span><span data-line="17">About</span></span></div>
<div data-line="22"><svg viewBox="0 0 390 250" width="390" height="250"><rect width="390" height="250" fill="#d9e7e4"/><circle cx="292" cy="78" r="30" fill="#f2c98d"/><path d="M0 132C60 112 110 120 160 108C220 94 270 118 390 104V160H0Z" fill="#7fa6a1"/><path d="M0 150C80 140 150 152 230 142C300 134 350 146 390 140V250H0Z" fill="#2f6f73"/><path d="M0 196C90 186 170 200 260 192C320 186 360 194 390 190V250H0Z" fill="#c9b38a"/><path d="M30 170H120M160 176H250M280 168H360" stroke="#9cc6c4" stroke-width="2"/></svg></div><p class="cap" data-line="23">Low water at the old quay, just after dawn.</p>
<article><p class="kick" data-line="26">Field log · No. 41</p><h4 data-line="27">Reading the tide before the tide tables</h4><p class="by" data-line="28">The harbour desk · 6 min read</p><p>Long before printed tables, harbour keepers read the water itself: the angle of weed on a mooring chain, the line of wet stone below the quay, the hour the gulls left the flats. Each sign was slow, local and stubbornly reliable.</p><p>This log follows three of those signs through a single spring tide, set against the station gauge up the estuary.</p><div class="chart" data-line="29"><b data-line="30">Tide chart unavailable</b>The gauge feed did not respond. Try again in a few minutes.</div><h5 data-line="32">The wet line</h5><p>Granite darkens as it soaks. On a falling tide the band between dark and dry stone widens quickly at mid-ebb, then slows as the water nears its low.</p></article></div>`;

class Demo {
  constructor(el) {
    const d = el.dataset; this.el = el; this.inert = 'inert' in d;
    this.s = { detent: d.detent, tab: TABS.indexOf(d.tab), files: [0, 0, 0], pretty: true, wrap: false, filter: 'all', open: new Set(), ex: new Set(), extra: [], hit: 0, net: 'all', check: 'Run check now' };
    if ('explain' in d) { this.s.open.add('e5'); this.s.ex.add('e5'); }
    el.innerHTML = `<div class="screen"><div class="device"${this.inert ? ' inert' : ''}>
      <div class="d-page">${PAGE}</div>
      <div class="d-hint g" hidden>Tap anything on the page</div>
      <div class="d-chrome"><button class="d-alert g" data-a="console"><i class="dot red"></i>1 error<i class="dot amber"></i>2 warnings</button>
      <div class="d-bar"><button class="d-round g" data-a="top" aria-label="Scroll page to top">${svg('M6 15l6-6 6 6', 22)}</button><div class="d-addr g" style="display:flex;flex-direction:column;justify-content:center">tidewater.example<small>${fmt(total)} · ${NET.length} requests · ${(end / 1000).toFixed(2)} s</small></div><button class="d-round g blue" data-a="open" aria-label="Open inspector">${svg(LOGO, 24)}<em>3</em></button></div></div>
      <section class="d-sheet" aria-label="Inspector demo"><div class="d-grab"><i></i><div class="d-tabs" role="tablist" aria-label="Inspector panels">${LABEL.map((l, i) => `<button role="tab" data-i="${i}" aria-label="${l}"><span>${l}</span></button>`).join('')}</div></div>
      <div class="d-pager">${LABEL.map((l, i) => `<div class="d-pane" role="tabpanel" aria-label="${l}" data-p="${i}"></div>`).join('')}</div></section></div></div>`;
    if (this.inert) el.setAttribute('aria-hidden', 'true');
    this.dev = el.querySelector('.device'); this.page = el.querySelector('.d-page'); this.sheet = el.querySelector('.d-sheet');
    this.pager = el.querySelector('.d-pager'); this.panes = [...el.querySelectorAll('.d-pane')];
    if (d.shift) this.dev.style.transform = `scale(var(--s)) translateY(-${d.shift}px)`;
    TABS.forEach((_, i) => this.pane(i)); this.layout(); this.mark();
    this.events(); requestAnimationFrame(() => this.jump(false));
    if (!this.inert) new ResizeObserver(() => this.jump(false)).observe(el);
  }
  height() { return this.dragH != null ? this.dragH : { large: LG, medium: MED, closed: 0 }[this.s.detent]; }
  layout() {
    const h = this.height(), p = Math.max(0, Math.min(1, (h - MED) / (LG - MED))), n = 8 * (1 - p), r = 46 * (1 - p);
    Object.assign(this.sheet.style, { height: h + 'px', left: n + 'px', right: n + 'px', bottom: n + 'px', borderRadius: `38px 38px ${r}px ${r}px`, opacity: h ? 1 : 0, visibility: h ? 'visible' : 'hidden' });
    Object.assign(this.page.style, { transform: `scale(${1 - .07 * p}) translateY(${p * 14}px)`, borderRadius: p * 36 + 'px', filter: p ? `brightness(${1 - .45 * p})` : 'none' });
    this.el.querySelector('.d-chrome').classList.toggle('hide', h > 0 || !!this.picking);
  }
  detent(v) { this.s.detent = v; this.dragH = null; this.layout(); }
  mark() { this.el.querySelectorAll('.d-tabs button').forEach((b, i) => { b.setAttribute('aria-selected', i === this.s.tab); b.tabIndex = i === this.s.tab ? 0 : -1; }); this.panes.forEach((p, i) => { p.inert = i !== this.s.tab; }); }
  jump(smooth) { this.lock = Date.now() + (smooth ? 650 : 120); this.pager.scrollTo({ left: this.s.tab * this.pager.clientWidth, behavior: smooth && !reduced() ? 'smooth' : 'instant' }); }
  tab(i) { this.s.tab = i; this.mark(); this.jump(true); }
  show(tab, detent) { this.pick(false); this.detent(detent); this.tab(TABS.indexOf(tab)); clearTimeout(this.jt); this.jt = setTimeout(() => this.jump(false), 700); }
  pick(on) { this.picking = on; this.dev.classList.toggle('picking', on); this.el.querySelector('.d-hint').hidden = !on; if (on) this.detent('closed'); else this.layout(); }
  pane(i) { const p = this.panes[i], st = p.querySelector('.d-scroll'), y = st ? st.scrollTop : 0; p.innerHTML = i < 3 ? this.code(i) : [this.logs, this.net, this.stats][i - 3].call(this); p.classList.toggle('wrapped', i < 3 && this.s.wrap); p.querySelector('.d-scroll').scrollTop = y; }
  code(i) {
    const lang = TABS[i], f = SRC[lang][this.s.files[i]], raw = this.s.pretty ? f.src : minify(lang, f.src);
    const rows = ['']; tokenize(lang, raw).forEach(([t, c]) => t.split('\n').forEach((x, n) => { if (n) rows.push(''); if (x) rows[rows.length - 1] += `<span class="t-${c}">${esc(x)}</span>`; }));
    return `<div class="d-scroll d-code" tabindex="0" aria-label="${f.name}"><div>${rows.map((r, n) => `<div class="ln${!i && this.s.hit === n + 1 ? ' hit' : ''}"><i>${n + 1}</i><span>${r || ' '}</span></div>`).join('')}</div></div><div class="d-tools g"><button data-a="file" aria-label="Switch file, now ${f.name}"><i class="dot ${['pink', 'cyan', 'yellow'][i]}"></i>${f.name}${svg('M7 8l5-4 5 4M7 16l5 4 5-4', 13)}</button><button data-a="pretty" aria-pressed="${this.s.pretty}" aria-label="Pretty print">${svg('M4 6h16M9 12h11M9 18h11M4 10.5l3 2.5-3 2.5')}</button><button data-a="wrap" aria-pressed="${this.s.wrap}" aria-label="Wrap lines">${svg('M4 6h16M4 12h13a3 3 0 0 1 0 6h-4M15 16l-2 2 2 2M4 18h5')}</button><button data-a="copy" aria-label="Copy">${svg('M9 9h11v11H9zM5 15V4h11')}</button></div>`;
  }
  logs() {
    const all = LOGS.concat(this.s.extra), s = this.s;
    return `<div class="d-filters">${[['all', 'All'], ['error', 'Errors'], ['warn', 'Warnings'], ['info', 'Messages']].map(([k, l]) => `<button data-a="filter" data-v="${k}" aria-pressed="${s.filter === k}">${l} ${all.filter((x) => k === 'all' || group(x.level) === k).length}</button>`).join('')}</div><div class="d-scroll d-logs" aria-live="polite">${all.filter((l) => s.filter === 'all' || group(l.level) === s.filter).map((l) => `<div class="log ${l.level}"><button class="log-b" data-a="log" data-v="${l.id}"${l.stack ? ` aria-expanded="${s.open.has(l.id)}"` : ''}><i>${{ error: '×', warn: '!', info: 'i' }[l.level] || '›'}</i><span><span class="log-m">${esc(l.msg)}</span><small>${l.src} · ${l.time}</small></span></button>${l.stack && s.open.has(l.id) ? `<div class="stack">${esc(l.stack)}</div>` : ''}${l.explain ? `<button class="ex" data-a="ex" data-v="${l.id}" aria-expanded="${s.ex.has(l.id)}">${s.ex.has(l.id) ? 'Hide explanation' : 'Explain'}</button>` : ''}${s.ex.has(l.id) ? `<div class="expl"><b>On-device explanation</b>${esc(l.explain)}</div>` : ''}</div>`).join('')}</div><form class="d-repl"><input aria-label="Evaluate JavaScript" placeholder="Evaluate JavaScript" autocomplete="off" autocapitalize="off" spellcheck="false"><button aria-label="Run"><svg class="fill" viewBox="0 0 24 24" width="16" height="16"><path d="M8 5.5l11 6.5-11 6.5z"/></svg></button></form>`;
  }
  net() {
    const n = this.s.net;
    return `<div class="d-scroll d-net" tabindex="0" aria-label="Requests">${NET.map((r) => { const bad = r.status >= 400; return `<div class="req${n !== 'all' && n !== r.type ? ' off' : ''}"><div><span class="ty" style="color:${TC[r.type]}">${r.type}</span><span class="nm">${r.name}</span><span class="st${bad ? ' bad' : ''}">${r.status}</span></div><div><span class="tl"><i style="left:${r.start / end / 1.04 * 100}%;width:${Math.max(2, r.dur / end / 1.04 * 100)}%;background:${bad ? '#ff453a' : TC[r.type]}"></i></span><span class="me">${fmt(r.kb)} · ${r.dur} ms</span></div></div>`; }).join('')}</div>`;
  }
  stats() {
    const G = [['img', 'Images'], ['css', 'CSS'], ['font', 'Fonts'], ['js', 'JS'], ['doc', 'HTML'], ['xhr', 'Fetch']].map(([k, l]) => [k, l, NET.filter((r) => r.type === k).reduce((a, r) => a + r.kb, 0)]);
    const T = [['Load', '1.65', 's', 66, '#ff9f0a', 'Slower than 1.5 s', 1], ['Requests', NET.length, '', 33, '#64d2ff', '1 failed', 1], ['First byte', 182, 'ms', 23, '#30d158', 'Server response'], ['First paint', '0.64', 's', 26, '#30d158', 'Text visible'], ['DOM ready', '1.12', 's', 45, '#ffd60a', 'Scripts parsed'], ['Console', 3, 'issues', 60, '#ff453a', '1 error · 2 warnings', 1]];
    return `<div class="d-scroll d-stats" tabindex="0" aria-label="Page stats"><div class="tile wide"><h6>Page weight</h6><span class="big" style="margin-top:8px">${fmt(total)}</span><div class="split">${G.map(([k, , n]) => `<i style="flex:${n} 0 0;min-width:3px;background:${TC[k]}"></i>`).join('')}</div><div class="legend">${G.map(([k, l, n]) => `<span><i style="background:${TC[k]}"></i>${l}<b>${fmt(n)}</b></span>`).join('')}</div></div>${T.map(([l, v, u, m, c, n, w]) => `<div class="tile sq"><h6>${l}</h6><div><span class="big">${v}<small>${u}</small></span><span class="mt"><i style="width:${m}%;background:${c}"></i></span><span class="nt${w ? ' w' : ''}">${n}</span></div></div>`).join('')}<div class="tile wide"><h6>Site check</h6>Daily at 9:00 AM<button class="chk" data-a="check">${this.s.check}</button></div></div>`;
  }
  events() {
    if (this.inert) return;
    const grab = this.el.querySelector('.d-grab'); let d = null;
    grab.addEventListener('pointerdown', (e) => { if (e.target.closest('button')) return; d = { y: e.clientY, h: this.height(), moved: false }; grab.setPointerCapture(e.pointerId); });
    grab.addEventListener('pointermove', (e) => { if (!d) return; const k = this.dev.getBoundingClientRect().height / 844, dy = (e.clientY - d.y) / k; if (Math.abs(dy) > 4) d.moved = true; if (d.moved) { this.dev.classList.add('drag'); this.dragH = Math.max(140, Math.min(806, d.h - dy)); this.layout(); } });
    const up = () => { if (!d) return; this.dev.classList.remove('drag'); const h = this.height(); this.detent(!d.moved ? (this.s.detent === 'large' ? 'medium' : 'large') : h < 330 ? 'closed' : h < 640 ? 'medium' : 'large'); d = null; };
    grab.addEventListener('pointerup', up); grab.addEventListener('pointercancel', up);
    this.pager.addEventListener('scroll', () => { if (Date.now() < (this.lock || 0) || !this.pager.clientWidth) return; const i = Math.round(this.pager.scrollLeft / this.pager.clientWidth); if (i !== this.s.tab) { this.s.tab = i; this.mark(); } }, { passive: true });
    this.el.querySelector('.d-tabs').addEventListener('keydown', (e) => { const s = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!s) return; e.preventDefault(); this.tab((this.s.tab + s + 6) % 6); this.el.querySelector(`.d-tabs [data-i="${this.s.tab}"]`).focus(); });
    this.page.addEventListener('click', (e) => {
      const t = this.picking && e.target.closest('[data-line]'); if (!t) return;
      this.page.querySelectorAll('.picked').forEach((x) => x.classList.remove('picked')); t.classList.add('picked');
      Object.assign(this.s, { hit: +t.dataset.line, pretty: true }); this.s.files[0] = 0; [0, 1, 2].forEach((i) => this.pane(i));
      this.show('html', 'medium'); this.panes[0].querySelector('.d-scroll').scrollTop = Math.max(0, (this.s.hit - 6) * 19);
    });
    this.el.addEventListener('submit', async (e) => {
      e.preventDefault(); const input = e.target.querySelector('input'), code = input.value.trim(); if (!code) return;
      input.value = ''; const r = await run(code);
      this.s.extra.push({ id: 'r' + this.s.extra.length, level: r.ok ? 'result' : 'error', msg: `› ${code}\n‹ ${r.out}`, src: 'console', time: new Date().toTimeString().slice(0, 8) });
      this.s.filter = 'all'; this.pane(3); const l = this.panes[3].querySelector('.d-logs'); l.scrollTop = l.scrollHeight; this.panes[3].querySelector('input').focus({ preventScroll: true });
    });
    this.el.addEventListener('click', (e) => {
      const t = e.target.closest('.d-tabs button'); if (t) return this.tab(+t.dataset.i);
      const b = e.target.closest('[data-a]'); if (!b) return;
      const s = this.s, i = s.tab, a = b.dataset.a, v = b.dataset.v, flip = (set) => set.has(v) ? set.delete(v) : set.add(v);
      const keep = (n) => { this.pane(n); const q = this.panes[n].querySelector(`[data-a="${a}"]${v ? `[data-v="${v}"]` : ''}`); if (q) q.focus({ preventScroll: true }); };
      if (a === 'open') this.show(TABS[i], 'medium');
      if (a === 'console') this.show('console', 'medium');
      if (a === 'top') this.page.querySelector('.tw').scrollTo({ top: 0, behavior: reduced() ? 'instant' : 'smooth' });
      if (a === 'file') { s.files[i] = (s.files[i] + 1) % SRC[TABS[i]].length; s.hit = 0; keep(i); }
      if (a === 'pretty' || a === 'wrap') { s[a] = !s[a]; s.hit = 0; [0, 1, 2].forEach((n) => this.pane(n)); keep(i); }
      if (a === 'copy') { const f = SRC[TABS[i]][s.files[i]].src; navigator.clipboard?.writeText(s.pretty ? f : minify(TABS[i], f)).then(() => { b.classList.add('done'); b.setAttribute('aria-label', 'Copied'); setTimeout(() => { b.classList.remove('done'); b.setAttribute('aria-label', 'Copy'); }, 1400); }, () => {}); }
      if (a === 'filter') { s.filter = v; keep(3); }
      if (a === 'log') { flip(s.open); keep(3); }
      if (a === 'ex') { flip(s.ex); keep(3); }
      if (a === 'check' && s.check !== 'Checking…') { s.check = 'Checking…'; keep(5); setTimeout(() => { s.check = 'Checked just now · 1 issue'; this.pane(5); }, 1400); }
    });
  }
  tour(k) {
    const s = this.s;
    if (k === 'pick') return this.pick(true);
    if (k === 'explain') { s.filter = 'all'; s.open.add('e5'); s.ex.add('e5'); this.pane(3); this.show('console', 'large'); const l = this.panes[3].querySelector('.d-logs'); setTimeout(() => { l.scrollTop = l.scrollHeight; }, 550); }
    if (k === 'code') this.show('css', 'large');
    if (k === 'network') this.show('network', 'large');
    if (k === 'repl') { this.pane(3); this.show('console', 'medium'); const i = this.panes[3].querySelector('input'); i.value = "document.querySelectorAll('h2').length"; i.focus({ preventScroll: true }); }
  }
  setNet(v) { this.s.net = v; this.pane(4); this.show('network', 'large'); }
}
window.demos = new Map([...document.querySelectorAll('[data-demo]')].map((el) => [el, new Demo(el)]));

})();
