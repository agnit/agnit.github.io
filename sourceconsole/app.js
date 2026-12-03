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

// Demos
const hero = demos.get($('[data-hero]'));
$$('[data-tour]').forEach((b) => b.addEventListener('click', () => { hero.tour(b.dataset.tour); hero.el.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }));
const play = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { play.unobserve(e.target); setTimeout(() => demos.get(e.target).detent(e.target.dataset.play), 350); } }), { threshold: .6 });
$$('[data-play]').forEach((el) => play.observe(el));
$$('[data-net]').forEach((b) => b.addEventListener('click', () => { $$('[data-net]').forEach((x) => x.setAttribute('aria-pressed', x === b)); demos.get($('#net-phone')).setNet(b.dataset.net); }));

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
