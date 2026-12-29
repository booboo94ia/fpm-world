/* Outils communs aux scènes : lumière, bruit, boucle de rendu limitée à ce qui est visible. */
import * as T from "three";
import chiffres from "./chiffres.json";
export { T };
export const OR = 0xc6a66b, NOIR = 0x101010, IVOIRE = 0xf5f0e7;
export const calme = matchMedia("(prefers-reduced-motion: reduce)").matches;
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const doux = t => t * t * (3 - 2 * t);

const h3 = (x, y, z) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };
export const bruit = (x, y, z = 0) => {
  const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), u = doux(x - X), v = doux(y - Y), w = doux(z - Z), m = (a, b, t) => a + (b - a) * t;
  const c = k => m(m(h3(X, Y, Z + k), h3(X + 1, Y, Z + k), u), m(h3(X, Y + 1, Z + k), h3(X + 1, Y + 1, Z + k), u), v);
  return m(c(0), c(1), w);
};
export const fbm = (x, y, z = 0) => bruit(x, y, z) * .55 + bruit(x * 2.1, y * 2.1, z * 2.1) * .28 + bruit(x * 4.3, y * 4.3, z * 4.3) * .17;
/* hasard reproductible : la scène est la même à chaque visite */
export const des = g => () => { g = (g * 16807) % 2147483647; return g / 2147483647; };

export const mat = (color, roughness = .6, o = {}) => new T.MeshPhysicalMaterial({ color, roughness, ...o });
export const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o; };
/* déforme et colore les sommets d'une géométrie */
export const modele = (g, f, coul) => {
  const p = g.attributes.position, c = coul && new Float32Array(p.count * 3), v = new T.Vector3(), k = new T.Color();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); if (coul) { coul(v, k); k.toArray(c, i * 3); } f && f(v); p.setXYZ(i, v.x, v.y, v.z); }
  if (c) g.setAttribute("color", new T.BufferAttribute(c, 3));
  g.computeVertexNormals(); return g;
};
export const toile = (w, h, f) => { const c = document.createElement("canvas"); c.width = w; c.height = h; f(c.getContext("2d"), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; };

export const numero = (haut, ep, m) => {
  const s = new T.ShapePath();
  for (const [t, ...a] of chiffres) t === "M" ? s.moveTo(...a) : t === "L" ? s.lineTo(...a) : t === "Q" ? s.quadraticCurveTo(...a) : t === "C" ? s.bezierCurveTo(...a) : 0;
  const k = haut / 700, g = new T.ExtrudeGeometry(s.toShapes(), { depth: ep / k, bevelEnabled: true, bevelThickness: 14, bevelSize: 9, bevelOffset: -5, bevelSegments: 5, curveSegments: 20 });
  g.scale(k, k, k); g.center(); return mesh(g, m);
};

const studio = (r, chaud) => {
  const s = new T.Scene(), add = (c, i, w, h, x, y, z) => { const o = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(i), side: T.DoubleSide })); o.position.set(x, y, z); o.lookAt(0, 0, 0); s.add(o); };
  s.background = new T.Color(0x14110e);
  add(0xfff3dc, 9, 7, 2.5, 0, 7, 2); add(0xffe1b0, 5, 1.6, 8, -7, 1, 3); add(chaud ? 0xff7a2a : 0xfff6e8, chaud ? 9 : 5, 3, 6, 7, 0, 1); add(0xffffff, 2.4, 9, .8, 0, -1, 8); add(0x9fb4c8, 1.4, 6, 3, 0, 1, -8);
  const p = new T.PMREMGenerator(r), t = p.fromScene(s, .03).texture; p.dispose(); return t;
};

/* Prépare une scène dans `el` et la dessine seulement quand elle est à l'écran. */
export const scene = (el, { fov = 32, chaud, ombre, tourne = true, env = 1 } = {}) => {
  const petit = innerWidth < 700;
  const r = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  r.setPixelRatio(Math.min(devicePixelRatio, petit ? 1.75 : 2));
  r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.05;
  if (ombre) { r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap; }
  const s = new T.Scene(), c = new T.PerspectiveCamera(fov, 1, .1, 200), pivot = new T.Group();
  s.add(pivot); s.environment = studio(r, chaud); s.environmentIntensity = env;
  el.append(r.domElement); r.domElement.setAttribute("aria-hidden", "true");
  const e = { s, c, r, pivot, el, petit, ry: 0, rx: 0, vy: 0, px: 0, py: 0, maj: null, cadre: null, t: 0 };
  const soleil = (col, i, x, y, z, zone = 4) => { const l = new T.DirectionalLight(col, i); l.position.set(x, y, z); if (ombre) { l.castShadow = true; l.shadow.mapSize.set(petit ? 1024 : 2048, petit ? 1024 : 2048); Object.assign(l.shadow.camera, { left: -zone, right: zone, top: zone, bottom: -zone, near: .5, far: 60 }); l.shadow.bias = -.0004; l.shadow.normalBias = .02; l.shadow.radius = 4; } s.add(l); return l; };
  e.soleil = soleil;
  if (tourne) {
    let x0 = null, y0;
    el.classList.add("saisir");
    el.addEventListener("pointerdown", ev => { x0 = ev.clientX; y0 = ev.clientY; el.setPointerCapture(ev.pointerId); el.classList.add("tenu"); });
    el.addEventListener("pointermove", ev => { if (x0 === null) return; e.vy = (ev.clientX - x0) * .008; e.ry += e.vy; if (ev.pointerType === "mouse") e.rx = clamp(e.rx + (ev.clientY - y0) * .005, -.45, .5); x0 = ev.clientX; y0 = ev.clientY; reveil(); });
    const fin = () => { x0 = null; el.classList.remove("tenu"); };
    el.addEventListener("pointerup", fin); el.addEventListener("pointercancel", fin); e.tenu = () => x0 !== null;
  }
  let vu = false, id = 0, av = 0, arret = false;
  const image = now => {
    id = 0; if (!vu || document.hidden || arret) return;
    const dt = Math.min(.05, (now - av) / 1000 || .016); av = now; if (!calme) e.t += dt;
    if (tourne && !e.tenu()) { e.ry += e.vy; e.vy *= .94; }
    e.maj && e.maj(e.t, dt); e.dessine ? e.dessine() : r.render(s, c);
    if (!calme || Math.abs(e.vy) > .0005) id = requestAnimationFrame(image);
  };
  const reveil = e.reveil = () => { if (!id) id = requestAnimationFrame(image); };
  new ResizeObserver(() => { const w = el.clientWidth, h = el.clientHeight; if (!w || !h) return; r.setSize(w, h, false); c.aspect = w / h; e.cadre && e.cadre(c.aspect); c.updateProjectionMatrix(); reveil(); }).observe(el);
  new IntersectionObserver(x => { vu = x.at(-1).isIntersecting; vu && reveil(); }).observe(el);
  document.addEventListener("visibilitychange", reveil);
  r.domElement.addEventListener("webglcontextlost", ev => { ev.preventDefault(); arret = true; el.classList.remove("prete"); });
  r.domElement.addEventListener("webglcontextrestored", () => { arret = false; el.classList.add("prete"); reveil(); });
  requestAnimationFrame(() => el.classList.add("prete"));
  return e;
};
