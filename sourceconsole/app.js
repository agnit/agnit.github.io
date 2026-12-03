(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];

// Navigation
const menu = $('.menu'), nav = $('#nav');
const setMenu = (on) => { nav.classList.toggle('open', on); menu.setAttribute('aria-expanded', on); };
menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
nav.addEventListener('click', () => setMenu(false));
addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });
const spy = new IntersectionObserver((es) => es.forEach((e) => { const a = $(`.nav a[href="#${e.target.id}"]`); if (a) a.classList.toggle('on', e.isIntersecting); }), { rootMargin: '-45% 0px -50%' });
$$('main section[id]').forEach((s) => spy.observe(s));

// Liquid: overlapping shapes fuse through a blur + alpha threshold, as in the app's tab switch.
const NS = 'http://www.w3.org/2000/svg', still = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
document.body.insertAdjacentHTML('beforeend', [4, 7].map((b) => `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="goo${b}" x="-20%" y="-60%" width="140%" height="220%" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="${b}"/><feColorMatrix values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 24 -11.5"/></filter></svg>`).join(''));
const setAll = (el, o) => Object.entries(o).forEach(([k, v]) => el.setAttribute(k, v));
// Pours from box A to box B ({x, y: center, w, h}); f runs 0 to 1.
function pour([r1, r2, strand], A, B, f) {
  const blob = (r, b, n) => { const h = n > .02 ? b.h * Math.min(1, n * 1.5) : 0, w = n > .02 ? Math.max(h, b.w * n) : 0; setAll(r, { x: b.x - w / 2, y: b.y - h / 2, width: w, height: h, rx: h / 2 }); };
  blob(r1, A, 1 - f); blob(r2, B, f);
  if (f < .01 || f > .99) return strand.setAttribute('d', '');
  const dx = B.x - A.x, dy = B.y - A.y, len = Math.hypot(dx, dy), k = A.h / 24, s = Math.sin(Math.PI * f);
  const z = len * (1 - (1 - Math.min(1, f * 1.8)) ** 2), a = len * Math.max(0, (f - .45) / .55) ** 2, t = k * (18 - 7 * s) / 2, n = k * (14 - 5 * s) / 2, m = (a + z) / 2;
  setAll(strand, { transform: `translate(${A.x} ${A.y}) rotate(${Math.atan2(dy, dx) * 180 / Math.PI})`, d: `M${a} ${-t}Q${m} ${-n} ${z} ${-t}A${t} ${t} 0 0 1 ${z} ${t}Q${m} ${n} ${a} ${t}A${t} ${t} 0 0 1 ${a} ${-t}Z` });
}
const drops = '<rect/><rect/><path/>';
// The app's slightly under-damped spring.
function spring(x, draw) {
  let v = 0, to = x, raf = 0, last;
  const step = (now) => {
    const dt = clamp((now - last) / 1000, 0, 1 / 30) / 4; last = now;
    for (let i = 0; i < 4; i++) { v += (150 * (to - x) - 21 * v) * dt; x += v * dt; }
    if (Math.abs(to - x) < .002 && Math.abs(v) < .02) { x = to; v = 0; raf = 0; } else raf = requestAnimationFrame(step);
    draw(x);
  };
  draw(x);
  return { go(n) { to = n; if (still.matches) { x = to; v = 0; draw(x); } else if (!raf) { last = performance.now(); raf = requestAnimationFrame(step); } }, redraw() { draw(x); } };
}

// Phones that switch panels
const TABS = ['HTML', 'CSS', 'JS', 'Console', 'Network', 'Stats'], pen = document.createElement('canvas').getContext('2d');
$$('[data-switch]').forEach((el) => {
  let at = +el.dataset.switch, seen = false, hover = false, taken = false;
  const pic = el.innerHTML;
  el.innerHTML = `<div class="screen"><div class="canvas">${pic}<div class="sheet"><div class="strip">${TABS.map((t) => `<img src="img/panel-${t.toLowerCase()}.webp" width="374" height="408" alt="${t} panel">`).join('')}</div><div class="tabs" role="group" aria-label="Panels"><svg class="liq" aria-hidden="true">${TABS.map((t) => `<circle r="3.5" cy="20" fill="${t === 'Console' ? '#ff6961' : 'rgba(255,255,255,.6)'}"/>`).join('')}<g filter="url(#goo4)" opacity=".94">${drops}</g></svg>${TABS.map((t) => `<button aria-label="${t}"><span>${t}</span></button>`).join('')}</div></div></div></div>`;
  const strip = $('.strip', el), btns = $$('.tabs button', el), dots = $$('circle', el), g = [...$('.liq g', el).children], pics = $$('.strip img', el);
  pen.font = '700 11px -apple-system, BlinkMacSystemFont, Inter, system-ui, sans-serif';
  const bw = TABS.map((t) => Math.ceil(pen.measureText(t).width) + 22);
  const sp = spring(at, (raw) => {
    const x = clamp(raw, 0, 5), w = (i) => Math.max(0, 1 - Math.abs(i - x)), slot = (i) => 26 + (bw[i] - 18) * w(i);
    let left = 0; const c = TABS.map((_, i) => { const m = left + slot(i) / 2; left += slot(i); return m; });
    btns.forEach((b, i) => { b.style.width = slot(i) + 'px'; b.firstChild.style.opacity = clamp(w(i) * 2.5 - 1.5, 0, 1); b.firstChild.style.transform = `scale(${.6 + .4 * w(i)})`; });
    dots.forEach((d, i) => setAll(d, { cx: c[i], opacity: 1 - Math.min(1, w(i) * 4) }));
    const a = Math.min(Math.floor(x), 4), box = (i) => ({ x: c[i], y: 20, w: bw[i], h: 24 });
    pour(g, box(a), box(a + 1), x - a);
    strip.style.transform = `translateX(${-x * 374}px)`;
  });
  const go = (i) => { at = i; btns.forEach((b, n) => b.setAttribute('aria-pressed', n === i)); pics.forEach((p, n) => p.setAttribute('aria-hidden', n !== i)); sp.go(i); };
  go(at);
  btns.forEach((b, i) => b.addEventListener('click', () => { taken = true; go(i); }));
  el.addEventListener('focusin', () => { taken = true; });
  el.addEventListener('pointerenter', (e) => { hover = e.pointerType === 'mouse'; }); el.addEventListener('pointerleave', () => { hover = false; });
  new IntersectionObserver((es) => { seen = es[es.length - 1].isIntersecting; }, { threshold: .4 }).observe(el);
  if ('scroll' in el.dataset) { // scrolling past the phone swipes HTML → Stats, and back
    let was = -1;
    const onScroll = () => {
      const r = el.getBoundingClientRect(), mid = (r.top + r.height / 2) / innerHeight;
      const i = clamp(Math.floor((.9 - mid) / .7 * 6), 0, 5);
      if (i !== was) { was = i; go(i); }
    };
    addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onScroll); onScroll();
    return;
  }
  setInterval(() => { if (seen && !hover && !taken && !still.matches && !document.hidden) go((at + 1) % 6); }, 1900);
});

// Hero buttons: scrolling pours the white surface from one into the other.
{
  const row = $('#cta'), [one, two] = $$('.btn', row);
  row.insertAdjacentHTML('afterbegin', `<svg class="liq" aria-hidden="true"><rect class="rest"/><rect class="rest"/><g filter="url(#goo7)">${drops}</g></svg>`);
  row.classList.add('live');
  const rest = $$('.rest', row), g = [...$('g', row).children];
  const box = (b) => ({ x: b.offsetLeft + b.offsetWidth / 2, y: b.offsetTop + b.offsetHeight / 2, w: b.offsetWidth, h: b.offsetHeight });
  const sp = spring(0, (x) => {
    [one, two].forEach((b, i) => { const o = box(b); setAll(rest[i], { x: o.x - o.w / 2, y: o.y - o.h / 2, width: o.w, height: o.h, rx: o.h / 2 }); });
    pour(g, box(one), box(two), clamp(x, 0, 1));
  });
  let on = 0; const onScroll = () => { on = still.matches ? 0 : scrollY > 110 ? 1 : scrollY < 70 ? 0 : on; sp.go(on); };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  new ResizeObserver(() => sp.redraw()).observe(row); document.fonts.ready.then(() => sp.redraw());
}

// Widgets (sample data)
const days = [['6 days ago', .83], ['5 days ago', .76], ['4 days ago', .91], ['3 days ago', .79], ['2 days ago', .86], ['Yesterday', .96], ['Today', 1.65]];
days.forEach(([d, v], i) => {
  const b = document.createElement('button'); b.type = 'button'; b.className = v > 1.5 ? 'slow' : ''; b.setAttribute('aria-label', `${d}: ${v.toFixed(2)} seconds`); b.setAttribute('aria-pressed', i === 6);
  b.innerHTML = `<i style="height:${v / 1.65 * 100}%"></i>`;
  b.onclick = () => { $$('#w-bars button').forEach((x) => x.setAttribute('aria-pressed', x === b)); $('#w-load').textContent = v.toFixed(2) + ' s'; $('#w-label').textContent = 'Load time · ' + d.toLowerCase(); const s = $('#w-state'); s.textContent = i === 6 ? '1 issue' : 'Passed'; s.className = i === 6 ? 'amber-t' : 'green-t'; $('#w-day').textContent = d + ', 9:00 AM'; };
  $('#w-bars').append(b);
});

// Forms
const problem = (f) => {
  const v = f.value.trim();
  if (f.name === 'email') return !v ? 'Enter your email address.' : /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? '' : 'Check the address. It should look like you@example.com.';
  if (f.name === 'name') return v ? '' : 'Enter your name.';
  if (f.name === 'message') return v.length >= 10 ? '' : 'Write at least 10 characters so we can help.';
  return '';
};
const showErr = (f) => {
  const m = problem(f), id = f.id + '-err'; let el = document.getElementById(id);
  f.setAttribute('aria-invalid', !!m);
  if (!m) { if (el) el.remove(); f.removeAttribute('aria-describedby'); return true; }
  if (!el) { el = document.createElement('span'); el.className = 'err'; el.id = id; f.after(el); }
  el.textContent = m; f.setAttribute('aria-describedby', id); return false;
};
$$('[data-form]').forEach((form) => {
  const kind = form.dataset.form, status = $('.status', form), btn = $('button', form), label = btn.textContent;
  const fields = $$('[required]', form);
  const say = (t, c) => { status.textContent = t; status.className = 'status ' + c; };
  fields.forEach((f) => { f.addEventListener('blur', () => { if (f.value) showErr(f); }); f.addEventListener('input', () => { if (f.getAttribute('aria-invalid') === 'true') showErr(f); }); });
  form.addEventListener('submit', async (e) => {
    e.preventDefault(); say('', '');
    const bad = fields.filter((f) => !showErr(f)); if (bad.length) return bad[0].focus();
    btn.disabled = true; btn.textContent = kind === 'subscribe' ? 'Subscribing…' : 'Sending…';
    try {
      const res = await fetch(form.action, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(Object.fromEntries(new FormData(form))), signal: AbortSignal.timeout(15000) });
      if (res.status === 429) return say('Too many attempts. Wait a minute, then try again.', 'bad');
      if (!res.ok) throw new Error(res.status);
      say(kind === 'subscribe' ? 'Subscribed. We’ll email you when a new version ships.' : 'Message sent. Thanks for writing.', 'ok');
      form.reset(); sync();
    } catch { say(`${kind === 'subscribe' ? 'You aren’t subscribed yet' : 'Your message wasn’t sent'}: the server didn’t accept it. What you typed is still here, so you can try again.`, 'bad'); }
    finally { btn.disabled = false; btn.textContent = label; }
  });
});
const msg = $('#c-msg');
function sync() { $('.count').textContent = msg.value.length + ' / 2000'; $('[data-bug]').hidden = $('[name=topic]:checked').value !== 'bug'; }
msg.addEventListener('input', sync); $$('[name=topic]').forEach((r) => r.addEventListener('change', sync)); sync();
})();
