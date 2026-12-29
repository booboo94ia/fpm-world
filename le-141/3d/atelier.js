/* L'atelier : garnir au doigt, avancer ou reculer dans la cuisson, partager. */
import { T, scene, mat, mesh, modele, bruit, fbm, des, clamp, doux, calme } from "./kit.js";
import { pate as faitPate, PROFIL, arc, grain } from "./plats.js";
import { son, incl } from "./sens.js";
const $ = s => document.querySelector(s), TAU = Math.PI * 2, RG = 1.55;
const NOMS = { sauce: "sauce tomate", mozza: "mozzarella", viande: "viande hachée", poivron: "poivrons", champi: "champignons", oignon: "oignons", olive: "olives", harissa: "harissa", oeuf: "œuf" };

export const atelier = el => {
  const e = scene(el, { ombre: true, fov: 30, env: .75, tourne: false }), h = des(4141), R = e.r;
  const lum = e.soleil(0xfff0da, 3.1, -4, 7, 3, 3), braise = new T.PointLight(0xff5a14, 0, 12, 1.5); braise.position.set(0, 1.6, -3.4); e.s.add(braise);
  const tmp = new T.Color(), melange = (k, l, t) => k.lerp(tmp.set(l), clamp(t));

  /* pâte : trois états mémorisés (crue, dorée, brûlée), mélangés selon le temps */
  const pate = faitPate(), gp = pate.geometry, N = gp.attributes.position.count, doree = gp.attributes.color.array.slice(), crue = new Float32Array(N * 3), brulee = new Float32Array(N * 3), k = new T.Color(), pos = gp.attributes.position;
  for (let i = 0; i < N; i++) { const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i), n = fbm(x * 3, y * 3, z * 3); k.set(0xf3e4c4); melange(k, 0xe2cba0, n - .2); k.toArray(crue, i * 3); k.set(0x4a240f); melange(k, 0x0d0705, n * 2.2 - .55 + clamp((Math.hypot(x, z) - 1.5) * 1.2)); k.toArray(brulee, i * 3); }
  e.pivot.add(pate);

  /* sauce : peinte au doigt sur une toile */
  const c = document.createElement("canvas"); c.width = c.height = 512; const g = c.getContext("2d"), ts = new T.CanvasTexture(c); ts.colorSpace = T.SRGBColorSpace;
  const geoS = modele(new T.RingGeometry(.001, 1.68, 110, 40).rotateX(-Math.PI / 2), v => { v.y = .078 + fbm(v.x * 5, v.z * 5) * .045; }), msau = mat(0xffffff, .36, { map: ts, transparent: true, alphaTest: .35, clearcoat: .45, clearcoatRoughness: .3 });
  const nap = mesh(geoS, msau); e.pivot.add(nap);
  const peindre = (x, z) => { const X = (x / 3.36 + .5) * 512, Y = (z / 3.36 + .5) * 512; for (let i = 0; i < 9; i++) { const a = h() * TAU, r = h() * 24; if (!i) { g.fillStyle = "#821c0b"; g.beginPath(); g.arc(X, Y, 27, 0, TAU); g.fill(); } g.fillStyle = ["#8a1f0c55", "#6f170a55", "#97280f55"][i % 3]; g.beginPath(); g.arc(X + Math.cos(a) * r, Y + Math.sin(a) * r, 15 + h() * 15, 0, TAU); g.fill(); } ts.needsUpdate = true; };

  /* garnitures : une réserve par ingrédient, chaque pièce tombe là où passe le doigt */
  const flaque = modele(new T.SphereGeometry(.3, 40, 18), v => { const a = Math.atan2(v.z, v.x), q = 1 + (fbm(Math.cos(a) * 2.4 + 5, Math.sin(a) * 2.4) - .5) * .8; v.x *= q; v.z *= q; v.y *= .17; });
  const rape = new T.CapsuleGeometry(.018, .15, 3, 8).rotateZ(Math.PI / 2);
  const champ = () => { const s = new T.Shape(); s.moveTo(-.055, -.17); s.quadraticCurveTo(-.04, -.05, -.06, 0); s.quadraticCurveTo(-.19, -.03, -.2, .03); s.bezierCurveTo(-.18, .2, .18, .2, .2, .03); s.quadraticCurveTo(.19, -.03, .06, 0); s.quadraticCurveTo(.04, -.05, .055, -.17); s.closePath(); return new T.ExtrudeGeometry(s, { depth: .03, bevelSize: .012, bevelThickness: .012, bevelSegments: 2 }).rotateX(-Math.PI / 2); };
  const jaune = new T.SphereGeometry(.19, 32, 22).scale(1, .62, 1), blanc = modele(new T.SphereGeometry(.44, 60, 30), v => { const a = Math.atan2(v.z, v.x), q = 1 + (fbm(Math.cos(a) * 2 + 4, Math.sin(a) * 2, 3) - .45) * .7; v.x *= q; v.z *= q; v.y *= .12; });
  const T0 = { /* géométrie, couleurs crue / cuite / brûlée, hauteur, nombre max, espacement, pièces par dépôt */
    mozza: [flaque, [0xfffaf0, 0xf6d999, 0x4b260e], .105, 170, .2, 1, { roughness: .4, clearcoat: .35 }], rape: [rape, [0xfffbf0, 0xfff0c8, 0x5a2e10], .17, 510, 0, 0, {}],
    viande: [grain(), [0x8f4a3a, 0x65371c, 0x1b0d06], .19, 200, .15, 2, { roughness: .6 }], poivron: [arc(3.6), [0xffffff, 0xd8c8a8, 0x2a1a10], .23, 60, .36, 1, { roughness: .28, clearcoat: .7 }],
    champi: [champ(), [0xeadcc6, 0xb58f63, 0x2b1a0e], .2, 70, .3, 1, {}], oignon: [new T.TorusGeometry(.17, .022, 8, 40).rotateX(Math.PI / 2), [0xd9a3c4, 0xb97f8c, 0x2c1614], .23, 70, .3, 1, { roughness: .25, clearcoat: .6 }],
    olive: [new T.TorusGeometry(.075, .045, 14, 28).rotateX(Math.PI / 2), [0x2b2436, 0x1f1922, 0x0b0808], .22, 80, .26, 1, { roughness: .18, clearcoat: 1 }],
    harissa: [new T.SphereGeometry(.04, 12, 10), [0xa81a08, 0x8a1206, 0x240804], .27, 900, .035, 1, { roughness: .2, clearcoat: 1 }],
    oeuf: [blanc, [0xf3efe2, 0xfffcf4, 0x6b431f], .25, 4, .8, 1, { roughness: .2, clearcoat: .8 }], jaune: [jaune, [0xffa312, 0xf08f0a, 0x5a2c08], .3, 4, 0, 0, { roughness: .12, clearcoat: 1 }]
  }, S = {}, d = new T.Object3D(), PV = [0xc22412, 0x4a8a2a, 0xe4a21a];
  for (const [n, [geo, col, y, max, pas, par, o]] of Object.entries(T0)) { const m = new T.InstancedMesh(geo, mat(0xffffff, .5, o), max); m.count = 0; m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.setColorAt(0, tmp.set(0xffffff)); e.pivot.add(m); S[n] = { m, col, y, max, pas, par, l: [] }; }
  const piece = (n, x, z, plus = {}) => { const s = S[n]; if (s.l.length >= s.max) return false; s.l.push({ x, z, y: calme ? 0 : 1.6 + h() * .5, v: 0, a: h() * TAU, p: (h() - .5) * .5, s: .8 + h() * .45, c: PV[h() * 3 | 0], ...plus }); return true; };
  let choix = "sauce", temps = 0, vtemps = 0, peau = -1, etape = 0, parts = 8, ecart = 0, sale = true, dx = null, dz = null;
  const mis = new Set(), dire = t => $("#at-dit").textContent = t;
  const deposer = (x, z, force) => {
    if (Math.hypot(x, z) > RG) return; const s = S[choix];
    if (dx !== null && !force && Math.hypot(x - dx, z - dz) < (s ? s.pas : .1)) return; dx = x; dz = z;
    if (!s) { peindre(x, z); son.pose(.6); }
    else { let ok = true; for (let i = 0; i < s.par; i++) { const j = choix === "harissa" || choix === "oeuf" ? 0 : .12; const X = x + (h() - .5) * j, Z = z + (h() - .5) * j; ok = piece(choix, X, Z) && ok; if (choix === "mozza") for (let q = 0; q < 3; q++) piece("rape", X + (h() - .5) * .34, Z + (h() - .5) * .34); if (choix === "oeuf" && ok) { const u = s.l.at(-1); u.s = 1; piece("jaune", X + .02, Z, { s: 1, y: u.y }); } } if (!ok) dire(choix === "oeuf" ? "Quatre œufs, c’est le maximum." : "C’est déjà bien garni !"); else if (choix !== "harissa") son.pose(choix === "viande" ? .8 : 1.1); }
    mis.add(choix); $("#at-cuire").disabled = false; sale = true; recette(); e.reveil();
  };
  /* relie deux positions du doigt pour un geste rapide sans trous */
  const tracer = (x, z) => { if (dx === null) return deposer(x, z); const x0 = dx, z0 = dz, pas = S[choix]?.pas || .1, n = Math.min(60, Math.floor(Math.hypot(x - x0, z - z0) / pas)); for (let i = 1; i <= n; i++) deposer(x0 + (x - x0) * i / n, z0 + (z - z0) * i / n, true); };
  const recette = () => { const l = Object.keys(NOMS).filter(n => mis.has(n)).map(n => NOMS[n]); $("#at-recette").textContent = l.length ? l.join(", ") : "Rien pour l’instant."; return l; };
  const pluie = () => { const n = { sauce: 90, harissa: 0, oeuf: 1 }[choix] ?? Math.round(1.9 / S[choix].pas ** 1.15 + 3); if (choix === "harissa") { for (let i = 0; i < 260; i++) { const q = i / 260, a = q * TAU * 3.4, r = .3 + q * 1.05; setTimeout(() => { choix === "harissa" && deposer(Math.cos(a) * r, Math.sin(a) * r, true); }, calme ? 0 : i * 4); } return; } const c0 = choix; for (let i = 0; i < n; i++) { const a = i * 2.39996 + h() * .4, r = n === 1 ? S.oeuf.l.length * .62 : Math.sqrt((i + .5) / n) * 1.42; setTimeout(() => { if (choix === c0) deposer(Math.cos(a) * r, Math.sin(a) * r, true); }, calme ? 0 : i * 14); } };
  const vider = () => { g.clearRect(0, 0, 512, 512); ts.needsUpdate = true; for (const s of Object.values(S)) { s.l = []; s.m.count = 0; } mis.clear(); dx = null; $("#at-cuire").disabled = true; recette(); dire("On repart d’une pâte nue."); sale = true; e.reveil(); };

  /* gestes */
  const ray = new T.Raycaster(), plan = new T.Plane(), v2 = new T.Vector2(), hit = new T.Vector3(), nrm = new T.Vector3(); let bas = false, ox = 0;
  const viser = ev => { const b = el.getBoundingClientRect(); v2.set((ev.clientX - b.left) / b.width * 2 - 1, 1 - (ev.clientY - b.top) / b.height * 2); ray.setFromCamera(v2, e.c); plan.setFromNormalAndCoplanarPoint(nrm.set(0, 1, 0).transformDirection(e.pivot.matrixWorld), hit.set(0, .2, 0).applyMatrix4(e.pivot.matrixWorld)); if (ray.ray.intersectPlane(plan, hit)) { e.pivot.worldToLocal(hit); return hit; } };
  el.addEventListener("pointerdown", ev => { bas = true; ox = ev.clientX; el.setPointerCapture(ev.pointerId); if (etape === 0) { dx = null; const p = viser(ev); p && deposer(p.x, p.z); } });
  el.addEventListener("pointermove", ev => { if (!bas) return; if (etape === 0) { for (const q of ev.getCoalescedEvents?.() ?? [ev]) { const p = viser(q); p && tracer(p.x, p.z); } } else { e.vy = (ev.clientX - ox) * .008; e.ry += e.vy; ox = ev.clientX; e.reveil(); } });
  for (const t of ["pointerup", "pointercancel"]) el.addEventListener(t, () => { bas = false; dx = null; });

  /* fumée */
  const NF = 40, pf = new Float32Array(NF * 3), gf = new T.BufferGeometry(); gf.setAttribute("position", new T.BufferAttribute(pf, 3)); const cf = document.createElement("canvas"); cf.width = cf.height = 64; const kf = cf.getContext("2d"), df = kf.createRadialGradient(32, 32, 0, 32, 32, 32); df.addColorStop(0, "#ffffff2e"); df.addColorStop(1, "#ffffff00"); kf.fillStyle = df; kf.fillRect(0, 0, 64, 64);
  const mf = new T.PointsMaterial({ map: new T.CanvasTexture(cf), size: 2.6, transparent: true, depthWrite: false, opacity: 0 }); const fum = new T.Points(gf, mf); fum.frustumCulled = false; e.s.add(fum);

  /* tranche visible quand on écarte les parts */
  const sh = new T.Shape(PROFIL.map(p => new T.Vector2(p[0] * .985, p[1] - .004))), gt = new T.ShapeGeometry(sh), mt = mat(0xf2dcae, .9, { side: T.DoubleSide }), t1 = new T.Mesh(gt, mt), t2 = new T.Mesh(gt, mt); t1.visible = t2.visible = false; e.pivot.add(t1, t2);

  const cuisson = v => { temps = v; $("#at-temps").value = Math.round(v * 100); const m = v < .12 ? "Crue" : v < .38 ? "Ça commence à prendre" : v < .68 ? "Dorée à point" : v < .84 ? "Bien croustillante" : "Brûlée… reculez dans le temps"; if ($("#at-etat").textContent !== m) $("#at-etat").textContent = m; };
  const aller = i => {
    etape = i; el.dataset.etape = i; document.querySelectorAll("[data-pas]").forEach(x => x.hidden = +x.dataset.pas !== i);
    if (i === 0) { cuisson(0); vtemps = 0; dire("Glissez sur la pâte pour garnir."); }
    if (i === 1) { dire("Le curseur, c’est le temps : avancez, reculez."); if (temps < .02) { if (calme) cuisson(.55); else vtemps = .55; } }
    if (i === 2) { dire("Faites tourner la pizza, choisissez le nombre de parts."); vtemps = 0; son.coupe(); if (!$("#at-nom").value) $("#at-nom").placeholder = mis.has("harissa") ? "La Piquante" : mis.has("oeuf") ? "La Matinale" : "La Maison"; }
    if (i !== 1) { son.gresille(0); son.feu(0); } $("#at-titre" + i)?.focus({ preventScroll: true }); e.reveil();
  };
  document.querySelectorAll("#at-ing button").forEach(b => b.addEventListener("click", () => { choix = b.dataset.i; document.querySelectorAll("#at-ing button").forEach(x => x.setAttribute("aria-pressed", x === b)); dx = null; }));
  $("#at-pluie").onclick = pluie; $("#at-vider").onclick = vider; $("#at-cuire").onclick = () => aller(1);
  $("#at-temps").addEventListener("input", x => { vtemps = 0; cuisson(x.target.value / 100); e.reveil(); });
  $("#at-couper").onclick = () => { son.cloche(); aller(2); }; document.querySelectorAll(".at-retour").forEach(b => b.onclick = () => aller(etape - 1));
  $("#at-parts").addEventListener("input", x => { parts = +x.target.value; $("#at-nparts").textContent = parts; son.coupe(); e.reveil(); });
  $("#at-ajout").onclick = () => { const nom = ($("#at-nom").value.trim() || $("#at-nom").placeholder).replace(/[«»]/g, ""); document.dispatchEvent(new CustomEvent("creation", { detail: `Création « ${nom} » : ${recette().join(", ")}` })); $("#at-fini").hidden = false; son.cloche(); };

  e.cadre = a => { const z = 9 * Math.max(1, .98 / a); e.c.position.set(0, z * .66, z * .75); e.c.lookAt(0, .05, 0); };
  const p1 = new T.Plane(), p2 = new T.Plane(), dir = new T.Vector3();
  e.maj = (t, dt) => {
    if (vtemps) { const s = Math.min(vtemps, temps + dt * .16); cuisson(s); if (s >= vtemps) { vtemps = 0; son.cloche(); dire("Dorée à point. Allez plus loin, ou revenez en arrière."); } }
    const q = etape ? temps : 0, dore = clamp(q / .55), brul = doux(clamp((q - .66) / .34)), fonte = doux(clamp((q - .06) / .36));
    if (Math.abs(q - peau) > .002) { const a = gp.attributes.color.array, x = doux(dore); for (let i = 0; i < a.length; i++) { const u = crue[i] + (doree[i] - crue[i]) * x; a[i] = u + (brulee[i] - u) * brul; } gp.attributes.color.needsUpdate = true; msau.color.setScalar(1 - brul * .75); peau = q; sale = true; }
    /* la croûte gonfle avec la chaleur */
    pate.scale.y = .78 + dore * .24 - brul * .06;
    let bouge = sale;
    if (!bouge) for (const s of Object.values(S)) if (s.l.some(o => o.y > 0 || o.v)) { bouge = true; break; }
    if (bouge) { sale = false; for (const [n, s] of Object.entries(S)) {
      s.l.forEach((o, i) => {
        if (o.y > 0 || o.v) { o.v -= 14 * dt; o.y += o.v * dt; if (o.y <= 0) { o.y = 0; o.v = o.v < -1.4 ? -o.v * .22 : 0; } }
        let ex = 1, ey = 1; if (n === "mozza") { ex = .5 + fonte * .8; ey = .5 + fonte * .7; } else if (n === "rape") ex = ey = Math.max(.001, 1 - fonte * 1.05); else if (n === "champi" || n === "oignon") ex = 1 - dore * .14; else if (n === "oeuf") ey = .55 + dore * .5;
        d.position.set(o.x, s.y + o.y + (i % 5) * .004, o.z); d.rotation.set(n === "poivron" ? Math.PI / 2 + o.p * .4 : n === "mozza" || n === "oeuf" || n === "jaune" ? 0 : o.p, n === "poivron" ? 0 : o.a, n === "poivron" ? o.a : 0); d.scale.set(o.s * ex, o.s * ey, o.s * ex); d.updateMatrix(); s.m.setMatrixAt(i, d.matrix);
        k.set(s.col[0]).lerp(tmp.set(s.col[1]), dore).lerp(tmp.set(s.col[2]), brul); if (n === "poivron") k.multiply(tmp.set(o.c)); s.m.setColorAt(i, k);
      }); s.m.count = s.l.length; s.m.instanceMatrix.needsUpdate = true; if (s.m.instanceColor) s.m.instanceColor.needsUpdate = true; } }
    /* four */
    const four = etape === 1 ? 1 : 0; braise.intensity += (four * (55 + Math.sin(t * 11) * 9 + Math.sin(t * 27) * 5) - braise.intensity) * Math.min(1, dt * 4 + (calme ? 1 : 0)); lum.intensity += ((four ? 1.7 : 3.1) - lum.intensity) * Math.min(1, dt * 4);
    if (four) { son.feu(1); son.gresille(clamp((q - .1) * 1.6) * (1 - brul * .5)); }
    mf.opacity += (((etape === 1 ? clamp(q - .3) * .5 + brul * .8 : etape === 2 ? .22 + brul * .3 : 0)) - mf.opacity) * Math.min(1, dt * 2); mf.color.setScalar(1 - brul * .7);
    for (let i = 0; i < NF; i++) { const f = (t * (.12 + (i % 7) * .015) + i / NF) % 1, a = i * 2.4; pf[i * 3] = Math.cos(a) * (.3 + (i % 5) * .28) + Math.sin(t + i) * .12 * f; pf[i * 3 + 1] = .3 + f * 2.6; pf[i * 3 + 2] = Math.sin(a) * (.3 + (i % 5) * .28); } gf.attributes.position.needsUpdate = true;
    ecart += ((etape === 2 ? 1 : 0) - ecart) * Math.min(1, calme ? 1 : dt * 5);
    e.c.zoom = 1 - ecart * .13; e.c.updateProjectionMatrix();
    if (etape) { if (!bas) { e.ry += e.vy + (calme ? 0 : dt * .16); e.vy *= .94; } } else { e.ry += (0 - Math.atan2(Math.sin(e.ry), Math.cos(e.ry))) * Math.min(1, dt * 5); }
    e.pivot.rotation.set(incl.y * .25, e.ry, -incl.x * .3);
  };
  /* rendu en autant de passes que de parts, chacune découpée par deux plans */
  e.dessine = () => {
    if (ecart < .01) { R.clippingPlanes = []; R.render(e.s, e.c); return; }
    R.autoClear = false; R.clear(); e.pivot.position.set(0, 0, 0); fum.visible = false; R.shadowMap.autoUpdate = false; R.shadowMap.needsUpdate = true; t1.visible = t2.visible = true;
    for (let i = 0; i < parts; i++) {
      const a = i / parts * TAU, b = (i + 1) / parts * TAU, m = (a + b) / 2, o = ecart * (.16 + .012 * parts) + (calme ? 0 : Math.max(0, Math.sin(e.t * 1.1 - i * TAU / parts)) * .06 * ecart);
      e.pivot.position.set(0, 0, 0); e.pivot.updateMatrixWorld(); dir.set(Math.cos(m) * o, 0, Math.sin(m) * o).transformDirection(e.pivot.matrixWorld).multiplyScalar(o); e.pivot.position.copy(dir); e.pivot.updateMatrixWorld();
      p1.setFromNormalAndCoplanarPoint(nrm.set(-Math.sin(a), 0, Math.cos(a)).transformDirection(e.pivot.matrixWorld), dir); p2.setFromNormalAndCoplanarPoint(nrm.set(Math.sin(b), 0, -Math.cos(b)).transformDirection(e.pivot.matrixWorld), dir);
      t1.rotation.y = -a - .004; t2.rotation.y = -b + .004; t1.scale.y = t2.scale.y = pate.scale.y; R.clippingPlanes = [p1, p2]; R.render(e.s, e.c);
    }
    R.clippingPlanes = []; e.pivot.position.set(0, 0, 0); t1.visible = t2.visible = false; e.pivot.visible = false; fum.visible = true; R.render(e.s, e.c); e.pivot.visible = true; R.autoClear = true; R.shadowMap.autoUpdate = true;
  };
  /* une base déjà posée : la première image n'est pas une pâte vide */
  for (let i = 0; i < 110; i++) { const a = i * 2.39996, r = Math.sqrt((i + .5) / 110) * 1.42; peindre(Math.cos(a) * r, Math.sin(a) * r); } mis.add("sauce"); choix = "mozza"; $("#at-cuire").disabled = false; recette(); aller(0);
};
