// The little midnight mochi cart, and the cotton that grows near home.
import { T, Batch, SP, CYL, CONE, BOX, TOR, RBOX, TUBE, LANT, MAT } from './core.3054d54e.js';
import { land, near } from './world.3054d54e.js';
import { itemGeo } from './items.3054d54e.js';
import { FXZ } from './fest.3054d54e.js';
const FONT = '"Zen Maru Gothic","Hiragino Maru Gothic ProN","Noto Sans CJK JP",sans-serif';
export const CART = [FXZ[0] + .9, FXZ[1] + 5.3], CARTP = [CART[0], CART[1] - 1.15], BENCH = [CART[0] - .2, CART[1] + 2.35], COTTON = [[-14, 20], [9, 27], [-24, 27], [22, 24], [-6, 33], [15, 36]];
export function buildCart(S) {
  const g = new T.Group(); g.position.set(CART[0], land(...CART), CART[1]); S.add(g); const b = new Batch(.08), l = new Batch(), W1 = '#6b4630', W2 = '#a06a42';
  b.add(RBOX(2.7, .62, .95, .05), W2, [0, .78, 0]).add(BOX(), '#d9a878', [0, 1.13, .04], [2.95, .07, 1.2]); for (let i = 0; i < 9; i++) b.add(BOX(), W1, [-1.24 + i * .31, .78, .485], [.03, .56, .02]); for (const x of [-1, 1]) { b.add(TOR(.1, 26), W1, [x * 1.0, .38, .56], [.36, .36, .36]).add(CYL(1, 1, 10), W1, [x * 1.0, .38, .56], [.07, .12, .07], [1.571, 0, 0]); for (let i = 0; i < 4; i++) b.add(BOX(), W1, [x * 1.0, .38, .56], [.66, .035, .03], [0, 0, i * .785]); for (const z of [-.42, .42]) b.add(CYL(1, 1, 8), W1, [x * 1.34, 1.9, z], [.05, 1.7, .05]); }
  b.add(CYL(1, 1, 8), W1, [-1.7, .72, .1], [.04, .9, .04], [0, 0, 1.4]); for (const s of [-1, 1]) for (let i = 0; i < 11; i++) b.add(BOX(), i % 2 ? '#fff6e4' : '#b5493a', [-1.5 + i * .3, 2.83 - Math.abs(s) * .0, s * .4], [.3, .05, .92], [s * .42, 0, 0]); b.add(BOX(), W1, [0, 3.03, 0], [3.4, .08, .1]);
  for (let i = 0; i < 4; i++) b.add(BOX(), '#2f3f6d', [-1.02 + i * .68, 2.36, .5], [.62, .52, .02], [.04, 0, 0]);
  // brazier, mochi on the grill, plates
  b.add(CYL(1, .85, 24), '#7d7f86', [.75, 1.27, .05], [.36, .22, .36]); l.add(CYL(1, 1, 24), '#ff8a3d', [.75, 1.375, .05], [.32, .02, .32]); for (let i = 0; i < 5; i++) b.add(BOX(), '#4a4a50', [.55 + i * .1, 1.41, .05], [.015, .012, .62]); for (const [x, z] of [[.62, -.05], [.85, .02], [.7, .2]]) b.add(SP(12), '#fffaf0', [x, 1.45, z], [.1, .06, .085]).add(SP(8), '#d9a860', [x + .01, 1.495, z], [.05, .018, .04]);
  for (const [id, x, z] of [['m_kinako', -.95, .22], ['m_anko', -.35, .22], ['m_isobe', .12, .3]]) { const q = itemGeo(id).clone(); q.baked = 1; b.add(q, '#fff', [x, 1.17, z], .92, [0, x, 0]); } for (let i = 0; i < 6; i++) b.add(SP(12), '#fffdf6', [-.72 + (i % 3) * .17, 1.24 + (i / 3 | 0) * .11, -.25], [.09, .065, .08]);
  b.mesh(MAT.world, g); { const L = new Batch(); for (const x of [-1.62, 1.62]) { L.add(LANT(), '#ff9a5c', [x, 2.32, .42], [.24, .33, .24]); } L.mesh(MAT.glow, g).castShadow = false; } l.mesh(MAT.glow, g).castShadow = false;
  { const c = document.createElement('canvas'); c.width = 512; c.height = 96; const x = c.getContext('2d'); x.fillStyle = '#fff6e0'; x.font = `700 74px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle'; ['お', 'も', 'ち', '♡'].forEach((t, i) => x.fillText(t === '♡' ? '屋' : t, 64 + i * 128, 52)); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; const m = new T.Mesh(new T.PlaneGeometry(2.72, .5), new T.MeshLambertMaterial({ map: t, transparent: true })); m.position.set(0, 2.36, .52); g.add(m); }
  // a log to sit on
  { const q = new Batch(.1); q.add(CYL(1, 1, 16), '#8a6242', [-.2, .24, 2.75], [.27, 2.5, .27], [0, 0, 1.571]).add(CYL(1, 1, 16), '#d9b483', [1.06, .24, 2.75], [.24, .02, .24], [0, 0, 1.571]).add(CYL(1, 1, 16), '#d9b483', [-1.46, .24, 2.75], [.24, .02, .24], [0, 0, 1.571]); q.mesh(MAT.world, g); }
  const lamp = new T.PointLight('#ffb066', 0, 9, 1.6); lamp.position.set(0, 2.1, 1.3); g.add(lamp); g.visible = false; g.lit = v => { g.visible = v; lamp.intensity = v ? 9 : 0; }; return g;
}
