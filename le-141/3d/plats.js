/* Les plats, modelés par le calcul : aucune image ni fichier 3D à télécharger. */
import { T, mat, mesh, modele, bruit, fbm, des, clamp, doux } from "./kit.js";
const TAU = Math.PI * 2;
const disque = (r, seg = 110, an = 34) => new T.RingGeometry(.001, r, seg, an).rotateX(-Math.PI / 2);
const teinte = (k, a, b, t) => k.set(a).lerp(tmp.set(b), clamp(t)); const tmp = new T.Color();
const semis = (g, m, liste) => { const o = new T.InstancedMesh(g, m, liste.length), d = new T.Object3D(); liste.forEach((p, i) => { d.position.set(p.x, p.y, p.z); d.rotation.set(p.a || 0, p.b || 0, p.c || 0); d.scale.set(p.s, p.sy || p.s, p.s); d.updateMatrix(); o.setMatrixAt(i, d.matrix); if (p.k) o.setColorAt(i, tmp.set(p.k)); }); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; return o; };
const couche = (...x) => { const g = new T.Group(); g.add(...x); return g; };

/* pâte : bord soufflé et taches de cuisson */
export const PROFIL = [[0, -.09], [1.5, -.09], [1.86, -.07], [1.99, .02], [2.02, .13], [1.97, .25], [1.86, .31], [1.74, .28], [1.66, .17], [1.6, .07], [1.2, .05], [.6, .05], [0, .05]];
export { faitPate as pate };
const faitPate = () => {
  const c = new T.SplineCurve(PROFIL.map(p => new T.Vector2(Math.max(0, p[0]), p[1])));
  return mesh(modele(new T.LatheGeometry(c.getPoints(70), 200), v => {
    const r = Math.hypot(v.x, v.z), a = Math.atan2(v.z, v.x), b = clamp((r - 1.45) / .4);
    const n = fbm(Math.cos(a) * 3.2 + 9, Math.sin(a) * 3.2 + 9, 2) - .5;
    v.y += v.y > .06 ? b * n * .3 : 0; const k = 1 + b * n * .1; v.x *= k; v.z *= k; v.y += b * (fbm(v.x * 7, v.y * 7, v.z * 7) - .5) * .05;
  }, (v, k) => {
    const r = Math.hypot(v.x, v.z), n = fbm(v.x * 2.6 + 5, v.y * 4, v.z * 2.6 + 5);
    teinte(k, 0xe9bf7d, 0xb8702c, (n - .34) * 2.3 + clamp((v.y - .1) * 1.6));
    const br = bruit(v.x * 3.7 + 20, v.y * 3, v.z * 3.7); if (r > 1.6) k.lerp(tmp.set(0x2a150a), doux(clamp((br - .66) * 5)) * .9);
  }), mat(0xffffff, .82, { vertexColors: true, sheen: .3, sheenColor: new T.Color(0xffd9a0) }));
};
export const grain = () => modele(new T.SphereGeometry(.1, 22, 16), v => { const n = 1 + (fbm(v.x * 16 + 4, v.y * 16, v.z * 16) - .5) * 1.1; v.multiplyScalar(n); });
export const arc = a => { const g = new T.TorusGeometry(.24, .045, 10, 40, a); g.scale(1, 1, 1.5); return modele(g, v => { const t = Math.atan2(v.y, v.x), k = 1 + Math.cos(t * 4) * .1; v.x *= k; v.y *= k; }); };

export const pizza = () => {
  const R = 2, h = des(141);
  const pate = faitPate();
  const sauce = mesh(modele(disque(1.67), v => { const r = Math.hypot(v.x, v.z), a = Math.atan2(v.z, v.x); const k = 1 + (fbm(Math.cos(a) * 3, Math.sin(a) * 3, 4) - .5) * .13 * (r / 1.67); v.x *= k; v.z *= k; v.y = .075 + fbm(v.x * 4, v.z * 4) * .05 - (r > 1.6 ? .03 : 0); },
    (v, k) => teinte(k, 0x9c2410, 0x5e1206, fbm(v.x * 5, v.z * 5, 3) * 1.5 - .4)), mat(0xffffff, .34, { vertexColors: true, clearcoat: .5, clearcoatRoughness: .3 }));
  /* mozzarella : flaques fondues, bords ronds, dessus doré */
  const flaques = []; for (let i = 0; i < 21; i++) { const a = i * 2.39996, r = Math.sqrt((i + .5) / 21) * 1.42; flaques.push([Math.cos(a) * r, Math.sin(a) * r, .2 + h() * .16]); }
  const champ = (x, z) => { let s = 0; for (const [a, b, q] of flaques) { const d = ((x - a) ** 2 + (z - b) ** 2) / (q * q); if (d < 4) s += Math.exp(-d * 1.5); } return s + (fbm(x * 5, z * 5, 7) - .5) * .4; };
  const from = mesh(modele(disque(1.6, 200, 80), v => { const f = champ(v.x, v.z), q = doux(clamp((f - .28) * 3.2)); v.y = .08 + q * (.09 + fbm(v.x * 6, v.z * 6, 1) * .06) - (1 - q) * .05; },
    (v, k) => { teinte(k, 0xfff2d2, 0xf2cf8c, fbm(v.x * 3, v.z * 3, 5) * 1.6 - .4); k.lerp(tmp.set(0xb9682a), doux(clamp((bruit(v.x * 5 + 3, v.z * 5, 8) - .7) * 4)) * .75); }), mat(0xffffff, .38, { vertexColors: true, clearcoat: .35, clearcoatRoughness: .4, transparent: true }));
  /* les creux de la couche de fromage sont découpés */
  from.material.alphaTest = .5; from.material.alphaMap = null;
  { const g = from.geometry, p = g.attributes.position, ix = g.index.array, k = []; for (let i = 0; i < ix.length; i += 3) if ((p.getY(ix[i]) + p.getY(ix[i + 1]) + p.getY(ix[i + 2])) / 3 > .062) k.push(ix[i], ix[i + 1], ix[i + 2]); g.setIndex(k); from.material.side = T.DoubleSide; from.material.transparent = false; }
  const pose = (n, rm, f) => Array.from({ length: n }, (_, i) => { const a = i * 2.39996 + h() * .5, r = Math.sqrt((i + .6) / n) * rm; return f(Math.cos(a) * r, Math.sin(a) * r, i); });
  const grumeau = grain();
  const viande = semis(grumeau, mat(0xffffff, .62, { clearcoat: .25 }), pose(120, 1.48, (x, z) => ({ x, y: .19 + h() * .05, z, a: h() * 6, b: h() * 6, s: .55 + h() * .75, k: [0x6b3a1e, 0x54290f, 0x7d4a28][h() * 3 | 0] })));
  const poivrons = couche(...[[0xc22412, 9, 0], [0x3f7a24, 9, .7], [0xe4a21a, 7, 1.4]].map(([col, n, dec]) => semis(arc(3.6 + dec * .5), mat(col, .28, { clearcoat: .7, clearcoatRoughness: .2 }), pose(n, 1.4, (x, z) => { const a = dec * 1.5, X = x * Math.cos(a) - z * Math.sin(a), Z = x * Math.sin(a) + z * Math.cos(a); return { x: X, y: .27 + h() * .04, z: Z, a: Math.PI / 2 + (h() - .5) * .35, c: h() * 6, s: .8 + h() * .35 }; }))));
  /* harissa : un filet versé en spirale */
  const pts = []; for (let i = 0; i <= 150; i++) { const q = i / 150, a = q * TAU * 3.6, r = .5 + q * .93 + Math.sin(i * .8) * .07; pts.push(new T.Vector3(Math.cos(a) * r, .29 + Math.sin(i * 1.7) * .018, Math.sin(a) * r)); }
  const harissa = mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 520, .034, 8), mat(0x8e1206, .2, { clearcoat: 1, clearcoatRoughness: .12 }));
  const blanc = mesh(modele(new T.SphereGeometry(.56, 72, 40), v => { const a = Math.atan2(v.z, v.x), k = 1 + (fbm(Math.cos(a) * 2 + 4, Math.sin(a) * 2, 3) - .45) * .7; v.x *= k; v.z *= k; v.y = v.y * .13 + (fbm(v.x * 5, v.z * 5) - .5) * .06 * (v.y > 0 ? 1 : 0); },
    (v, k) => teinte(k, 0xfffaf0, 0xd9a860, (Math.hypot(v.x, v.z) - .5) * 9 * bruit(v.x * 6, v.z * 6, 2) + .02)), mat(0xffffff, .22, { vertexColors: true, clearcoat: .7, clearcoatRoughness: .2 }), 0, .3, 0);
  const jaune = mesh(new T.SphereGeometry(.23, 48, 32).scale(1, .62, 1), mat(0xf59a0c, .12, { clearcoat: 1, clearcoatRoughness: .05, emissive: 0x5a2400, emissiveIntensity: .35 }), .03, .35, .02);
  const g = new T.Group(), couches = [couche(pate), couche(sauce), couche(from), couche(viande), poivrons, couche(harissa), couche(blanc, jaune)];
  g.add(...couches); g.userData.couches = couches; return g;
};

export const burger = () => {
  const g = new T.Group(), h = des(7), pain = mat(0xffffff, .42, { vertexColors: true, clearcoat: .35, clearcoatRoughness: .35 });
  const doreur = (v, k) => teinte(k, 0xe2a452, 0x9c4f17, clamp(v.y * .9 + .1) + (fbm(v.x * 3, v.y * 3, v.z * 3) - .5) * .5);
  const bas = mesh(modele(new T.CylinderGeometry(1.25, 1.15, .36, 90, 6), v => { if (v.y < -.1) { v.x *= .97; v.z *= .97; } }, doreur), pain, 0, -.95);
  const haut = mesh(modele(new T.SphereGeometry(1.32, 90, 50, 0, TAU, 0, Math.PI / 2), v => { v.y *= .72; const n = 1 + (fbm(v.x * 2, v.y * 2, v.z * 2) - .5) * .05; v.multiplyScalar(n); }, doreur), pain, 0, .52);
  const mie = mesh(new T.CircleGeometry(1.3, 80).rotateX(Math.PI / 2), mat(0xf4dcae, .9), 0, .525);
  const steak = y => mesh(modele(new T.CylinderGeometry(1.27, 1.27, .3, 110, 8), v => { const a = Math.atan2(v.z, v.x), k = 1 + (fbm(Math.cos(a) * 6, v.y * 5, Math.sin(a) * 6) - .5) * .16; v.x *= k; v.z *= k; if (Math.abs(v.y) > .12) v.y += (fbm(v.x * 7, v.z * 7) - .5) * .08; }, (v, k) => teinte(k, 0x5a2e16, 0x2e1408, fbm(v.x * 5, v.y * 5, v.z * 5) * 1.7 - .4)), mat(0xffffff, .55, { vertexColors: true, clearcoat: .3 }), 0, y);
  const fromage = (y, r) => { const o = mesh(modele(new T.BoxGeometry(2.3, .05, 2.3, 44, 1, 44), v => { const d = Math.hypot(v.x, v.z); if (d > 1.24) { const q = d - 1.24; v.y -= q * 1.5; const k = 1.24 + q * .35; v.x *= k / d; v.z *= k / d; } }), mat(0xf2a71b, .3, { clearcoat: .5 }), 0, y); o.rotation.y = r; return o; };
  const salade = mesh(modele(new T.RingGeometry(.4, 1.5, 200, 14).rotateX(-Math.PI / 2), v => { const r = Math.hypot(v.x, v.z), a = Math.atan2(v.z, v.x), q = clamp((r - .95) / .55); v.y = q * (Math.sin(a * 17) * .09 + Math.sin(a * 31 + 1) * .05) - q * q * .1; }, (v, k) => teinte(k, 0xbcd96a, 0x4d8a22, (Math.hypot(v.x, v.z) - .9) * 1.6)), mat(0xffffff, .4, { vertexColors: true, side: T.DoubleSide, clearcoat: .3 }), 0, .44);
  const tomates = semis(new T.CylinderGeometry(.55, .55, .1, 48), mat(0xc72a16, .2, { clearcoat: .9 }), [0, 1, 2, 3].map(i => ({ x: Math.cos(i * TAU / 4 + .5) * .66, y: .34 + i * .006, z: Math.sin(i * TAU / 4 + .5) * .66, a: .04, s: 1 })));
  const graines = semis(new T.SphereGeometry(.045, 10, 8), mat(0xf6e6bd, .5), Array.from({ length: 110 }, (_, i) => { const p = Math.acos(1 - (i + .5) / 110 * .75), a = i * 2.39996, r = 1.33; return { x: Math.sin(p) * Math.cos(a) * r, y: .52 + Math.cos(p) * r * .725, z: Math.sin(p) * Math.sin(a) * r, a: p * Math.sin(a), b: h() * 6, c: -p * Math.cos(a), s: .8 + h() * .5, sy: .5 }; }));
  g.add(bas, steak(-.6), fromage(-.41, .3), steak(-.12), fromage(.08, 1), tomates, salade, mie, haut, graines); g.position.y = .15; return couche(g);
};

const galette = (v, k) => { teinte(k, 0xf0d6a4, 0xd9ac69, fbm(v.x * 2, v.y * 2, v.z * 2) * 1.5 - .3); k.lerp(tmp.set(0x7a4218), doux(clamp((bruit(v.x * 6, v.y * 6, v.z * 6 + 9) - .68) * 4)) * .7); };
const farce = (g, h, n, fn) => [0x6b3a1e, 0xf2b63c, 0xb5281a, 0x5d9430, 0xf7e7bd].forEach(c => g.add(semis(modele(new T.SphereGeometry(.105, 20, 14), v => v.multiplyScalar(1 + (fbm(v.x * 12, v.y * 12, v.z * 12) - .5) * .9)), mat(c, .4, { clearcoat: .4 }), Array.from({ length: n }, () => ({ ...fn(), a: h() * 6, b: h() * 6, s: .6 + h() * .8 })))));

export const tacos = () => {
  const g = new T.Group(), h = des(33);
  const moitie = s => {
    const m = new T.Group(), geo = new T.BoxGeometry(1.7, .95, 1.5, 60, 40, 50);
    m.add(mesh(modele(geo, v => { const n = 6, k = Math.pow(Math.pow(Math.abs(v.y / .475), n) + Math.pow(Math.abs(v.z / .75), n), -1 / n); const q = Math.max(Math.abs(v.y / .475), Math.abs(v.z / .75)); if (q > .02) { v.y *= k * q; v.z *= k * q; } const b = clamp((-v.x * 1 - .5) / .35); v.y *= 1 - b * b * .28; v.z *= 1 - b * b * .16; v.y += (fbm(v.x * 2, v.y, v.z * 2) - .5) * .09; if (v.x > .84) v.x -= .1; },
      (v, k) => { galette(v, k); if (v.y > .3) { const q = Math.abs(((v.x + v.z) * 2.6 % 1 + 1) % 1 - .5); k.lerp(tmp.set(0x2c1508), doux(clamp((.17 - q) * 9)) * .82); } if (v.x > .83) k.set(0xd7893a); }), mat(0xffffff, .7, { vertexColors: true })));
    farce(m, h, 26, () => ({ x: .76 + h() * .08, y: (h() - .5) * .72, z: (h() - .5) * 1.22 }));
    return m;
  };
  const a = moitie(), b = moitie(); a.position.set(-1.05, -.1, .15); a.rotation.y = -.35; b.position.set(1, .12, .1); b.rotation.set(0, -1.25, 0); b.rotation.z = .1;
  g.add(a, b); return g;
};

export const mlewi = () => {
  const g = new T.Group(), h = des(91), roule = () => {
    const m = new T.Group(), L = 2.3, pts = [];
    /* section en spirale, extrudée : on voit les tours de la galette */
    const N = 260, M = 40, pos = [], idx = [];
    for (let j = 0; j <= M; j++) for (let i = 0; i <= N; i++) { const q = i / N, a = q * TAU * 2.4, r = .26 + q * .34, x = (j / M - .5) * L, w = (fbm(x * 2.5, Math.cos(a) * 2, Math.sin(a) * 2) - .5) * .07; pos.push(x + (fbm(Math.cos(a) * 3, Math.sin(a) * 3, j > M / 2 ? 1 : 5) - .5) * .12, Math.cos(a) * (r + w), Math.sin(a) * (r + w)); }
    for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i, b = a + N + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    const ge = new T.BufferGeometry(); ge.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); ge.setIndex(idx); modele(ge, null, galette);
    m.add(mesh(ge, mat(0xffffff, .66, { vertexColors: true, side: T.DoubleSide, sheen: .2 })));
    farce(m, h, 34, () => { const a = h() * TAU, r = Math.sqrt(h()) * .46; return { x: (h() > .5 ? 1 : -1) * (L / 2 - .12 + h() * .1), y: Math.cos(a) * r, z: Math.sin(a) * r }; });
    return m;
  };
  const a = roule(), b = roule(); a.position.set(-.1, -.35, .55); a.rotation.y = .5; b.position.set(.25, .1, -.55); b.rotation.set(.4, .95, .32); g.add(a, b); g.scale.setScalar(1.12); return g;
};
