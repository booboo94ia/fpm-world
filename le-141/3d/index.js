import { T, scene, mat, numero, clamp, doux, des, calme, OR } from "./kit.js";
import { pizza, burger, tacos, mlewi } from "./plats.js";
import { atelier } from "./atelier.js";
import { son, incl, bouton } from "./sens.js";
import { salle, facade } from "./lieux.js";
const $ = (s, r = document) => r.querySelector(s);
const vers = (a, b, dt, v = 4) => a + (b - a) * Math.min(1, dt * v);

const scenes = {
  atelier,

  /* Ouverture : l'enseigne en or devant la flamme, et des braises */
  enseigne(el) {
    const e = scene(el, { chaud: true, fov: 30 }), n = numero(3, .6, mat(0xe0b868, .2, { metalness: 1, clearcoat: .5, clearcoatRoughness: .1 }));
    e.pivot.add(n);
    const feu = new T.PointLight(0xff6a1a, 60, 14, 1.6); feu.position.set(2.5, -1.5, 2.5); e.s.add(feu); e.soleil(0xfff0d8, 4, -4, 5, 6); e.s.environmentIntensity = 1.7;
    const N = 150, h = des(9), p = new Float32Array(N * 3), q = Array.from({ length: N }, () => [h() * 12 - 6, h() * 8 - 4, h() * 5 - 3, .25 + h() * .6, h() * 6]);
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(p, 3));
    const c = document.createElement("canvas"); c.width = c.height = 32; const k = c.getContext("2d"), d = k.createRadialGradient(16, 16, 0, 16, 16, 16); d.addColorStop(0, "#fff"); d.addColorStop(.35, "#ffb35c"); d.addColorStop(1, "#ff5a0000"); k.fillStyle = d; k.fillRect(0, 0, 32, 32);
    e.s.add(new T.Points(g, new T.PointsMaterial({ size: .13, map: new T.CanvasTexture(c), transparent: true, depthWrite: false, blending: T.AdditiveBlending })));
    let mx = 0, my = 0; addEventListener("pointermove", ev => { if (ev.pointerType === "mouse") { mx = ev.clientX / innerWidth - .5; my = ev.clientY / innerHeight - .5; } }, { passive: true });
    e.cadre = a => { e.c.position.z = a < 1 ? 5.6 / a * .92 + 1.2 : 9.4; e.c.position.z = Math.max(8.6, e.c.position.z); };
    e.maj = (t, dt) => {
      const sc = clamp(scrollY / innerHeight);
      e.px = vers(e.px, mx + incl.x * .7, dt); e.py = vers(e.py, my + incl.y * .6, dt); son.feu(clamp(1 - sc * 1.3));
      const entree = calme ? 1 : 1 - Math.pow(1 - clamp(t / 1.9), 4);
      e.pivot.rotation.set(e.rx + e.py * .35 + sc * .5, e.ry + e.px * .9 - .28 + Math.sin(t * .55) * .2 + (1 - entree) * -2.6 + sc * 1.6, 0);
      e.pivot.position.y = Math.sin(t * .8) * .06 + sc * .9; e.pivot.scale.setScalar(.4 + entree * .6);
      feu.intensity = 60 + Math.sin(t * 9) * 9 + Math.sin(t * 23) * 6;
      q.forEach(([x, y, z, v, f], i) => { p[i * 3] = x + Math.sin(t * v + f) * .4; p[i * 3 + 1] = ((y + 4 + t * v) % 8) - 4; p[i * 3 + 2] = z; }); g.attributes.position.needsUpdate = true;
    };
  },

  /* La Tunisienne : chaque ingrédient tombe à son tour pendant le défilement */
  composer(el) {
    const e = scene(el, { ombre: true, fov: 30, env: .75 }), pz = pizza(), L = pz.userData.couches, piste = el.closest(".piste"), li = [...piste.querySelectorAll("[data-etape]")];
    e.pivot.add(pz); e.soleil(0xfff0da, 3.2, -4, 7, 3, 3); piste.classList.add("active");
    let p = 0, vise = 0; const n = L.length;
    const lire = () => { const b = piste.getBoundingClientRect(); vise = clamp(-b.top / Math.max(1, b.height - innerHeight)); e.reveil(); };
    addEventListener("scroll", lire, { passive: true }); addEventListener("resize", lire); lire(); p = vise;
    e.cadre = a => { const z = a < 1.05 ? 9.6 / Math.max(a, .55) * .92 : 9.6; e.c.position.set(0, z * .58, z * .82); e.c.lookAt(0, .15, 0); };
    let der = -1;
    e.maj = (t, dt) => {
      p = calme ? vise : vers(p, vise, dt, 7);
      const q = clamp(p / .86) * (n - 1), etape = Math.floor(q + .45);
      L.forEach((c, i) => { if (!i) return; const k = clamp((q - i + 1) * 1.15), r = 1 - k; c.visible = k > .001; const chute = k < .8 ? 1 - Math.pow(k / .8, 2) : Math.sin((k - .8) / .2 * Math.PI) * .035; c.position.y = Math.max(0, chute * 3.4); c.scale.setScalar(clamp(k * 3, .001)); c.rotation.y = r * 1.4; });
      L[0].scale.set(1, 1 - Math.sin(clamp((q % 1) * 1.15 - .8, 0, .2) * 5 * Math.PI) * .05, 1);
      e.pivot.rotation.set(e.rx * .8 + doux(clamp((p - .86) / .14)) * .35, e.ry + p * 2.4 + t * .1, 0);
      if (etape !== der) { if (der >= 0 && etape > der) son.pose([1, .5, 1.2, .8, 1.3, .6, .9][etape]); der = etape; li.forEach((x, i) => { x.classList.toggle("mis", i <= etape); x.classList.toggle("ici", i === etape); }); }
    };
  },

  /* Carte : le plat suit l'onglet choisi */
  plat(el) {
    const e = scene(el, { ombre: true, fov: 30, env: .8 }), faits = {}, usine = [mlewi, pizza, tacos, burger], noms = ["Mlewi", "Pizza Tunisienne", "Tacos", "Burger"];
    e.soleil(0xfff0da, 3.2, -4, 6, 4, 3);
    let ici = null, i0 = 0, k = 1;
    const mettre = i => { i0 = i; faits[i] ??= usine[i](); if (ici) e.pivot.remove(ici); ici = faits[i]; ici.rotation.x = i === 1 ? .28 : 0; e.pivot.add(ici); k = calme ? 1 : 0; el.setAttribute("aria-label", noms[i] + " en 3D, à faire tourner"); e.reveil(); };
    document.addEventListener("famille", ev => { if (ev.detail !== i0) mettre(ev.detail); }); mettre(Math.max(0, [...document.querySelectorAll("[role=tab]")].findIndex(b => b.getAttribute("aria-selected") === "true")));
    e.cadre = a => { const z = 8.2 * Math.max(1, 1.12 / a); e.c.position.set(0, z * .42, z * .9); e.c.lookAt(0, 0, 0); };
    e.maj = (t, dt) => { k = Math.min(1, k + dt * 1.5); const q = 1 - Math.pow(1 - k, 4); e.pivot.scale.setScalar(.2 + q * .8); e.pivot.rotation.set(e.rx + incl.y * .4, e.ry + incl.x * .6 + t * .35 + (1 - q) * -3.4, 0); e.pivot.position.y = Math.sin(t * .9) * .05; };
  },

  /* Événements : autant de couverts que de convives */
  salle(el) {
    const e = scene(el, { ombre: true, fov: 34, env: .35 }), { g, poser } = salle(), r = $("#nb"), v = $("#nb-txt"), a = $("#nb-lien");
    e.pivot.add(g); e.s.fog = new T.Fog(0x101010, 14, 44); e.soleil(0xffe3b8, 3.8, -6, 11, 5, 15); e.s.environmentIntensity = .7;
    let n = +r.value, d = 7, x = 0, z = 0; const maj = () => { n = +r.value; v.textContent = n; a.href = "contact.html?convives=" + n; a.textContent = "Demander un devis pour " + n + " convives"; e.reveil(); };
    r.addEventListener("input", maj); maj(); poser(n, 1); poser(n, 1);
    e.maj = (t, dt) => {
      const b = poser(n, calme ? 1 : dt), as = e.c.aspect, but = Math.max(6.2, (b.l + 1.6) / Math.min(1.25, as) * 1.22 + b.r * .62), f = calme ? 1 : dt;
      d = vers(d, but, f, 2.6); x = vers(x, b.cx, f, 2.6); z = vers(z, -b.r / 2, f, 2.6); g.position.set(-x, -.4, -z);
      e.pivot.rotation.y = e.ry + Math.sin(t * .22) * .22; e.c.position.set(0, d * (.52 + e.rx * .4), d * .86); e.c.lookAt(0, .1, 0); e.s.fog.near = d * 1.3; e.s.fog.far = d * 3;
    };
    if (calme) for (let i = 0; i < 60; i++) e.maj(0, .1);
  },

  /* Contact : la façade, à l'heure de Créteil ou à celle que l'on choisit */
  facade(el) {
    const e = scene(el, { ombre: true, fov: 28, env: .32 }), f = facade(), L = f.userData; e.pivot.add(f);
    const sol = e.soleil(0xffffff, 1, 0, 8, 9, 7), r = $("#heure"), astre = new T.Mesh(new T.SphereGeometry(.75, 32, 24), new T.MeshBasicMaterial({ color: 0xffffff, fog: false })); e.s.add(astre);
    const NE = 220, h = des(12), pe = new Float32Array(NE * 3); for (let i = 0; i < NE; i++) { pe[i * 3] = h() * 60 - 30; pe[i * 3 + 1] = h() * 18 - 2; pe[i * 3 + 2] = -22; } const ge = new T.BufferGeometry(); ge.setAttribute("position", new T.BufferAttribute(pe, 3)); const me = new T.PointsMaterial({ color: 0xffffff, size: .09, transparent: true }); e.s.add(new T.Points(ge, me));
    /* heure, haut du ciel, bas du ciel, soleil, force */
    const C = [[0, "#07090f", "#101218", "#8fa8d8", .7], [5.5, "#0d1220", "#2a2430", "#8fa8d8", .7], [7.5, "#35507a", "#e39a62", "#ffb070", 2], [10, "#4f86bd", "#bcd3e2", "#fff2dc", 3.6], [14, "#3f7fc0", "#a9cbe4", "#ffffff", 4.2], [17.5, "#4a78a8", "#e8bd86", "#ffd9a0", 3.2], [19.5, "#2a2a52", "#d8653a", "#ff8a4a", 1.8], [21, "#0e1228", "#3a2434", "#8fa8d8", .8], [24, "#07090f", "#101218", "#8fa8d8", .7]].map(x => [x[0], ...x.slice(1, 4).map(c => new T.Color(c)), x[4]]);
    const paris = () => { const p = new Intl.DateTimeFormat("fr-FR", { timeZone: "Europe/Paris", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date()), v = t => +p.find(x => x.type === t).value; return v("hour") + v("minute") / 60; };
    const cc = document.createElement("canvas"); cc.width = 2; cc.height = 128; const kc = cc.getContext("2d"), ciel = new T.CanvasTexture(cc); ciel.colorSpace = T.SRGBColorSpace; e.s.background = ciel;
    let but = paris(), H = calme ? but : but - 5, direct = true; const a = new T.Color(), b = new T.Color();
    const ecrire = () => { const m = Math.round((but % 24) * 60) % 1440; $("#heure-txt").textContent = `${m / 60 | 0} h ${String(m % 60).padStart(2, "0")}`; $("#heure-dit").textContent = direct ? "En ce moment à Créteil" : "Heure choisie"; $("#maintenant").hidden = direct; };
    r.value = but; ecrire(); r.addEventListener("input", () => { direct = false; but = +r.value; ecrire(); e.reveil(); });
    $("#maintenant").onclick = () => { direct = true; but = paris(); r.value = but; ecrire(); e.reveil(); };
    setInterval(() => { if (direct) { but = paris(); r.value = but; ecrire(); } }, 30000); $("#horloge").hidden = false;
    e.cadre = a => { const z = Math.max(12.5, 21 / a * .95); e.c.position.set(0, .9, z); e.c.lookAt(0, .05, 0); };
    e.maj = (t, dt) => {
      H = calme ? but : vers(H, but, dt, 3); const x = ((H % 24) + 24) % 24; let i = 0; while (i < C.length - 2 && C[i + 1][0] <= x) i++; const p = C[i], q = C[i + 1], u = doux((x - p[0]) / (q[0] - p[0]));
      a.lerpColors(p[1], q[1], u); b.lerpColors(p[2], q[2], u); const dg = kc.createLinearGradient(0, 0, 0, 128); dg.addColorStop(0, "#" + a.getHexString()); dg.addColorStop(.62, "#" + b.getHexString()); kc.fillStyle = dg; kc.fillRect(0, 0, 2, 128); ciel.needsUpdate = true;
      const jour = clamp((u * (q[4] - p[4]) + p[4] - .8) / 2.4), nuit = 1 - jour, sj = x > 6 && x < 20.5; sol.color.lerpColors(p[3], q[3], u); sol.intensity = p[4] + (q[4] - p[4]) * u; const an = sj ? (x - 6) / 14.5 * Math.PI : ((x + 24 - 20.5) % 24) / 9.5 * Math.PI;
      sol.position.set(-Math.cos(an) * 9, 2.5 + Math.sin(an) * 8, 8); astre.position.set(-Math.cos(an) * 9.5, .6 + Math.sin(an) * 5.4, -14); astre.material.color.set(sj ? 0xfff0c4 : 0xdfe6f2).multiplyScalar(sj ? 1.6 : .9); astre.scale.setScalar(sj ? 1 : .62);
      e.s.environmentIntensity = .3 + jour * .75; me.opacity = nuit * .8; L.lampes.forEach(l => l.intensity = l.userData.i * (.12 + nuit * .95)); L.enseigne.emissiveIntensity = .12 + nuit * .7;
      e.ry = clamp(e.ry, -.95, .95); e.pivot.rotation.set(clamp(e.rx, -.05, .4) + incl.y * .08, e.ry + incl.x * .35 - .32 + Math.sin(t * .3) * .16, 0);
    };
  }
};

const lancer = el => { try { scenes[el.dataset.scene](el); } catch (x) { document.documentElement.classList.remove("charge3d"); el.classList.remove("prete"); el.replaceChildren(...[...el.children].filter(c => c.tagName !== "CANVAS")); console.warn("Scène 3D indisponible :", x.message); } };
const io = new IntersectionObserver(x => x.forEach(i => { if (i.isIntersecting) { io.unobserve(i.target); lancer(i.target); } }), { rootMargin: "500px 0px" });
document.querySelectorAll("[data-scene]").forEach(el => io.observe(el));
const bs = $("#sens"); if (bs) bouton(bs);
