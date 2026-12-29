/* La salle qui se remplit et la façade. */
import { T, mat, mesh, toile, numero, des, OR } from "./kit.js";
const TAU = Math.PI * 2;
export const MAXI = 80;

export const salle = () => {
  const g = new T.Group(), PAR = 8, NT = MAXI / PAR, cols = 2, d = new T.Object3D(), pieces = [];
  const place = t => { const l = Math.floor(t / cols), c = t % cols; return [(c - .5) * 3.9 + (l % 2 ? .9 : -.4), -l * 3.3]; };
  const piece = (geo, m, x, y, z, rx = 0) => { const o = new T.InstancedMesh(geo, m, MAXI); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; pieces.push([o, x, y, z, rx]); g.add(o); };
  const nappe = new T.LatheGeometry([[0, 0], [1.02, 0], [1.06, -.03], [1.1, -.35], [1.18, -.72]].map(p => new T.Vector2(...p)), 72);
  const tables = new T.InstancedMesh(nappe, mat(0xf5f0e7, .85, { side: T.DoubleSide }), NT), pizzas = new T.InstancedMesh(new T.CylinderGeometry(.34, .34, .05, 40), mat(0xd58a3b, .6), NT), dessus = new T.InstancedMesh(new T.CylinderGeometry(.27, .27, .06, 40), mat(0xb8341a, .4, { clearcoat: .5 }), NT), bougies = new T.InstancedMesh(new T.SphereGeometry(.045, 12, 10), new T.MeshBasicMaterial({ color: new T.Color(0xffc46a).multiplyScalar(3) }), NT);
  for (const o of [tables, pizzas, dessus, bougies]) { o.frustumCulled = false; o.castShadow = o.receiveShadow = o !== bougies; g.add(o); }
  const noir = mat(0x1c1a18, .5), or = mat(OR, .25, { metalness: 1 });
  piece(new T.BoxGeometry(.42, .05, .42), mat(0x3a2a1c, .6), 0, .46, 1.5);
  piece(new T.BoxGeometry(.42, .5, .04), noir, 0, .74, 1.71);
  for (const [x, z] of [[-.19, 1.31], [.19, 1.31], [-.19, 1.69], [.19, 1.69]]) piece(new T.CylinderGeometry(.018, .014, .46, 8), or, x, .23, z);
  piece(new T.CylinderGeometry(.17, .13, .02, 36), mat(0xffffff, .2, { clearcoat: 1 }), 0, .765, .78);
  piece(new T.TorusGeometry(.165, .006, 6, 40).rotateX(Math.PI / 2), or, 0, .776, .78);
  piece(new T.CylinderGeometry(.045, .035, .13, 20), mat(0xffffff, .05, { transparent: true, opacity: .35 }), .2, .82, .6);
  const sol = mesh(new T.CircleGeometry(30, 64).rotateX(-Math.PI / 2), new T.ShadowMaterial({ opacity: .55 })); sol.castShadow = false; g.add(sol);
  const ech = new Float32Array(MAXI), et = new Float32Array(NT), m = new T.Matrix4(), p = new T.Matrix4();
  const pop = e => e <= 0 ? .0001 : e * (1 + Math.sin(e * Math.PI) * .18);
  const poser = (n, dt) => {
    const nt = Math.ceil(n / PAR);
    for (let t = 0; t < NT; t++) {
      et[t] += ((t < nt ? 1 : 0) - et[t]) * Math.min(1, dt * 7); if (et[t] < .004) et[t] = 0; const s = pop(et[t]), [x, z] = place(t);
      const f = (o, y, k = s) => { d.position.set(x, y, z); d.rotation.set(0, 0, 0); d.scale.set(k, s, k); d.updateMatrix(); o.setMatrixAt(t, d.matrix); };
      f(tables, .75 * s); f(pizzas, .78 * s); f(dessus, .785 * s); f(bougies, .98 * s);
      const ici = t < nt - 1 ? PAR : Math.max(1, n - (nt - 1) * PAR);
      for (let i = 0; i < PAR; i++) {
        const k = t * PAR + i; ech[k] += ((k < n ? 1 : 0) - ech[k]) * Math.min(1, dt * (6 + i * .5)); if (ech[k] < .004) ech[k] = 0; const q = pop(ech[k]);
        const nb = t < nt ? ici : PAR; d.position.set(x, 0, z); d.rotation.set(0, i / nb * TAU + .2, 0); d.scale.setScalar(q); d.updateMatrix(); m.copy(d.matrix);
        for (const [o, a, b, c] of pieces) { p.makeTranslation(a, b, c); p.premultiply(m); o.setMatrixAt(k, p); }
      }
    }
    for (const o of [tables, pizzas, dessus, bougies, ...pieces.map(q => q[0])]) o.instanceMatrix.needsUpdate = true;
    const l = Math.min(nt, cols), r = Math.ceil(nt / cols); return { l: l * 3.9, r: (r - 1) * 3.3, cx: l === 1 ? -2.35 : .2 };
  };
  return { g, poser };
};

export const facade = () => {
  const g = new T.Group(), gris = mat(0x3d4247, .55), cadre = mat(0x26292c, .45), W = 7.4;
  const b = (w, h, p, x, y, z, m = gris) => { const o = mesh(new T.BoxGeometry(w, h, p), m, x, y, z); g.add(o); return o; };
  const ecrit = (t, w) => { const o = new T.Mesh(new T.PlaneGeometry(w, w / 10), new T.MeshBasicMaterial({ transparent: true, map: toile(1024, 102, (c, W, H) => { c.fillStyle = "#f5f0e7"; c.font = "700 74px Hanken, Arial Narrow, sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(t, W / 2, H / 2 + 4, W - 10); }) })); g.add(o); return o; };
  b(W, .9, .34, 0, 3.05, .1); b(W + .16, .08, .42, 0, 3.53, .1, cadre);
  ecrit("PIZZA - SANDWICH - TACOS", 2.3).position.set(-2.35, 2.83, .29); ecrit("SPÉCIALITÉ TUNISIENNE", 2.3).position.set(2.35, 2.83, .29);
  const n = numero(.74, .1, mat(0xf0b81e, .32, { emissive: 0xe09a10, emissiveIntensity: .75 })); n.position.set(.1, 3.07, .36); g.add(n);
  const le = new T.Mesh(new T.PlaneGeometry(.42, .42), new T.MeshBasicMaterial({ transparent: true, map: toile(128, 128, c => { c.fillStyle = "#f5f0e7"; c.font = "92px Gloock, serif"; c.textAlign = "center"; c.fillText("Le", 64, 96); }) })); le.position.set(-.82, 3.0, .3); g.add(le);
  for (const x of [-W / 2 + .1, -.65, .65, 2.2, W / 2 - .1]) b(.13, 2.6, .24, x, 1.3, .06, cadre);
  b(W, .12, .24, 0, .06, .06, cadre); for (const [x, w] of [[-2.12, 2.9], [2.12, 2.9]]) { b(w, .1, .24, x, .92, .06, cadre); b(w, .1, .22, x, 2.18, .06, cadre); }
  b(1.2, .1, .22, 0, 2.18, .06, cadre); b(.04, .5, .06, .42, 1.15, .2, mat(OR, .3, { metalness: 1 }));
  /* bandeau de plats sous les vitres, stylisé */
  const bas = toile(1024, 256, (c, w, h) => { const r = des(5); c.fillStyle = "#17181a"; c.fillRect(0, 0, w, h); for (let i = 0; i < 5; i++) { const x = 110 + i * 200, y = 135; c.fillStyle = "#c98236"; c.beginPath(); c.arc(x, y, 82, 0, TAU); c.fill(); c.fillStyle = i % 2 ? "#f0c868" : "#b02c16"; c.beginPath(); c.arc(x, y, 66, 0, TAU); c.fill(); for (let k = 0; k < 16; k++) { const a = r() * TAU, q = Math.sqrt(r()) * 54; c.fillStyle = ["#fff0cc", "#4f8a28", "#6b3216", "#e6a51c"][k % 4]; c.beginPath(); c.arc(x + Math.cos(a) * q, y + Math.sin(a) * q, 7 + r() * 8, 0, TAU); c.fill(); } } });
  for (const x of [-2.12, 2.12]) { const o = new T.Mesh(new T.PlaneGeometry(2.8, .74), new T.MeshStandardMaterial({ map: bas, roughness: .5, emissiveMap: bas, emissive: 0xffffff, emissiveIntensity: .22 })); o.position.set(x, .5, .12); g.add(o); }
  /* intérieur éclairé */
  const chaud = mat(0xe8c48c, .9, { side: T.DoubleSide }); b(W - .2, 2.7, .1, 0, 1.4, -2.6, chaud); b(.1, 2.7, 2.6, -W / 2 + .1, 1.4, -1.3, chaud); b(.1, 2.7, 2.6, W / 2 - .1, 1.4, -1.3, chaud); b(W - .2, .06, 2.7, 0, .0, -1.3, mat(0x6d5844, .6)); b(W - .2, .06, 2.7, 0, 2.75, -1.3, chaud);
  b(3.4, .95, .5, -1.5, .5, -1.8, mat(0x232323, .4)); b(3.5, .06, .6, -1.5, 1.0, -1.8, mat(OR, .3, { metalness: .9 })); b(1.5, 1.1, .7, -2.2, 1.6, -2.3, mat(0x4a4745, .35, { metalness: .7 }));
  const feu = new T.Mesh(new T.PlaneGeometry(.95, .34), new T.MeshBasicMaterial({ color: new T.Color(0xff7a1c).multiplyScalar(2.2) })); feu.position.set(-2.2, 1.6, -1.94); g.add(feu);
  for (const x of [-2.4, -.8, .8, 2.4]) { const l = new T.Mesh(new T.SphereGeometry(.11, 20, 14), new T.MeshBasicMaterial({ color: new T.Color(0xffd894).multiplyScalar(2.4) })); l.position.set(x, 2.1, -1); g.add(l); b(.012, .6, .012, x, 2.45, -1, cadre); }
  for (const x of [-1.8, 1.8]) { const l = new T.PointLight(0xffc878, 16, 9, 1.7); l.position.set(x, 1.9, -.9); g.add(l); }
  const devant = new T.PointLight(0xffb850, 14, 7, 1.8); devant.position.set(0, 2.5, 1.7); g.add(devant);
  const verre = new T.Mesh(new T.PlaneGeometry(W - .3, 2.5), mat(0xffffff, .05, { transparent: true, opacity: .1, metalness: .2 })); verre.position.set(0, 1.35, .04); g.add(verre);
  /* trottoir et terrasse */
  b(140, .1, 60, 0, -.2, 10, mat(0x1b1a19, .95)); b(12, .1, 4.6, 0, -.05, 2, mat(0x2b2826, .85)); b(12, .16, .25, 0, -.06, 4.35, mat(0x55514c, .8));
  for (const x of [-2.5, 2.6]) { b(.8, .04, .8, x, .74, 1.9, mat(OR, .35, { metalness: .8 })); g.add(mesh(new T.CylinderGeometry(.035, .05, .74, 14), cadre, x, .37, 1.9), mesh(new T.CylinderGeometry(.26, .28, .03, 30), cadre, x, .02, 1.9)); for (const s of [-1, 1]) { b(.4, .04, .4, x + s * .78, .46, 1.9, cadre); b(.04, .44, .4, x + s * .97, .68, 1.9, cadre); for (const a of [-.17, .17]) for (const c of [-.17, .17]) b(.025, .46, .025, x + s * .78 + a, .23, 1.9 + c, cadre); } }
  g.position.y = -1.6; const o = new T.Group(); o.add(g); const lampes = []; g.traverse(l => { if (l.isPointLight) { l.userData.i = l.intensity; lampes.push(l); } }); o.userData = { lampes, enseigne: n.material }; return o;
};
