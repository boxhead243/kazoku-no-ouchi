// Text boxes, menus, toasts and drifting petals.
import { snd } from './core.f096b4d4.js';
import { ITEMS, icon } from './items.f096b4d4.js';
export const $ = id => document.getElementById(id);
export const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
export const opt = { en: false, name: 'うさぎ', auto: false };
const fill = s => s.replaceAll('{n}', opt.name);
// Puts Japanese text in an element, with English underneath when that setting is on
export function lab(e, ja, en) { e.textContent = fill(ja); if (opt.en && en) e.append(el('small', 'en', fill(en))); return e; }

export const WHO = { me: ['{n}', '{n}', 1.25], mom: ['ママ', 'Mama', 1], dad: ['パパ', 'Papa', .72], sib0: ['リリー', 'Lily', 1.6], sib1: ['テディ', 'Teddy', 1.5], miso: ['ミソ', 'Miso', 1.12], miffy: ['ミフィー', 'Miffy', 1.3], bubu: ['ブブ', 'BuBu', .95], panina: ['パニーナ', 'Panina', 1.36], cooper: ['クーパー', 'Cooper', .88], capu: ['カプチーノ', 'Cappuccino', 1.8], hana: ['ハナコ', 'Hanako', 1.95], kuri: ['クリ', 'Kuri', 1.42], popo: ['ポポ', 'Popo', 1.18], owl: ['フクじい', 'Old Fuku', .6], penny: ['ペニー', 'Pennybun', 1.82], pmom: ['ペニーのママ', "Pennybun's mom", 1.02], moon: ['月うさぎ', 'Moon Rabbit', 1.05], gran: ['おばあちゃん', 'Grandma', .86], yuzu: ['ユズ', 'Yuzu', .66], cub: ['こぐま', 'Bear cub', 1.38], panda: ['フーフー', 'Fufu', .64], ponta: ['ポンタ', 'Ponta', .82], chief: ['ペンペン村長', 'Chief Penpen', .58], koro: ['コロ', 'Koro', 1.55], sango: ['サンゴ', 'Sango', 1.24], zabu: ['ザブ', 'Zabu', .74], neko: ['ペブルズさん', 'Ms. Pebbles', 1.3], okami: ['おかみの、ツバキ', 'Tsubaki the innkeeper', 1.02], yura: ['ユラ', 'Yura', 1.75], ck0: ['ひなペンギン', 'Penguin chick', 1.7], ck1: ['ひなペンギン', 'Penguin chick', 1.75], ck2: ['ひなペンギン', 'Penguin chick', 1.65], yuki: ['ユキ', 'Yuki', 1.18], shiro: ['シロ', 'Shiro', 1.55], kohaku: ['コハク', 'Kohaku', 1.28], toki: ['トキばあ', 'Granny Toki', .8], q: ['？？？', '???', .5] };
let typing = 0, full = '', done = null, choices = null;
const step = () => { clearInterval(typing); typing = 0; $('ja').textContent = full; $('talk').classList.add('done'); if (choices) showChoices(); };
function showChoices() { const p = $('pick'); p.textContent = ''; choices.forEach(([ja, en], i) => { const b = lab(el('button'), ja, en); b.onclick = e => { e.stopPropagation(); snd.play('tap'); p.textContent = ''; choices = null; done(i); }; p.append(b); }); }
export function say(who, ja, en, ch) {
  if (opt.auto) { opt.log?.push([who, ja, en]); return Promise.resolve(typeof opt.auto === 'function' && ch ? opt.auto(ch) : 0); }
  return new Promise(r => { const w = WHO[who]; $('talk').hidden = false; $('talk').classList.remove('done'); $('pick').textContent = ''; $('who').hidden = !w; if (w) { lab($('who'), opt.en ? w[0] + ' ' + w[1] : w[0]); const L = opt.hearts?.(who); if (L != null) { const h = el('i', 'hv'); for (let i = 0; i < 5; i++) h.append(el('b', i < L ? 'on' : '', '\u2665\uFE0E')); $('who').append(h); } } full = fill(ja); choices = ch || null; $('en').textContent = opt.en ? fill(en) : ''; $('en').hidden = !opt.en; let i = 0; clearInterval(typing); typing = setInterval(() => { i++; $('ja').textContent = full.slice(0, i); if (w && i % 3 === 1) snd.play('talk', w[2] * (.94 + Math.random() * .12)); if (i >= full.length) step(); }, 34); done = v => { r(v); }; });
}
export const chat = async (...l) => { for (const [w, ja, en] of l) await say(w, ja, en); };
export const endTalk = () => { $('talk').hidden = true; };
$('talk').addEventListener('click', () => { if (typing) step(); else if (!choices && done) { const d = done; done = null; snd.play('tap'); d(0); } });
addEventListener('keydown', e => { if (!$('talk').hidden && (e.key === ' ' || e.key === 'Enter') && !choices && e.target === document.body) $('talk').click(); });

export function toast(ja, en, img) { if (opt.auto) return; const d = el('div', 'card'), s = el('span'); if (img) { const i = el('img'); i.src = icon(img); i.alt = ''; d.append(i); } lab(s, ja, en); d.append(s); const t = $('toast'); while (t.children.length > 2) t.firstChild.remove(); t.append(d); setTimeout(() => d.remove(), 2600); }
let turn = 0; const more = () => { const p = $('pb'); $('panel').classList.toggle('more', p.scrollHeight - p.clientHeight - p.scrollTop > 6); };
// Buying or selling redraws the list, so keep her place in it
$('pb').addEventListener('scroll', more, { passive: true }); $('pb').addEventListener('click', () => { const p = $('pb'), y = p.scrollTop, n = turn; requestAnimationFrame(() => { if (turn === n && panelOpen) { p.scrollTop = y; more(); } }); }, true); addEventListener('resize', () => panelOpen && more());
let closeCb = null; export let panelOpen = false;
export function panel(ja, en, render, onClose) { $('panel').hidden = false; panelOpen = true; lab($('pt'), ja, en); $('pb').textContent = ''; $('pb').scrollTop = 0; render($('pb')); closeCb = onClose || null; turn++; requestAnimationFrame(more); }
export function closePanel(v) { if (!panelOpen) return; $('panel').hidden = true; panelOpen = false; const c = closeCb; closeCb = null; c?.(v); }
$('px').onclick = () => { snd.play('tap'); closePanel(); }; $('panel').addEventListener('pointerdown', e => { if (e.target === $('panel')) closePanel(); });
addEventListener('keydown', e => { if (e.key === 'Escape') closePanel(); });
export function item(id, n, o = {}) { const I = ITEMS[id], b = el(o.click ? 'button' : 'div', 'it' + (o.off ? ' off' : '')), i = el('img'); i.src = icon(id); i.alt = ''; b.append(i, lab(el('span'), I.ja, I.en)); if (n != null) b.append(el('b', '', '×' + n)); if (o.price != null) { const e = el('em'), a = el('img'); a.src = icon('acorn'); a.alt = 'どんぐり'; e.append(a, String(o.price)); b.append(e); } if (o.click) b.onclick = () => { snd.play('tap'); o.click(); }; return b; }
export const grid = (...c) => { const g = el('div', 'grid'); g.append(...c); return g; };
export const btn = (ja, en, f, alt) => { const b = lab(el('button', 'btn' + (alt ? ' alt' : '')), ja, en); b.onclick = () => { snd.play('tap'); f(b); }; return b; };
export const fade = on => { if (opt.auto) return Promise.resolve(); $('fade').classList.toggle('on', on); return new Promise(r => setTimeout(r, 750)); };

// Only a petal or two, now and then
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches; let nextP = 5;
export function petals(dt, outside, season = 0) { if (calm) return; nextP -= dt; if (nextP > 0) return; nextP = season === 3 ? 2.5 + Math.random() * 3.5 : 6 + Math.random() * 9; if (!outside) return; const n = Math.random() < .35 ? 2 : 1; for (let i = 0; i < n; i++) { const p = el('i', season === 3 ? 'snow' : season === 2 ? 'mom' : season === 1 || Math.random() < .25 ? 'leaf' : ''), W = innerWidth, H = innerHeight, x = Math.random() * W, s = .75 + Math.random() * .5, k = [], a = 18 + Math.random() * 26, d = (Math.random() - .35) * W * .4, r = Math.random() * 360; for (let j = 0; j <= 8; j++) k.push({ transform: `translate(${x + d * j / 8 + Math.sin(j * 1.6) * a}px,${(H + 60) * j / 8}px) rotate(${r + j * 55}deg) rotateX(${j * 70}deg) scale(${s})` }); $('petals').append(p); p.animate(k, { duration: 11000 + Math.random() * 6000, delay: i * 1300, fill: 'backwards', easing: 'linear' }).onfinish = () => p.remove(); } }

// ---- small games ----
export function holdGame(lines) { // staring contest: keep the button pressed
  if (opt.auto) return Promise.resolve(true);
  return new Promise(res => { const T = 9000, g = $('game'), b = $('gt'), R = $('gr'); R.style.transform = 'scale(1)'; let t0 = 0, raf = 0, over = false; g.hidden = false; $('gb').style.width = 0; lab($('gl'), 'おしつづける', 'Hold'); lab($('gp'), 'まばたきしちゃダメ！\nボタンをおしたままにしてね', "Don't blink! Keep holding the button."); const end = v => { if (over) return; over = true; cancelAnimationFrame(raf); b.onpointerdown = b.onpointerup = b.onpointercancel = b.onpointerleave = null; g.hidden = true; res(v); }; const loop = () => { const p = (performance.now() - t0) / T; $('gb').style.width = Math.min(100, p * 100) + '%'; const l = lines[Math.min(lines.length - 1, p * lines.length | 0)]; if ($('gp').dataset.l !== l[0]) { $('gp').dataset.l = l[0]; lab($('gp'), l[0], l[1]); snd.play('talk', 1.3); } R.style.transform = `scale(${1 + Math.sin(p * 60) * .02})`; if (p >= 1) end(true); else raf = requestAnimationFrame(loop); }; b.onpointerdown = e => { b.setPointerCapture?.(e.pointerId); t0 = performance.now(); loop(); }; b.onpointerup = b.onpointercancel = () => t0 && end(false); });
}
export function mochiGame(onHit) { // tap when the ring meets the bowl
  if (opt.auto) return Promise.resolve(9);
  return new Promise(res => { const g = $('game'), b = $('gt'), R = $('gr'), N = 10, B = 1150; let n = -1, hit = 0, t0 = performance.now() + 1600, taken = false, raf; g.hidden = false; $('gb').style.width = 0; lab($('gl'), 'ぺったん', 'Pound'); lab($('gp'), 'わっかが重なったら、タップ！', 'Tap when the rings meet!'); const loop = () => { const t = performance.now() - t0, k = Math.floor(t / B), f = (t / B) % 1; if (t >= 0) { if (k !== n) { n = k; taken = false; if (n >= N) { b.onpointerdown = null; setTimeout(() => { g.hidden = true; res(hit); }, 500); return; } } R.style.transform = `scale(${1.9 - f * 1.2})`; R.style.opacity = taken ? 0 : 1; } else R.style.opacity = 0; raf = requestAnimationFrame(loop); }; b.onpointerdown = () => { const t = performance.now() - t0; if (t < 0 || taken) return; const f = (t / B) % 1; taken = true; if (Math.abs(f - .75) < .15) { hit++; snd.play('pettan'); onHit?.(); lab($('gp'), ['ぺったん！', 'ぺったん、ぺったん！', 'いいちょうし！'][hit % 3], 'Pettan!'); } else { snd.play('tap'); lab($('gp'), f < .75 ? 'はやい、はやい！' : 'おっと、おそい！', f < .75 ? 'Too early!' : 'Too late!'); } $('gb').style.width = hit / N * 100 + '%'; }; loop(); });
}
