// Shared helpers: geometry batching, random numbers, music and sound.
import * as T from 'three';
export { T };
export const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const smooth = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
export const lerp = (a, b, t) => a + (b - a) * t;
export const angLerp = (a, b, t) => { let d = (b - a) % 6.28319; if (d > Math.PI) d -= 6.28319; if (d < -Math.PI) d += 6.28319; return a + d * t; };
export const dist = (a, b, c, d) => Math.hypot(a - c, b - d);

// Shapes used everywhere
const cache = {};
const memo = (k, f) => cache[k] || (cache[k] = f());
export const SP = (n = 20) => memo('s' + n, () => new T.SphereGeometry(1, n, Math.round(n * .7)));
export const ICO = (n = 2) => memo('i' + n, () => new T.IcosahedronGeometry(1, n));
export const CYL = (a = 1, b = 1, n = 14) => memo(`c${a},${b},${n}`, () => new T.CylinderGeometry(a, b, 1, n));
export const CONE = (n = 12) => memo('k' + n, () => new T.ConeGeometry(1, 1, n));
export const BOX = () => memo('b', () => new T.BoxGeometry(1, 1, 1));
export const TOR = (r = .2, a = 28, arc = 6.2832) => memo(`t${r},${a},${arc}`, () => new T.TorusGeometry(1, r, 10, a, arc));
// A box with softened edges, sized for real so thin planks stay crisp
const bb = {}; export const BEV = (w, h, d) => { const k = [w, h, d].map(v => Math.abs(v).toFixed(2)).join(); return bb[k] ||= (() => { const H = [Math.abs(w) / 2, Math.abs(h) / 2, Math.abs(d) / 2], r = Math.min(.07, Math.min(...H) * .42), p = [], n = [], ix = [], id = (a, x, y, z) => ((x > 0) * 4 + (y > 0) * 2 + (z > 0)) * 3 + a; for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) for (let a = 0; a < 3; a++) { const s = [x, y, z], q = s.map((v, i) => v * (H[i] - (i === a ? 0 : r))), m = s.map((v, i) => i === a ? v : v * .16), l = Math.hypot(...m); p.push(...q); n.push(...m.map(v => v / l)); }
  const tri = (a, b, c) => { const A = [0, 1, 2].map(i => p[b * 3 + i] - p[a * 3 + i]), B = [0, 1, 2].map(i => p[c * 3 + i] - p[a * 3 + i]), N = [A[1] * B[2] - A[2] * B[1], A[2] * B[0] - A[0] * B[2], A[0] * B[1] - A[1] * B[0]], C = [0, 1, 2].map(i => p[a * 3 + i] + p[b * 3 + i] + p[c * 3 + i]); N[0] * C[0] + N[1] * C[1] + N[2] * C[2] > 0 ? ix.push(a, b, c) : ix.push(a, c, b); }, quad = (a, b, c, d2) => { tri(a, b, c); tri(b, d2, c); };
  for (let a = 0; a < 3; a++) { const u = (a + 1) % 3, w2 = (a + 2) % 3, at = (sa, su, sw, ax) => { const s = []; s[a] = sa; s[u] = su; s[w2] = sw; return id(ax, ...s); }; for (const s of [-1, 1]) quad(at(s, -1, -1, a), at(s, 1, -1, a), at(s, -1, 1, a), at(s, 1, 1, a)); for (const su of [-1, 1]) for (const sw of [-1, 1]) quad(at(-1, su, sw, u), at(1, su, sw, u), at(-1, su, sw, w2), at(1, su, sw, w2)); } for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) tri(id(0, x, y, z), id(1, x, y, z), id(2, x, y, z));
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); g.setIndex(ix); return g; })(); };
// A crescent moon, open to the right, one unit in radius
export const CRES = () => memo('cres', () => { const s = new T.Shape(); s.absarc(0, 0, 1, .941, 5.342, false); s.absarc(.45, 0, .82, 4.883, 1.4, true); const g = new T.ExtrudeGeometry(s, { depth: .22, bevelSize: .06, bevelThickness: .1, bevelSegments: 3, curveSegments: 22 }); g.translate(-.1, 0, -.11); g.deleteAttribute('uv'); return g; });
// A paper lantern with bamboo ribs; its colour bands come along as shading
export const LANT = () => memo('lant', () => { const p = []; for (let i = 0; i <= 28; i++) { const t = i / 28, y = Math.cos(t * Math.PI), r = Math.max(.42, Math.pow(Math.sin(t * Math.PI), .55)); p.push(new T.Vector2(r * (1 - .035 * (1 - Math.abs(Math.cos(t * 28 * Math.PI / 4)))) * (i === 0 || i === 28 ? .0 : 1), -y)); } const g = new T.LatheGeometry(p, 18), P = g.attributes.position; g.sh = new Float32Array(P.count); for (let i = 0; i < P.count; i++) { const k = i % 29; g.sh[i] = (k % 4 === 0 ? .74 : 1) * (.8 + .28 * (1 - Math.abs(P.getY(i)) ** 1.6)); } return g; });
// Boulders: a ball cut by a few planes, then softened
export const ROCK = (s = 1, n = 3) => memo('rk' + s + n, () => { const g = new T.IcosahedronGeometry(1, n).deleteAttribute('uv'), R = rng(s * 971 + 13), cut = [...Array(13)].map(() => { const u = R() * 2 - 1, a = R() * 6.283, f = Math.sqrt(1 - u * u); return [Math.cos(a) * f, u, Math.sin(a) * f, .7 + R() * .24]; }), P = g.attributes.position; for (let i = 0; i < P.count; i++) { let x = P.getX(i), y = P.getY(i), z = P.getZ(i), r = 1.06; for (const c of cut) { const d = x * c[0] + y * c[1] + z * c[2]; if (d > .05) { const q = c[3] / d; const h = Math.max(0, .06 - Math.abs(r - q)) / .06; r = Math.min(r, q) - h * h * .015; } } r += .018 * Math.sin(x * 9 + s) * Math.sin(y * 8) * Math.sin(z * 9); P.setXYZ(i, x * r, y * r, z * r); } g.computeVertexNormals(); // blend towards one smooth skin
  const key = {}, N = g.attributes.normal; for (let i = 0; i < P.count; i++) { const k = [P.getX(i), P.getY(i), P.getZ(i)].map(v => v.toFixed(3)).join(); (key[k] ||= []).push(i); } for (const k in key) { const v = new T.Vector3(); for (const i of key[k]) v.add(new T.Vector3().fromBufferAttribute(N, i)); v.normalize(); for (const i of key[k]) N.setXYZ(i, v.x, v.y, v.z); } return g; });
export const RBOX = (w, h, d, r = .06) => {
  const s = new T.Shape(), x = w / 2 - r, y = h / 2 - r;
  s.absarc(x, y, r, 0, 1.571); s.absarc(-x, y, r, 1.571, 3.1416); s.absarc(-x, -y, r, 3.1416, 4.712); s.absarc(x, -y, r, 4.712, 6.283);
  const b = Math.min(r, d / 2.5) * .6, g = new T.ExtrudeGeometry(s, { depth: d - b * 2, bevelSize: b, bevelThickness: b, bevelSegments: 2, curveSegments: 4 });
  g.translate(0, 0, -(d / 2 - b)); return g;
};
export const TUBE = (pts, r, n = 16, k = 8) => new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p))), n, r, k);

const LCOL = new Set(['#ff8658', '#fff0c4', '#ff6f6f', '#dcebff', '#fff4cf', '#ffb552']);
// Collects many coloured shapes into one mesh, so a whole character is a few draw calls
const O = new T.Object3D(), NM = new T.Matrix3(), V = new T.Vector3(), C = new T.Color();
export class Batch {
  constructor(shade = 0) { this.lantern = !shade; this.p = []; this.n = []; this.c = []; this.i = []; this.shade = shade; }
  add(geo, col, pos = [0, 0, 0], sc = 1, rot = [0, 0, 0]) {
    if (geo === cache.b) { const s = Array.isArray(sc) ? sc : [sc, sc, sc]; geo = BEV(...s); sc = [1, 1, 1]; } else if (this.lantern && geo.type === 'SphereGeometry' && LCOL.has(col)) geo = LANT();
    O.position.set(...pos); Array.isArray(sc) ? O.scale.set(...sc) : O.scale.setScalar(sc); O.rotation.set(...rot); O.updateMatrix(); NM.getNormalMatrix(O.matrix);
    const P = geo.attributes.position, N = geo.attributes.normal, b = this.p.length / 3; C.set(col ?? '#fff');
    const BC = geo.baked && geo.attributes.color; for (let i = 0; i < P.count; i++) {
      V.fromBufferAttribute(P, i).applyMatrix4(O.matrix); this.p.push(V.x, V.y, V.z);
      V.fromBufferAttribute(N, i).applyMatrix3(NM).normalize(); this.n.push(V.x, V.y, V.z);
      const k = (this.shade ? 1 + this.shade * V.y : 1) * (geo.sh ? geo.sh[i] : 1); BC ? this.c.push(BC.getX(i) * C.r * k, BC.getY(i) * C.g * k, BC.getZ(i) * C.b * k) : this.c.push(C.r * k, C.g * k, C.b * k);
    }
    if (geo.index) for (const q of geo.index.array) this.i.push(q + b); else for (let q = 0; q < P.count; q++) this.i.push(q + b);
    return this;
  }
  geo() {
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(this.n, 3)); g.setAttribute('color', new T.Float32BufferAttribute(this.c, 3));
    g.setIndex(this.i); return g;
  }
  mesh(mat = MAT.world, par) { const m = new T.Mesh(this.geo(), mat); m.castShadow = m.receiveShadow = true; par && par.add(m); return m; }
}
export const MAT = {
  world: new T.MeshLambertMaterial({ vertexColors: true }),
  item: new T.MeshLambertMaterial({ vertexColors: true }),
  char: new T.MeshPhysicalMaterial({ vertexColors: true, roughness: .9, sheen: .35, sheenRoughness: .5, sheenColor: new T.Color('#fff0e2') }),
  glow: new T.MeshBasicMaterial({ vertexColors: true }),
  eye: new T.MeshBasicMaterial({ vertexColors: true }),
};

// ---------- Sound ----------
const NOTE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
export const hz = n => { const m = n.match(/^([A-G])(#|b)?(\d)$/); return 440 * 2 ** ((NOTE[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + (m[3] - 4) * 12 - 9) / 12); };
// Original tunes. Each token is note:length in eighth notes, "-" is a rest.
const SONGS = {
  yoko: { bpm: 88, lead: ['box', 'flute'], mel: ['A4:1 C5:1 F5:2 E5:1 C5:1 D5:2 C5:3 A4:1 G4:2 A4:2 Bb4:1 D5:1 G5:2 F5:1 D5:1 E5:2 C5:6 -:2 A5:2 G5:1 F5:1 D5:2 F5:2 E5:2 C5:1 A4:1 D5:4 Bb4:1 D5:1 F5:1 D5:1 E5:2 G5:2 F5:6 -:2',
    'C5:2 D5:1 F5:1 A5:2 G5:2 F5:3 D5:1 C5:4 D5:2 F5:1 G5:1 Bb5:2 A5:2 G5:6 -:2 A5:1 Bb5:1 A5:1 G5:1 F5:2 D5:2 E5:1 F5:1 G5:2 C5:4 D5:2 G5:2 F5:1 E5:1 D5:2 F5:6 -:2'],
    ch: 'F2,C3,A3,E4 D3,A3,C4,F4 G2,D3,Bb3,F4 C3,G3,Bb3,E4 F2,C3,A3,C4 A2,E3,G3,C4 G2,D3,Bb3,D4 F2,C3,A3,C4' },
  onsen: { bpm: 66, lead: ['flute', 'box'], mel: ['D5:3 E5:1 G5:2 A5:2 G5:3 E5:1 D5:4 E5:2 D5:1 B4:1 A4:2 G4:2 A4:6 -:2 B4:3 D5:1 E5:2 G5:2 A5:3 G5:1 E5:4 D5:2 E5:1 D5:1 B4:2 A4:2 G4:6 -:2', 'G4:4 A4:2 B4:2 D5:6 -:2 E5:4 D5:2 B4:2 A4:6 -:2 B4:4 D5:2 E5:2 G5:6 -:2 E5:2 D5:2 B4:2 A4:2 G4:6 -:2'], ch: 'G2,D3,G3,B3 D3,A3,D4,F#4 G2,D3,G3,B3 D3,A3,D4,F#4 E3,B3,E4,G4 C3,G3,C4,E4 D3,A3,D4,F#4 G2,D3,G3,B3' },
  day: { bpm: 92, lead: ['box', 'flute'], mel: ['A4:1 B4:1 D5:2 E5:1 D5:1 B4:2 A4:2 F#4:2 A4:4 B4:1 D5:1 E5:2 F#5:1 E5:1 D5:2 E5:6 -:2 F#5:2 E5:1 D5:1 B4:2 D5:2 A4:2 B4:1 A4:1 F#4:4 E4:1 F#4:1 A4:2 B4:2 A4:1 F#4:1 D5:6 -:2',
    'F#5:3 A5:1 F#5:2 E5:2 D5:3 E5:1 B4:4 D5:2 E5:1 F#5:1 A5:2 F#5:2 E5:6 -:2 B5:2 A5:1 F#5:1 E5:2 D5:2 E5:2 F#5:1 E5:1 D5:2 B4:2 A4:1 B4:1 D5:2 E5:2 C#5:2 D5:6 -:2'],
    ch: 'D3,A3,D4,F#4 B2,F#3,B3,D4 G2,D3,G3,B3 A2,E3,A3,C#4 G2,D3,G3,B3 D3,A3,D4,F#4 E3,B3,E4,G4 D3,A3,D4,F#4' },
  night: { bpm: 66, lead: ['flute', 'box'], mel: ['D5:3 C5:1 A4:4 G4:2 A4:2 C5:4 D5:2 F5:2 D5:2 C5:2 A4:6 -:2 G4:2 A4:2 C5:3 D5:1 A4:4 G4:4 F4:2 G4:2 A4:2 C5:2 D5:6 -:2',
    'F5:4 D5:2 C5:2 A4:6 -:2 C5:2 D5:2 F5:4 G5:2 F5:2 D5:4 C5:4 A4:2 G4:2 A4:6 -:2 F4:2 G4:2 C5:2 A4:2 G4:3 A4:1 D4:4'],
    ch: 'D3,A3,D4,F4 F2,C3,A3,C4 Bb2,F3,Bb3,D4 A2,E3,A3,C4 G2,D3,Bb3,D4 F2,C3,A3,C4 C3,G3,C4,E4 D3,A3,D4,F4' },
  fest: { bpm: 112, lead: ['flute', 'flute'], mel: ['D5:1 D5:1 E5:1 G5:1 A5:2 G5:1 E5:1 D5:2 E5:1 D5:1 B4:2 A4:2 B4:1 D5:1 E5:2 G5:1 E5:1 D5:2 E5:6 -:2 A5:2 B5:1 A5:1 G5:2 E5:2 G5:1 A5:1 G5:1 E5:1 D5:4 B4:1 D5:1 E5:1 D5:1 B4:2 A4:2 G4:2 A4:2 B4:2 -:2',
    'B5:2 A5:1 G5:1 A5:2 E5:2 G5:2 E5:1 D5:1 E5:4 A5:1 G5:1 E5:1 G5:1 D5:2 B4:2 D5:6 -:2 E5:1 E5:1 G5:1 E5:1 D5:2 B4:2 D5:1 E5:1 D5:1 B4:1 A4:4 B4:2 D5:2 E5:2 D5:1 B4:1 G4:6 -:2'],
    ch: 'G2,D3,G3,B3 G2,D3,G3,D4 E3,B3,E4,G4 A2,E3,A3,C#4 C3,G3,C4,E4 G2,D3,G3,B3 D3,A3,D4,F#4 G2,D3,G3,B3' },
  sea: { bpm: 96, lead: ['box', 'flute'], mel: ['C5:1 E5:1 G5:2 A5:1 G5:1 E5:2 D5:2 C5:1 D5:1 E5:4 A4:1 C5:1 E5:2 D5:1 C5:1 A4:2 G4:6 -:2 C5:1 E5:1 G5:2 C6:1 A5:1 G5:2 E5:2 D5:1 E5:1 A5:4 G5:1 E5:1 D5:2 C5:1 D5:1 E5:1 D5:1 C5:6 -:2',
    'A5:3 G5:1 E5:2 G5:2 A5:2 C6:2 A5:4 G5:3 E5:1 D5:2 E5:2 C5:6 -:2 F5:2 E5:1 F5:1 A5:2 G5:2 E5:3 D5:1 C5:4 D5:1 E5:1 G5:2 E5:2 D5:2 C5:6 -:2'],
    ch: 'C3,G3,C4,E4 G2,D3,G3,B3 A2,E3,A3,C4 C3,G3,C4,E4 F2,C3,F3,A3 E3,B3,E4,G4 G2,D3,G3,B3 C3,G3,C4,E4' },
  snow: { bpm: 74, lead: ['box', 'box'], mel: ['E5:2 B4:1 E5:1 G5:2 F#5:2 E5:3 D5:1 B4:4 C5:2 D5:1 E5:1 D5:2 B4:2 A4:6 -:2 E5:2 G5:1 A5:1 B5:2 A5:2 G5:3 F#5:1 E5:4 C5:1 D5:1 E5:2 G5:1 F#5:1 D5:2 E5:6 -:2',
    'B5:2 A5:1 G5:1 A5:2 E5:2 G5:3 A5:1 B5:4 C6:2 B5:1 A5:1 G5:2 E5:2 F#5:6 -:2 G5:1 F#5:1 E5:2 D5:2 B4:2 C5:2 E5:2 D5:4 B4:1 D5:1 E5:2 F#5:1 D5:1 B4:2 E5:6 -:2'],
    ch: 'E3,B3,E4,G4 G2,D3,G3,B3 C3,G3,C4,E4 D3,A3,D4,F#4 C3,G3,C4,E4 E3,B3,E4,G4 D3,A3,D4,F#4 E3,B3,E4,G4' },
  cafe: { bpm: 80, lead: ['box', 'flute'], mel: ['A4:3 C5:1 E5:2 D5:2 C5:3 A4:1 F4:4 G4:2 Bb4:1 D5:1 F5:2 D5:2 E5:6 -:2 C5:3 E5:1 G5:2 E5:2 F5:2 D5:1 C5:1 A4:4 Bb4:2 D5:2 C5:1 Bb4:1 G4:2 A4:6 -:2',
    'C5:2 A4:2 C5:1 D5:1 E5:2 F5:3 E5:1 D5:4 D5:2 F5:2 A5:2 G5:2 E5:6 -:2 G5:3 E5:1 C5:4 D5:1 E5:1 F5:2 A4:4 Bb4:2 A4:1 G4:1 D5:2 E5:2 F5:6 -:2'],
    ch: 'F2,C3,A3,E4 D3,A3,C4,F4 G2,D3,Bb3,F4 C3,G3,Bb3,E4 A2,E3,G3,C4 D3,A3,C4,F4 C3,G3,Bb3,E4 F2,C3,A3,C4' },
  home: { bpm: 76, lead: ['box', 'box'], mel: ['G4:2 B4:1 D5:1 E5:2 D5:2 B4:3 A4:1 G4:4 A4:2 B4:1 A4:1 E4:2 G4:2 A4:6 -:2 G4:2 B4:1 D5:1 G5:2 E5:2 D5:3 B4:1 D5:4 E5:1 D5:1 B4:2 A4:2 B4:1 A4:1 G4:6 -:2'],
    ch: 'G2,D3,B3,D4 E3,B3,E4,G4 C3,G3,C4,E4 D3,A3,D4,F#4 G2,D3,B3,D4 B2,F#3,B3,D4 C3,G3,C4,E4 G2,D3,B3,D4' },
  sick: { bpm: 50, lead: ['box', 'flute'], mel: ['A4:4 C5:2 B4:2 A4:6 -:2 F4:4 A4:2 G4:2 E4:6 -:2 D4:4 F4:2 E4:2 D4:4 A4:4 G#4:4 B4:4 A4:6 -:2', 'E5:4 D5:2 C5:2 B4:4 A4:4 C5:4 B4:2 A4:2 G4:6 -:2 F4:2 A4:2 D5:4 C5:4 A4:4 B4:4 G#4:4 A4:6 -:2'],
    ch: 'A2,E3,A3,C4 A2,E3,A3,C4 F2,C3,A3,C4 E2,B2,G3,B3 D3,A3,D4,F4 D3,A3,D4,F4 E3,B3,E4,G#4 A2,E3,A3,C4' },
  wed: { bpm: 74, lead: ['box', 'flute'], mel: ['F#5:3 E5:1 D5:4 E5:3 D5:1 C#5:4 D5:3 C#5:1 B4:4 C#5:2 A4:6 B4:3 C#5:1 D5:2 E5:2 F#5:4 D5:4 G5:3 F#5:1 E5:2 D5:2 E5:8', 'A5:4 F#5:2 A5:2 G5:4 E5:4 F#5:4 D5:2 F#5:2 E5:6 C#5:2 D5:2 E5:2 G5:2 B5:2 A5:6 F#5:2 G5:2 F#5:2 E5:2 G5:2 F#5:2 E5:2 D5:2 E5:2'],
    ch: 'D3,A3,D4,F#4 A2,E3,A3,C#4 B2,F#3,B3,D4 F#2,C#3,F#3,A3 G2,D3,G3,B3 D3,A3,D4,F#4 G2,D3,G3,B3 A2,E3,A3,C#4' },
};
export const snd = {
  ctx: null, tr: 1, ld: 0, bgm: true, sfx: true, song: null, want: 'home',
  // iPhones mute web audio in silent mode unless the page asks for the media channel.
  // Call from a tap: asks for that channel, keeps a silent clip playing as a fallback, and wakes the audio.
  wake() {
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { }
    if (!this.bgm && !this.sfx) return;
    if (!this.quiet && /iP(hone|ad|od)|Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 0) { const n = 4000, b = new Uint8Array(44 + n * 2), d = new DataView(b.buffer), w = (o, s) => [...s].forEach((c, i) => b[o + i] = c.charCodeAt(0)); w(0, 'RIFF'); d.setUint32(4, 36 + n * 2, true); w(8, 'WAVEfmt '); d.setUint32(16, 16, true); d.setUint16(20, 1, true); d.setUint16(22, 1, true); d.setUint32(24, 8000, true); d.setUint32(28, 16000, true); d.setUint16(32, 2, true); d.setUint16(34, 16, true); w(36, 'data'); d.setUint32(40, n * 2, true); let s = ''; for (const c of b) s += String.fromCharCode(c); this.quiet = new Audio('data:audio/wav;base64,' + btoa(s)); this.quiet.loop = true; this.quiet.setAttribute('playsinline', ''); }
    if (this.quiet && this.quiet.paused) this.quiet.play().catch(() => { });
    const c = this.ctx; if (c && c.state !== 'running') { c.resume().catch(() => { }); const s = c.createBufferSource(); s.buffer = c.createBuffer(1, 1, 22050); s.connect(c.destination); s.start(0); }
  },
  // Rebuilds the sound from scratch, for the button in settings
  redo() { clearInterval(this.timer); const c = this.ctx; this.ctx = null; this.song = null; c?.close?.().catch(() => { }); this.start(); setTimeout(() => this.play('good'), 250); },
  start() {
    if (this.ctx) { this.wake(); return; }
    const A = self.AudioContext || self.webkitAudioContext; if (!A) return;
    const c = this.ctx = new A(); this.out = c.createDynamicsCompressor(); this.out.connect(c.destination);
    this.mus = c.createGain(); this.fx = c.createGain(); this.fx.gain.value = .5;
    const rv = c.createConvolver(), n = c.sampleRate * 1.8 | 0, b = c.createBuffer(2, n, c.sampleRate);
    for (let k = 0; k < 2; k++) { const d = b.getChannelData(k); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3.2; }
    rv.buffer = b; this.rv = rv; const wet = c.createGain(); wet.gain.value = .22; this.mus.connect(this.out); this.mus.connect(rv); this.fx.connect(this.out); rv.connect(wet); wet.connect(this.out);
    this.mus.gain.value = this.bgm ? .5 : 0; this.strings = {}; this.next = 0;
    this.timer = setInterval(() => this.tick(), 90); this.wake();
  },
  vol() { if (this.ctx) this.mus.gain.setTargetAtTime(this.bgm ? .5 : 0, this.ctx.currentTime, .3); },
  pause(p) { if (!this.ctx) return; if (p) { this.quiet?.pause(); this.ctx.suspend().catch(() => { }); } else this.ctx.resume().catch(() => { }); },
  env(node, t, v, a, d) { const g = this.ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); node.connect(g); return g; },
  osc(f, t, v, a, d, type = 'sine', to = this.mus, bend) { const o = this.ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); bend && o.frequency.exponentialRampToValueAtTime(f * bend, t + a + d); this.env(o, t, v, a, d).connect(to); o.start(t); o.stop(t + a + d + .05); return o; },
  koto(f, t, v, to = this.mus) { // plucked string
    const c = this.ctx; let b = this.strings[f];
    if (!b) { const sr = c.sampleRate, n = sr * 1.7 | 0, N = Math.round(sr / f), r = Array.from({ length: N }, () => Math.random() * 2 - 1); b = c.createBuffer(1, n, sr); const d = b.getChannelData(0); for (let i = 0; i < n; i++) { const j = i % N, y = r[j]; d[i] = y * (1 - i / n); r[j] = .497 * (y + r[(j + 1) % N]); } this.strings[f] = b; }
    const s = c.createBufferSource(), g = c.createGain(), l = c.createBiquadFilter(); l.type = 'lowpass'; l.frequency.value = 2400; s.buffer = b; g.gain.value = v; s.connect(l); l.connect(g); g.connect(to); s.start(t);
  },
  lead(k, f, t, d) {
    if (k === 'box') { this.osc(f, t, .15, .004, 1.3); this.osc(f * 4, t, .03, .002, .35); this.osc(f * 2, t, .035, .003, .7); }
    else { const o = this.osc(f, t, .1, .07, d * .95 + .15), l = this.ctx.createOscillator(), g = this.ctx.createGain(); l.frequency.value = 5; g.gain.value = f * .006; l.connect(g); g.connect(o.frequency); l.start(t + .15); l.stop(t + d + .3); this.osc(f * 2, t, .015, .06, d * .7, 'triangle'); }
  },
  parse(s) { let p = 0; const r = s.mel.map(m => { p = 0; return m.split(' ').map(k => { const [n, l] = k.split(':'), q = { p, l: +l, f: n === '-' ? 0 : hz(n) }; p += +l; return q; }); }); return { mel: r, ch: s.ch.split(' ').map(c => c.split(',').map(hz)) }; },
  tick() {
    const c = this.ctx; if (!c || c.state !== 'running' || this.hold) return;
    if (this.song !== this.want) { this.song = this.want; this.cur = SONGS[this.song]; this.par = this.parse(this.cur); this.step = 0; this.next = c.currentTime + .7; }
    if (this.next < c.currentTime) this.next = c.currentTime + .05;
    const e = 30 / this.cur.bpm;
    while (this.next < c.currentTime + .35) {
      const t = this.next, n = this.step, bar = (n >> 3) % 8, q = n % 8, K = this.song === 'day' ? this.tr : 1, pass = (n / 64 | 0) % (this.par.mel.length * 2), ch = this.par.ch[bar].map(f => f * K);
      const seq = [0, 2, 3, 2, 1, 2, 3, 2][q]; if (this.song === 'day' || q % 2 === 0) this.koto(ch[seq] * (q === 0 ? 1 : 2), t + Math.random() * .012, q === 0 ? .3 : .17);
      if (q === 0) this.osc(ch[0], t, .11, .03, e * 6); if (q === 4) this.osc(ch[1], t, .05, .03, e * 3);
      if (q === 0) for (const f of ch.slice(1)) this.osc(f, t, .014, .5, e * 7, 'triangle');
      if (this.song === 'day' && pass > 0 && (q === 2 || q === 6)) this.osc(1900, t, .012, .002, .05, 'triangle');
      const v = pass % this.par.mel.length; for (const m of this.par.mel[v]) if (m.p === n % 64 && m.f) this.lead(this.cur.lead[(v + (this.song === 'day' ? this.ld : 0)) % 2], m.f * K, t, m.l * e); if (this.song === 'fest' && [1, 0, 0, 1, 1, 0, 1, 0][q]) { this.osc(q === 0 ? 92 : 120, t, q === 0 ? .3 : .17, .003, .2, 'sine', this.mus, .6); if (q === 4) this.osc(1400, t, .03, .002, .06, 'triangle'); }
      this.next += e; this.step++;
    }
  },
  play(k, p = 1) {
    const c = this.ctx; if (!c || !this.sfx || c.state !== 'running') return; const t = c.currentTime, o = (f, d, v, a, len, ty, b) => this.osc(f, t + d, v, a, len, ty, this.fx, b);
    ({ hop: () => o(210 * p, 0, .07, .004, .08, 'sine', 1.5), pick: () => { o(740, 0, .16, .004, .12, 'triangle', 1.3); o(1110, .07, .14, .004, .2, 'triangle'); }, moon: () => [784, 1175, 988, 1568, 1319].forEach((f, i) => o(f, i * .26, .06, .03, 1.7, 'sine')), bell: () => { for (let k = 0; k < 4; k++) for (const [m, v] of [[1, .1], [2.4, .05], [3.9, .025]]) o((k % 2 ? 659 : 784) * m, k * .62, v, .004, 2.2, 'sine'); }, voice: () => { o(659, 0, .055, .09, 1.0, 'sine', 1.12); o(784, .5, .05, .1, 1.5, 'sine', .94); }, acorn: () => { o(880, 0, .16, .002, .09, 'triangle'); o(1320, .06, .15, .002, .22, 'triangle'); },
      talk: () => o(430 * p, 0, .055, .004, .05, 'triangle', 1.12), page: () => { for (let i = 0; i < 5; i++) o(1500 + i * 260, i * .022, .012, .01, .06, 'triangle', .7); o(260, .1, .05, .01, .09, 'sine', .8); }, tap: () => o(620, 0, .09, .002, .06, 'triangle'), water: () => { for (let i = 0; i < 6; i++) o(500 + Math.random() * 700, i * .05, .06, .005, .08, 'sine', 1.5); }, dig: () => { o(150, 0, .25, .004, .12, 'triangle', .6); o(120, .13, .22, .004, .12, 'triangle', .6); },
      door: () => { o(330, 0, .12, .01, .15); o(440, .1, .12, .01, .25); }, good: () => [587, 740, 880, 1175].forEach((f, i) => { o(f, i * .11, .15, .004, .5, 'triangle'); o(f * 2, i * .11, .04, .004, .4); }), no: () => { o(260, 0, .13, .01, .12, 'triangle'); o(215, .12, .13, .01, .2, 'triangle'); },
      pet: () => o(196, 0, .16, .03, .35, 'sine', 1.18), pettan: () => { o(110, 0, .5, .003, .16, 'sine', .55); o(320, 0, .1, .002, .06, 'triangle'); }, boom: () => { o(70, .25, .32, .01, .5, 'sine', .5); for (let i = 0; i < 5; i++) o(900 + Math.random() * 1400, .5 + Math.random() * .5, .018, .003, .06, 'triangle'); }, thump: () => o(75, 0, .6, .004, .2, 'sine', .6) }[k] || (() => {}))();
  },
};
