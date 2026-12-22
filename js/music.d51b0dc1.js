// The music game: notes drift down three lanes and she plays the tune by tapping as they reach the rings.
import { snd, hz, clamp } from './core.d51b0dc1.js';
const FONT = '"Zen Maru Gothic","Hiragino Maru Gothic ProN","Noto Sans CJK JP",sans-serif';

// Original tunes. note:length in eighth notes, "-" is a rest. One chord per bar.
export const TUNES = {
  kuru: { ja: 'くるっくーのワルツ', en: 'Coo-coo Waltz', bar: 6, e: .285, coo: 1,
    mel: 'B4:2 D5:2 G5:2 F#5:2 E5:2 D5:2 E5:4 C5:2 D5:6 C5:2 E5:2 A5:2 G5:2 E5:2 D5:2 B4:2 C5:2 E5:2 D5:6 B4:2 D5:2 G5:2 B5:4 G5:2 E5:2 G5:2 C6:2 B5:4 G5:2 A5:2 G5:2 E5:2 D5:2 E5:2 F#5:2 G5:4 D5:2 G5:6',
    ch: 'G2,B3,D4 D3,A3,D4 C3,G3,E4 G2,B3,D4 A2,C4,E4 C3,G3,E4 A2,C4,E4 D3,A3,F#4 G2,B3,D4 E3,B3,G4 C3,G3,E4 G2,B3,D4 A2,C4,E4 D3,A3,F#4 G2,B3,D4 G2,B3,D4' },
  yuyake: { ja: '夕やけのかえり道', en: 'The Sunset Path Home', bar: 8, e: .34,
    mel: 'F#5:2 E5:2 D5:4 B4:2 D5:2 E5:4 G5:2 F#5:2 E5:2 D5:2 E5:6 -:2 F#5:2 A5:2 F#5:4 E5:2 D5:2 B4:4 D5:2 E5:2 F#5:2 E5:2 D5:6 -:2 B5:4 A5:2 F#5:2 A5:4 E5:4 F#5:2 E5:2 D5:2 E5:2 D5:8',
    ch: 'D3,A3,F#4 B2,F#3,D4 G2,D4,B3 A2,E3,C#4 D3,A3,F#4 B2,F#3,D4 G2,D4,B3 D3,A3,F#4 G2,D4,B3 A2,E3,C#4 G2,D4,B3 D3,A3,F#4' },
  hoshi: { ja: 'ほしのこもりうた', en: 'Lullaby of the Stars', bar: 6, e: .37,
    mel: 'A4:4 C5:2 D5:4 C5:2 D5:2 F5:2 D5:2 C5:6 Bb4:4 D5:2 C5:4 A4:2 G4:2 A4:2 Bb4:2 A4:6 D5:4 F5:2 C5:4 A4:2 G4:2 A4:2 G4:2 F4:6',
    ch: 'F2,C4,A3 D3,A3,F4 Bb2,F3,D4 F2,C4,A3 G2,D4,Bb3 F2,C4,A3 C3,G3,E4 F2,C4,A3 Bb2,F3,D4 F2,C4,A3 C3,G3,E4 F2,C4,A3' } };

const parse = s => { let p = 0; const n = []; for (const k of s.mel.split(' ')) { const [a, l] = k.split(':'); if (a !== '-') n.push({ t: p * s.e, d: +l * s.e, f: hz(a) }); p += +l; } const f = [...new Set(n.map(q => q.f))].sort((a, b) => a - b); for (const q of n) q.l = Math.min(2, Math.floor(f.indexOf(q.f) / f.length * 3)); return { n, len: p * s.e, ch: s.ch.split(' ').map(c => c.split(',').map(hz)) }; };

// Sounds of their own, so the background music can rest while they play
const bus = () => { if (!snd.ctx) return null; if (snd.duoOf !== snd.ctx) { snd.duoOf = snd.ctx; const g = snd.duo = snd.ctx.createGain(); g.connect(snd.out); if (snd.rv) g.connect(snd.rv); } snd.duo.gain.value = snd.bgm || snd.sfx ? .62 : 0; return snd.duo; };
const on = () => snd.ctx && snd.ctx.state === 'running';
export function flute(f, d, v = .2, at = 0) { const b = bus(); if (!b || !on()) return; const t = snd.ctx.currentTime + at, o = snd.osc(f, t, v, .035, d * .92 + .16, 'sine', b), c = snd.ctx, l = c.createOscillator(), g = c.createGain(); l.frequency.value = 5.2; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(f * .007, t + .3); l.connect(g); g.connect(o.frequency); l.start(t); l.stop(t + d + .3); snd.osc(f * 2, t, v * .2, .03, d * .7 + .08, 'triangle', b); snd.osc(f * 3, t, v * .05, .02, d * .4 + .05, 'sine', b); }
export function coo(v = .16, at = 0, k = 1) { const b = bus(); if (!b || !on()) return; const t = snd.ctx.currentTime + at; [[392, 0, .13], [494, .15, .13], [440, .32, .42]].forEach(([f, a, d]) => { snd.osc(f * k, t + a, v, .03, d, 'triangle', b, .93); snd.osc(f * k * 2, t + a, v * .18, .03, d * .7, 'sine', b, .93); }); }
export function clap() { const b = bus(), c = snd.ctx; if (!b || !on()) return; const n = c.createBuffer(1, c.sampleRate * .05 | 0, c.sampleRate), q = n.getChannelData(0); for (let i = 0; i < q.length; i++) q[i] = (Math.random() * 2 - 1) * (1 - i / q.length) ** 3; for (let i = 0; i < 46; i++) { const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), t = c.currentTime + i * .05 + Math.random() * .06; s.buffer = n; f.type = 'bandpass'; f.frequency.value = 900 + Math.random() * 900; f.Q.value = 1.1; g.gain.value = .55 * Math.sin(Math.PI * Math.min(1, (i + 6) / 50)); s.connect(f); f.connect(g); g.connect(b); s.start(t); } }

const LANE = ['#ff9fb4', '#ffd257', '#8fcdf0'], DEEP = ['#d8577a', '#c98a17', '#3f87bd'];
// Each lane has its own shape as well as its own color
const shape = (x, l, r) => { x.beginPath(); if (l === 0) for (let i = 0; i < 60; i++) { const a = i * .10472 - 1.571, q = Math.abs(Math.cos((a + 1.571) * 2.5)), n = i % 12 === 0 ? .9 : 1, k = r * 1.1 * n * (.5 + .5 * Math.sqrt(q)); x.lineTo(Math.cos(a) * k, Math.sin(a) * k); } else if (l === 1) for (let i = 0; i < 10; i++) { const a = i * .6283 - 1.571, q = i % 2 ? r * .55 : r * 1.08; x.lineTo(Math.cos(a) * q, Math.sin(a) * q); } else { x.moveTo(0, -r * 1.15); x.bezierCurveTo(r * .45, -r * .4, r * .9, 0, r * .9, r * .35); x.arc(0, r * .18, r * .92, .18, Math.PI - .18); x.bezierCurveTo(-r * .9, 0, -r * .45, -r * .4, 0, -r * 1.15); } x.closePath(); };

/** Plays one tune. Resolves with how many notes she caught. Tapping outside a note just plays softly; nothing is lost. */
export function duet(id, { en, title, onHit, wait = 2.6 } = {}) {
  const s = TUNES[id], P = parse(s), $ = i => document.getElementById(i), box = $('arcade'), cv = $('arcv'), x = cv.getContext('2d');
  return new Promise(res => {
    snd.hold = true; box.hidden = false; box.classList.add('live'); $('art').textContent = title || (en ? s.en : s.ja); $('ars').textContent = '♪0'; $('arn').textContent = en ? 'Tap when a note meets its ring!' : '音符がわっかに重なったら、タップ！'; $('arn').style.opacity = 1;
    let k = 1, W = 0, H = 0, t = -wait, last = performance.now(), a0 = null, hit = 0, great = 0, bar = 0, over = 0, down = [0, 0, 0], fx = [], word = null, raf; const LEAD = 2.1, N = P.n.map(q => ({ ...q })); if (location.hash === '#test') self.DBG = { N, t: () => t, X: l => X(l), Y: () => Y() };
    const fit = () => { k = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * k; cv.height = H * k; }; fit(); addEventListener('resize', fit);
    const X = l => W / 2 + (l - 1) * Math.min(W, 470) * .31, Y = () => H - 88 - Math.min(30, H * .03), R = () => Math.min(44, W * .108);
    const tap = l => { down[l] = 1; if (over || t < -.5) { flute(P.n.find(q => q.l === l)?.f || 440, .25, .07); return; } const q = N.find(q => !q.s && q.l === l && Math.abs(q.t - t) < .27); if (!q) { flute(P.n.find(q => q.l === l).f, .2, .05); return; } const e = Math.abs(q.t - t); q.s = 1; hit++; if (e < .12) great++; flute(q.f, q.d, .24); word = { ja: e < .12 ? (en ? 'Lovely!' : 'ぴったり！') : (en ? 'Nice!' : 'いいね！'), l, a: 1 }; for (let i = 0; i < 6; i++) fx.push({ x: X(l), y: Y(), u: (Math.random() - .5) * 130, v: -90 - Math.random() * 130, a: 1, l, r: 5 + Math.random() * 5 }); $('ars').textContent = '♪' + hit; onHit?.(l, hit); };
    const pd = e => { const b = cv.getBoundingClientRect(), a = e.clientX - b.left; if (e.clientY - b.top < H * .4) return; e.preventDefault(); tap(a < (X(0) + X(1)) / 2 ? 0 : a < (X(1) + X(2)) / 2 ? 1 : 2); }, kd = e => { const l = { a: 0, s: 1, d: 2, arrowleft: 0, arrowdown: 1, arrowright: 2 }[e.key.toLowerCase()]; if (l != null && !e.repeat) tap(l); }; cv.addEventListener('pointerdown', pd); addEventListener('keydown', kd);
    const finish = () => { cancelAnimationFrame(raf); removeEventListener('resize', fit); removeEventListener('keydown', kd); cv.removeEventListener('pointerdown', pd); box.hidden = true; box.classList.remove('live'); $('arn').style.opacity = 0; snd.hold = false; snd.song = null; res({ hit, great, total: N.length }); };
    const chord = i => { const c = P.ch[i], b = bus(); if (!c || !b || !on()) return; const T = snd.ctx.currentTime + Math.max(0, i * s.bar * s.e - t); snd.koto(c[0], T, .5, b); snd.osc(c[0], T, .16, .03, s.bar * s.e * .8, 'sine', b); for (let j = 1; j < s.bar / 2; j++) { snd.koto(c[1], T + j * 2 * s.e, .26, b); snd.koto(c[2], T + j * 2 * s.e, .24, b); } if (s.coo && i % 4 === 3) coo(.17, T - snd.ctx.currentTime + s.e * 2); }; let kon = -wait + .2;
    const loop = now => {
      const dt = Math.min(.05, (now - last) / 1000); last = now; t += dt; if (on()) { const c = snd.ctx.currentTime; if (a0 == null || Math.abs(c - a0 - t) > .2) a0 = c - t; else t += (c - a0 - t) * .12; }
      while (t > kon && kon < -.1) { on() && snd.osc(kon > -.75 ? 1250 : 930, snd.ctx.currentTime, .1, .002, .07, 'triangle', bus()); kon += s.e * 2; } if (t > -.4) $('arn').style.opacity = 0;
      while (bar < P.ch.length && t > bar * s.bar * s.e - .12) chord(bar++); $('arb').style.width = clamp(t / P.len) * 100 + '%'; for (const q of N) if (!q.s && t - q.t > .27) q.s = 2;
      x.setTransform(k, 0, 0, k, 0, 0); x.clearRect(0, 0, W, H); const y1 = Y(), y0 = H * .42, r = R(), lw = Math.min(W, 470) * .29;
      for (let l = 0; l < 3; l++) { const g = x.createLinearGradient(0, y0, 0, H); g.addColorStop(0, '#fff8ea00'); g.addColorStop(.45, '#fff8ea40'); g.addColorStop(1, '#fff8ea8c'); x.fillStyle = g; x.beginPath(); x.roundRect(X(l) - lw / 2, y0, lw, H - y0 + 30, 26); x.fill(); down[l] = Math.max(0, down[l] - dt * 6); x.save(); x.translate(X(l), y1); x.scale(1 - down[l] * .1, 1 - down[l] * .1); x.beginPath(); x.arc(0, 0, r, 0, 7); x.fillStyle = down[l] > .1 ? LANE[l] : '#fffaf0d9'; x.fill(); x.lineWidth = 5; x.strokeStyle = DEEP[l]; x.stroke(); x.globalAlpha = .32; shape(x, l, r * .52); x.fillStyle = DEEP[l]; x.fill(); x.restore(); }
      for (const q of N) { if (q.s === 1) continue; const p = (q.t - t) / LEAD; if (p > 1 || p < -.14) continue; const y = y1 - p * (y1 - y0), a = clamp((1 - p) * 5) * (q.s ? .3 : 1); x.save(); x.globalAlpha = a; if (q.d > s.e * 3) { const h = q.d / LEAD * (y1 - y0) * .55; x.fillStyle = LANE[q.l] + '99'; x.beginPath(); x.roundRect(X(q.l) - 6, Math.max(y0, y - h), 12, y - Math.max(y0, y - h), 6); x.fill(); } x.translate(X(q.l), y); const w = r * (.62 + .1 * (1 - p)); shape(x, q.l, w); x.lineWidth = 7; x.lineJoin = 'round'; x.strokeStyle = '#fffdf6'; x.stroke(); x.fillStyle = LANE[q.l]; x.fill(); x.lineWidth = 2; x.strokeStyle = DEEP[q.l]; x.stroke(); x.fillStyle = '#fff'; x.font = `700 ${w * .95}px ${FONT}`; x.textAlign = 'center'; x.fillStyle = DEEP[q.l]; x.fillText('♪', 0, w * .36); x.restore(); }
      fx = fx.filter(p => { p.a -= dt * 1.5; p.x += p.u * dt; p.y += p.v * dt; p.v += 160 * dt; if (p.a <= 0) return false; x.save(); x.globalAlpha = p.a; x.translate(p.x, p.y); shape(x, p.l, p.r); x.fillStyle = LANE[p.l]; x.fill(); x.restore(); return true; });
      if (word && (word.a -= dt * 1.3) > 0) { x.globalAlpha = Math.min(1, word.a * 2); x.font = `700 21px ${FONT}`; x.textAlign = 'center'; x.lineWidth = 6; x.lineJoin = 'round'; x.strokeStyle = '#fffaf0'; const q = y1 - r - 16 - (1 - word.a) * 20; x.strokeText(word.ja, X(word.l), q); x.fillStyle = DEEP[word.l]; x.fillText(word.ja, X(word.l), q); x.globalAlpha = 1; }
      if (t > P.len + .7) { over = 1; finish(); return; } raf = requestAnimationFrame(loop);
    }; raf = requestAnimationFrame(loop);
  });
}
