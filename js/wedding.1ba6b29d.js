// The place in the sakura forest: an arch of blossoms at the end of a path of pebbles.
import { T, Batch, SP, CYL, CONE, BOX, TOR, RBOX, TUBE, LANT, MAT, rng } from './core.1ba6b29d.js';
import { land, addCol, WED } from './world.1ba6b29d.js';
import { leafy, bloom } from './kit.1ba6b29d.js';
import { LEAFMAT } from './nest.1ba6b29d.js';
export { WED };
const PEB = ['#9ad6d8', '#f7b6c4', '#c9b2f5', '#ffe08a', '#a9d99a', '#f5a98a', '#8fc0ea', '#fff6ea', '#e59ac0'];
export function buildWedding(S) {
  const g = new T.Group(); g.position.set(WED[0], land(...WED), WED[1]); S.add(g); const stay = new T.Group(), day = new T.Group(); g.add(stay, day);
  { // the arch and the heart of pebbles stay for ever
    const b = new Batch(.08), t = new Batch(.1), Q = rng(77), R = [[-1.75, 0, -5.2], [-1.8, 1.5, -5.2], [-1.55, 2.75, -5.2], [-.85, 3.55, -5.2], [0, 3.82, -5.2], [.85, 3.55, -5.2], [1.55, 2.75, -5.2], [1.8, 1.5, -5.2], [1.75, 0, -5.2]];
    for (const d of [-.16, .16]) b.add(TUBE(R.map(p => [p[0], p[1], p[2] + d]), .06, 40, 8), '#c9a27c'); for (let i = 1; i < 8; i++) b.add(CYL(1, 1, 7), '#b98f68', R[i], [.04, .34, .04], [1.571, 0, 0]);
    for (const [x, y, z, r] of [[-1.72, 2.0, -5.2, .5], [-1.4, 2.95, -5.2, .62], [-.6, 3.62, -5.2, .66], [.35, 3.78, -5.2, .62], [1.15, 3.25, -5.2, .64], [1.68, 2.35, -5.2, .52], [-1.78, .45, -5.15, .42], [1.78, .5, -5.15, .46]]) leafy(t, Q, '#ffb9ca', ['#ffd6e0', '#ffe8ee', '#ffc8d6', '#fff3f6'], x, y, z, r, 0, 260);
    for (let i = 0; i < 34; i++) { const u = i / 33, k = Math.min(R.length - 2, Math.floor(u * (R.length - 1))), f = u * (R.length - 1) - k, p = R[k].map((v, j) => v + (R[k + 1][j] - v) * f); bloom(b, p[0] + (Q() - .5) * .4, p[1] + (Q() - .5) * .3, p[2] + .34 + Q() * .12, .1 + Q() * .07, ['#fff', '#ff9fb8', '#ffd9a8', '#e9d3ff'][i % 4], '#f7b733', { rot: [1.2 + Q() * .5, 0, Q() - .5] }); }
    for (let i = 0; i < 46; i++) { const a = i / 46 * 6.2832, x = .062 * 16 * Math.sin(a) ** 3, z = -.062 * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)); b.add(SP(9), PEB[i % 9], [x * 1.25, .06, -3.55 + z * 1.25], [.085, .055, .075], [0, i, 0]); }
    t.mesh(LEAFMAT, stay); b.mesh(MAT.world, stay); }
  { const b = new Batch(.09), l = new Batch(), Q = rng(31);
    // pale aisle with a border of the hundred pebbles, and petals strewn over it
    b.add(RBOX(2.3, .05, 12.2, .02), '#fff3ec', [0, .035, 2.2]); for (let i = 0; i < 64; i++) for (const s of [-1, 1]) b.add(SP(8), PEB[(i * 5 + (s > 0 ? 3 : 0)) % 9], [s * (1.27 + Q() * .07), .06, -3.8 + i * .19], [.085 + Q() * .03, .055, .07 + Q() * .02], [0, Q() * 3, 0]); for (let i = 0; i < 210; i++) b.add(SP(5), ['#ffc4d3', '#ffe0e8', '#ffaabf'][i % 3], [(Q() - .5) * 2.1, .068, -3.7 + Q() * 11.8], [.075, .008, .05], [0, Q() * 6, 0]);
    // posts with flowers along the aisle and lamps
    for (let i = 0; i < 5; i++) for (const s of [-1, 1]) { const x = s * 1.62, z = -2.4 + i * 2.35; b.add(CYL(.9, 1, 9), '#d9b48c', [x, .52, z], [.045, 1.04, .045]); for (let k = 0; k < 7; k++) { const a = k * 2.4; bloom(b, x + Math.cos(a) * .12, 1.08 + (k % 3) * .06, z + Math.sin(a) * .12, .09, ['#fff', '#ffb6c9', '#ffe07a'][(k + i) % 3]); } b.add(TUBE([[x, 1.0, z], [x + s * .03, .82, z + 1.17], [x, 1.0, z + 2.35]].map((p, j) => i === 4 && j ? [x, 1.0, z] : p), .022, 12, 6), '#fff'); l.add(SP(12), '#ffe2a8', [x - s * .02, .2, z + .55], [.1, .13, .1]); b.add(CYL(1, .9, 14), '#fffaf2', [x - s * .02, .07, z + .55], [.13, .09, .13]); }
    // tall poles, strings of light and paper lanterns
    const PO = [[-6.4, -5.4], [6.4, -5.4], [-6.6, 7.6], [6.6, 7.6], [-6.8, 1], [6.8, 1]]; for (const [x, z] of PO) { b.add(CYL(1, 1, 9), '#8a5d3f', [x, 2.1, z], [.075, 4.2, .075]); for (let k = 0; k < 6; k++) bloom(b, x + Math.cos(k * 1.05) * .14, 4.2, z + Math.sin(k * 1.05) * .14, .12, k % 2 ? '#ffb6c9' : '#fff'); }
    const str = (p, q, n, sag, lan) => { const L = []; for (let i = 0; i <= n; i++) { const t = i / n; L.push([p[0] + (q[0] - p[0]) * t, 4.15 - Math.sin(t * Math.PI) * sag, p[1] + (q[1] - p[1]) * t]); } b.add(TUBE(L, .014, 30, 5), '#6a4a3a'); for (let i = 1; i < n; i++) { const [x, y, z] = L[i]; if (lan && i % 3 === 0) l.add(LANT(), i % 2 ? '#ffd9a0' : '#ffc0cc', [x, y - .24, z], [.17, .2, .17]); else l.add(SP(9), '#ffe6ae', [x, y - .07, z], [.055, .07, .055]); } }; str(PO[0], PO[4], 9, .5, 1); str(PO[4], PO[2], 9, .5, 1); str(PO[1], PO[5], 9, .5, 1); str(PO[5], PO[3], 9, .5, 1); str(PO[0], PO[1], 15, .3); str(PO[4], PO[5], 16, .75, 1); str(PO[2], PO[3], 16, .8, 1);
    // the cake, with a pebble heart on top
    const cx = 5.2, cz = -4.6; b.add(CYL(1, 1, 30), '#fffaf4', [cx, .42, cz], [.95, .84, .95]).add(CYL(1, 1, 30), '#ffe3ea', [cx, .85, cz], [1.0, .04, 1.0]); for (let i = 0; i < 16; i++) b.add(SP(8), '#ffc4d3', [cx + Math.cos(i * .3927) * .96, .74 - (i % 2) * .05, cz + Math.sin(i * .3927) * .96], [.13, .09, .05], [0, -i * .3927 + 1.57, 0]); for (const [y, r] of [[1.08, .62], [1.5, .46], [1.86, .3]]) { b.add(CYL(1, 1, 30), '#fffdf8', [cx, y, cz], [r, .4, r]); for (let i = 0; i < 14; i++) b.add(SP(8), i % 2 ? '#ffd3de' : '#fff', [cx + Math.cos(i * .449) * r, y + .2, cz + Math.sin(i * .449) * r], [.065, .05, .065]); for (let i = 0; i < 5; i++) b.add(SP(9), '#e8434a', [cx + Math.cos(i * 1.257 + y) * r * .82, y + .245, cz + Math.sin(i * 1.257 + y) * r * .82], [.05, .06, .05]); } for (const d of [-1, 1]) b.add(SP(12), '#ff8fa8', [cx + d * .055, 2.2, cz], [.085, .085, .06]); b.add(SP(10), '#ff8fa8', [cx, 2.13, cz], [.1, .1, .058], [0, 0, .785]);
    b.mesh(MAT.world, day); l.mesh(MAT.glow, day).castShadow = false; }
  const cols = [[-1.78, -5.2, .3], [1.78, -5.2, .3]].map(([x, z, r]) => { const c = addCol(WED[0] + x, WED[1] + z, r); c.r0 = r; c.r = -9; return c; }); stay.visible = day.visible = false;
  return { g, /** 0 nothing, 1 the wedding, 2 the arch that stays */ set(v) { stay.visible = v > 0; day.visible = v === 1; cols.forEach(c => { c.r = v ? c.r0 : -9; }); this.v = v; }, v: 0, update(x, z) { g.visible = Math.hypot(x - WED[0], z - WED[1]) < 105; } };
}
export const cakeAt = [WED[0] + 5.2, WED[1] - 4.6];
/** The ring in its shell, for the moment he opens it. */
export function ringBox() {
  const g = new T.Group(), b = new Batch(), l = new Batch(); for (const [s, r] of [[1, 0], [-1, -1.15]]) for (let i = -4; i <= 4; i++) b.add(SP(12), i % 2 ? '#ffe4da' : '#fff6ee', [i * .075 * Math.cos(i * .1), s > 0 ? .06 : .3, s > 0 ? .02 : -.2], [.06, s > 0 ? .05 : .22, s > 0 ? .24 : .05], [0, i * .09, 0]); b.add(SP(20), '#c9486a', [0, .11, .02], [.24, .05, .18]);
  b.add(TOR(.14, 34), '#f2cc62', [0, .27, .03], [.115, .115, .11]); for (let i = 0; i < 6; i++) b.add(SP(6), '#f2cc62', [Math.cos(i * 1.047) * .045, .395, .03 + Math.sin(i * 1.047) * .045], [.013, .04, .013]); gem(l, [0, .435, .03], .085); b.mesh(MAT.char, g); const m = l.mesh(new T.MeshLambertMaterial({ vertexColors: true, emissive: '#bfe6ff', emissiveIntensity: .45, flatShading: true }), g); m.castShadow = false; return g;
}
/** A cut stone: pointed below, flat on top. */
export function gem(b, [x, y, z], r, c = '#eafaff') { b.add(CYL(1, .62, 8), '#ffffff', [x, y + r * .42, z], [r * .66 / .66 * .72, r * .28, r * .72], [Math.PI, 0, 0]).add(CYL(1, .02, 8), c, [x, y - r * .2, z], [r, r * .98, r]).add(CYL(.72, 1, 8), '#d6f1ff', [x, y + r * .4, z], [r, r * .24, r]); return b; }
// Where everyone stands: [small in front, tall behind]
export const BIGS = ['dad', 'mom', 'gran', 'panda', 'moon', 'chief', 'owl', 'toki'], MIDS = ['miffy', 'miso', 'popo', 'kuri', 'ponta', 'sango', 'zabu', 'yuki', 'kohaku', 'panina', 'cooper', 'cub'], SMALL = ['sib0', 'sib1', 'penny', 'koro', 'shiro', 'capu', 'hana'];
