// Yuzu the capybara: the sunny orange grove, his hay bed and the oranges that float in the hot spring.
import { T, Batch, SP, CYL, TUBE, MAT, rng } from './core.1ba6b29d.js';
import { land, addCol, MK } from './world.1ba6b29d.js';
import { piece, leafy } from './kit.1ba6b29d.js';
import { LEAFMAT } from './nest.1ba6b29d.js';
import { mikanInto } from './chars.1ba6b29d.js';
export const YSPOT = [3, 78], HILL = [166, 77];
export function buildGrove(S) {
  const b = new Batch(.12), Q = rng(64), fr = []; b.add(piece('rndTrunk')); for (const [x, y, z, r] of [[0, 2.55, 0, 1.3], [.8, 2.1, .35, .85], [-.75, 2.2, -.3, .85], [.05, 3.2, 0, .85]]) { leafy(b, Q, '#5f9a48', ['#74b055', '#86c062', '#69a64d'], x, y, z, r, 0, 330); for (let i = 0; i < 9; i++) { const u = Q() * 1.3 - .75, a = i * 2.39996 + x * 3, f = Math.sqrt(1 - Math.min(.99, u * u)); fr.push([x + Math.cos(a) * f * r * 1.02, y + u * r * .84, z + Math.sin(a) * f * r * 1.02]); } }
  for (const [x, y, z] of fr) b.add(SP(9), Q() < .3 ? '#ffb03f' : '#f5932a', [x, y, z], .135).add(SP(6), '#8fc25a', [x, y + .13, z], [.05, .02, .05]);
  const m = new T.InstancedMesh(b.geo(), LEAFMAT, MK.length), o = new T.Object3D(); MK.forEach(([x, z, s], i) => { o.position.set(x, land(x, z) - .05, z); o.rotation.y = i * 1.9; o.scale.setScalar(s); o.updateMatrix(); m.setMatrixAt(i, o.matrix); const c = addCol(x, z, .42 * s); c.leaf = 1.45 * s; }); m.castShadow = m.receiveShadow = true; m.computeBoundingSphere(); S.add(m);
  return { update(x, z) { m.visible = Math.hypot(x - HILL[0], z - HILL[1]) < 95; } };
}
/** His things beside the spring; x is the middle of that room. */
export function buildBath(S, x) {
  const g = new T.Group(); S.add(g); const bed = new Batch(.12), Q = rng(9), [bx, bz] = HAY; bed.add(SP(20), '#c79a4e', [bx, .02, bz], [1.02, .17, .84]);
  for (let i = 0; i < 330; i++) { const a = i * 2.39996, r = Math.sqrt((i + 1) / 330), rim = r > .66 ? 1 : 0, px = bx + Math.cos(a) * r * 1.05, pz = bz + Math.sin(a) * r * .87; bed.add(CYL(1, 1, 4), ['#e3bd6a', '#d1a552', '#f0d084', '#bd9145'][i % 4], [px * 1, .13 + rim * (.02 + Q() * .13), pz], [.015, .3 + Q() * .2, .015], [1.571 + (Q() - .5) * .34, 0, -a + (rim ? (Q() - .5) * 1.1 : Q() * 6.28)]); }
  bed.mesh(MAT.world, g);
  const fl = []; { const b = new Batch(); mikanInto(b, 0, -.125, 0, 1); const geo = b.geo(); for (let i = 0; i < 8; i++) { const a = i * 2.39996 + .4, r = .45 + .5 * Math.sqrt(i / 8), m = new T.Mesh(geo, MAT.char); m.a = a; m.r = r; m.castShadow = true; g.add(m); fl.push(m); } } g.visible = false;
  return { g, update(t) { if (!g.visible) return; fl.forEach((m, i) => { const a = m.a + Math.sin(t * .11 + i) * .35 + t * .02, r = m.r + Math.sin(t * .23 + i * 2) * .06; m.position.set(x + Math.cos(a) * r * 2.05, .385 + Math.sin(t * 1.5 + i * 1.7) * .02, -.7 + Math.sin(a) * r * 1.75); m.rotation.set(Math.sin(t * 1.2 + i) * .16, i + t * .1, Math.cos(t * 1.1 + i * 2) * .16); }); } };
}
export const HAY = [14.75, 2.0], POOL = [12.65, -.95];
