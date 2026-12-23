// Pennybun's story: the pastries at the moon shrine, the moonbeam at night and the dark screen where the Moon Rabbit says thank you.
import { T, Batch, SP, CYL, MAT } from './core.3054d54e.js';
import { land, CAFE } from './world.3054d54e.js';
import { itemGeo } from './items.3054d54e.js';
import { moon } from './chars.3054d54e.js';
export const PSPOT = [CAFE[0] - 1.75, CAFE[1] + 1.35], SHR = [2, -168.6], CHARM = [1.3, -164.35];
/** Two pastries on the step of the little shrine. */
export function buildOffer(S) {
  const g = new T.Group(); g.position.set(SHR[0], land(...SHR) + .15, SHR[1] + 1.45); S.add(g); const b = new Batch(); b.add(CYL(1, 1, 30), '#e9d9b8', [0, .015, 0], [.62, .03, .3]);
  for (const [id, x] of [['p_croissant', -.28], ['p_usagi', .28]]) { const q = itemGeo(id).clone(); q.baked = 1; b.add(q, '#fff', [x, .03, 0], 1.0, [0, x * -.6, 0]); } b.mesh(MAT.world, g); g.visible = false; return g;
}
/** What she and Pennybun carry on the way. */
export const parcel = () => { const m = new T.Mesh(itemGeo('ppan'), MAT.item); m.castShadow = true; return m; };
/** A soft shaft of moonlight. */
export function buildBeam(S) {
  const g = new T.CylinderGeometry(.75, 1.35, 13, 36, 1, true), a = new Float32Array(g.attributes.position.count * 3); for (let i = 0; i < a.length / 3; i++) { const v = .12 + .88 * (g.attributes.position.getY(i) / 13 + .5); a[i * 3] = v; a[i * 3 + 1] = v * .95; a[i * 3 + 2] = v * .74; } g.setAttribute('color', new T.BufferAttribute(a, 3));
  const m = new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, fog: false })); m.visible = false; const m2 = new T.Mesh(g, m.material); m2.scale.set(.62, 1, .62); m.add(m2); m.at = (x, y, z) => m.position.set(x, y + 6.5, z); m.k = v => { m.material.opacity = v * .17; m.visible = v > .01; }; S.add(m); return m;
}
/** The dark place between two days. Its background is the colour the screen fades to. */
export function buildVoid() {
  const S = new T.Scene(); S.background = new T.Color('#2b1c1a'); S.add(new T.HemisphereLight('#dfe4ff', '#4a3a4a', 1.5)); const d = new T.DirectionalLight('#fff1cf', 2.3); d.position.set(-2.5, 6, 5); S.add(d); const o = moon(); o.position.set(1.0, 0, 0); o.rotation.y = -.55; S.add(o);
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), q = x.createRadialGradient(64, 64, 4, 64, 64, 64); q.addColorStop(0, '#fff3c8aa'); q.addColorStop(.45, '#cfd3ff3c'); q.addColorStop(1, '#cfd3ff00'); x.fillStyle = q; x.fillRect(0, 0, 128, 128); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace;
  const pool = new T.Mesh(new T.PlaneGeometry(6.4, 4.2), new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false })); pool.rotation.x = -Math.PI / 2; pool.position.y = -.01; S.add(pool);
  const halo = new T.Sprite(new T.SpriteMaterial({ map: t, transparent: true, depthWrite: false, opacity: .55 })); halo.position.set(1.05, 1.25, -1.2); halo.scale.set(5.4, 5.4, 1); S.add(halo);
  const n = 46, g = new T.BufferGeometry(), p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { p[i * 3] = Math.sin(i * 12.99) * 4.2; p[i * 3 + 1] = (i * 37 % 100) / 13 - .4; p[i * 3 + 2] = -2.4 + Math.cos(i * 7.3) * 1.6; } g.setAttribute('position', new T.BufferAttribute(p, 3)); const st = new T.Points(g, new T.PointsMaterial({ color: '#fff0c4', size: .055, transparent: true, opacity: .8, depthWrite: false })); S.add(st);
  return { S, o, up(dt, t2) { o.up(dt); o.position.y = .05 + Math.sin(t2 * 1.1) * .05; for (let i = 0; i < n; i++) { p[i * 3 + 1] += dt * .09; if (p[i * 3 + 1] > 7.6) p[i * 3 + 1] = -.5; } g.attributes.position.needsUpdate = true; } };
}
