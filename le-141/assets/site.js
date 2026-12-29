(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const cfg = window.SITE || {};

  /* Choix de plats, gardés d'une page à l'autre pendant la visite */
  let mem = [];
  const picks = {
    get() { try { return JSON.parse(sessionStorage.getItem("plats141")) || []; } catch { return mem; } },
    set(v) { mem = v; try { sessionStorage.setItem("plats141", JSON.stringify(v)); } catch {} }
  };

  /* En-tête et menu mobile */
  const top = $(".top"), burger = $(".burger"), main = $("main"), foot = $("footer");
  const solid = () => top.classList.toggle("solid", scrollY > 40);
  addEventListener("scroll", solid, { passive: true }); solid();
  const menu = open => {
    top.classList.toggle("open", open);
    burger.setAttribute("aria-expanded", open);
    burger.setAttribute("aria-label", open ? "Fermer le menu" : "Ouvrir le menu");
    document.body.style.overflow = open ? "hidden" : "";
    main.inert = foot.inert = open;
  };
  burger.addEventListener("click", () => menu(burger.getAttribute("aria-expanded") !== "true"));
  $$(".nav a").forEach(a => a.addEventListener("click", () => menu(false)));
  addEventListener("keydown", e => { if (e.key === "Escape" && top.classList.contains("open")) { menu(false); burger.focus(); } });
  matchMedia("(min-width:1041px)").addEventListener("change", e => e.matches && menu(false));

  /* Photos dévoilées au défilement */
  if ("IntersectionObserver" in window) {
    /* on observe le parent : une image entièrement masquée ne serait jamais « visible » */
    $$(".unveil").forEach(el => { const p = el.parentElement; const o = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { el.classList.add("seen"); o.disconnect(); } }, { rootMargin: "0px 0px -8% 0px" }); o.observe(p); });
  } else $$(".unveil").forEach(el => el.classList.add("seen"));

  /* Relief des photos sous la souris */
  if (matchMedia("(hover:hover) and (prefers-reduced-motion:no-preference)").matches) $$(".plates li, .duo>figure").forEach(li => {
    const p = $("picture", li);
    li.addEventListener("pointermove", e => { const b = p.getBoundingClientRect(), x = (e.clientX - b.left) / b.width - .5, y = (e.clientY - b.top) / b.height - .5; p.style.transform = `perspective(1000px) rotateY(${x * 11}deg) rotateX(${-y * 9}deg) translateZ(18px)`; });
    li.addEventListener("pointerleave", () => p.style.transform = "");
  });

  /* Scènes 3D : chargées après la page, et seulement si l'appareil les accepte */
  if ($("[data-scene]") && !window.SANS_3D && !navigator.connection?.saveData) {
    const essai = document.createElement("canvas"), gl = essai.getContext("webgl2");
    if (gl) {
      document.documentElement.classList.add("charge3d");
      gl.getExtension("WEBGL_lose_context")?.loseContext();
      const go = () => { const s = document.createElement("script"); s.src = "assets/3d.js"; s.onerror = () => document.documentElement.classList.remove("charge3d"); document.body.append(s); };
      document.readyState === "complete" ? go() : addEventListener("load", go);
    }
  }

  /* Carte : onglets et sélection */
  const tabs = $$("[role=tab]");
  const show = t => { document.dispatchEvent(new CustomEvent("famille", { detail: tabs.indexOf(t) })); tabs.forEach(b => {
    const on = b === t;
    b.setAttribute("aria-selected", on); b.tabIndex = on ? 0 : -1;
    document.getElementById(b.getAttribute("aria-controls")).hidden = !on;
  }); };
  tabs.forEach((b, i) => {
    b.addEventListener("click", () => show(b));
    b.addEventListener("keydown", e => {
      const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (d) { const n = tabs[(i + d + tabs.length) % tabs.length]; show(n); n.focus(); }
    });
  });
  if (tabs.length) show(tabs[0]);
  const bar = $(".pick");
  const paint = () => {
    const l = picks.get();
    $$(".add").forEach(b => { const on = l.includes(b.dataset.dish); b.setAttribute("aria-pressed", on); b.textContent = on ? "Ajouté" : "Ajouter"; });
    if (bar) { bar.hidden = !l.length; $("span", bar).textContent = l.length > 1 ? l.length + " plats choisis" : "1 plat choisi"; }
    const box = $("#chosen");
    if (box) {
      $("#chosen-wrap").hidden = !l.length;
      box.replaceChildren(...l.map(d => { const b = document.createElement("button"); b.type = "button"; b.textContent = d; b.setAttribute("aria-label", "Retirer " + d); b.onclick = () => { picks.set(picks.get().filter(x => x !== d)); paint(); }; return b; }));
    }
  };
  $$(".add").forEach(b => b.addEventListener("click", () => {
    const l = picks.get(), d = b.dataset.dish;
    picks.set(l.includes(d) ? l.filter(x => x !== d) : [...l, d]); paint();
  }));
  paint(); addEventListener("pageshow", paint);
  document.addEventListener("creation", e => { picks.set([...picks.get().filter(x => x !== e.detail), e.detail]); paint(); });

  /* Galerie : filtres et visionneuse */
  const box = $("#viewer");
  if (box) {
    const items = $$(".mos li"); let list = items, at = 0;
    $$(".filters button").forEach(b => b.addEventListener("click", () => {
      $$(".filters button").forEach(x => x.setAttribute("aria-pressed", x === b));
      list = items.filter(li => { const ok = !b.dataset.f || li.dataset.c === b.dataset.f; li.hidden = !ok; return ok; });
    }));
    const open = i => {
      at = (i + list.length) % list.length;
      const im = $("img", list[at]), big = $("img", box);
      big.src = list[at].dataset.full || im.src; big.alt = im.alt;
      $("#cap").textContent = list[at].dataset.cap; $("#pos").textContent = (at + 1) + " / " + list.length;
      $$("#prev,#next").forEach(b => b.hidden = list.length < 2);
      if (!box.open) { box.showModal(); document.body.style.overflow = "hidden"; }
    };
    /* Anneau en volume : les mêmes photos, à faire tourner */
    const ring = $("#ring"), axe = ring.firstElementChild, N = 12, calme = matchMedia("(prefers-reduced-motion:reduce)").matches;
    let ang = 0, vit = 0, x1 = null, bouge = 0, vu = false, tic = 0;
    items.slice(0, N).forEach((li, i) => { const im = $("img", li).cloneNode(); im.removeAttribute("loading"); im.alt = ""; im.sizes = "300px"; im.draggable = false; im.style.setProperty("--a", i * 360 / N + "deg"); im.dataset.n = i; axe.append(im); });
    const tourne = () => { tic = 0; if (x1 === null) { ang += vit - (calme ? 0 : .09); vit *= .95; } axe.style.transform = `translateZ(calc(var(--r)*-1)) rotateY(${ang}deg)`; if (vu && (!calme || Math.abs(vit) > .01)) tic = requestAnimationFrame(tourne); };
    const relance = () => { if (!tic) tic = requestAnimationFrame(tourne); };
    ring.addEventListener("pointerdown", e => { x1 = e.clientX; bouge = 0; });
    addEventListener("pointermove", e => { if (x1 === null) return; vit = (e.clientX - x1) * .16; ang += vit; bouge += Math.abs(e.clientX - x1); x1 = e.clientX; relance(); });
    ["pointerup", "pointercancel"].forEach(t => addEventListener(t, () => { x1 = null; relance(); }));
    ring.addEventListener("click", e => { const n = e.target.dataset.n; if (n && bouge < 8) { list = items; at = +n; $('.filters [data-f=""]').click(); open(+n); } });
    new IntersectionObserver(x => { vu = x.at(-1).isIntersecting; vu && relance(); }).observe(ring); tourne();
    items.forEach(li => $("button", li).addEventListener("click", () => open(list.indexOf(li))));
    $("#prev").onclick = () => open(at - 1); $("#next").onclick = () => open(at + 1); $("#close").onclick = () => box.close();
    box.addEventListener("close", () => { document.body.style.overflow = ""; $("button", list[at]).focus(); });
    box.addEventListener("keydown", e => { if (e.key === "ArrowRight") open(at + 1); if (e.key === "ArrowLeft") open(at - 1); });
    let x0; box.addEventListener("touchstart", e => x0 = e.touches[0].clientX, { passive: true });
    box.addEventListener("touchend", e => { const d = e.changedTouches[0].clientX - x0; if (Math.abs(d) > 50) open(at + (d < 0 ? 1 : -1)); });
  }

  /* Demande de devis */
  const form = $("#devis");
  if (form) {
    const started = Date.now(), f = form.elements;
    const today = new Date(), iso = [today.getFullYear(), String(today.getMonth() + 1).padStart(2, "0"), String(today.getDate()).padStart(2, "0")].join("-");
    f.date.min = iso;
    const prefill = q => { q = new URLSearchParams(q); const t = q.get("type"), n = q.get("convives"); if (t && [...f.type.options].some(o => o.value === t)) f.type.value = t; if (/^\d{1,3}$/.test(n)) f.convives.value = n; };
    prefill(location.search);
    addEventListener("prefill", e => prefill(e.detail));

    const rules = {
      nom: v => v.trim().length > 2 ? "" : "Indiquez votre nom et votre prénom.",
      email: v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? "" : "Indiquez une adresse complète, par exemple nom@exemple.fr.",
      telephone: v => { const d = v.replace(/\D/g, ""); return /^[+\d\s().-]+$/.test(v) && d.length >= 9 && d.length <= 15 ? "" : "Indiquez un numéro complet, par exemple 06 12 34 56 78."; },
      type: v => v ? "" : "Choisissez le type d’événement.",
      date: v => !v ? "Choisissez une date, même approximative." : v < iso ? "Choisissez une date à venir." : "",
      convives: v => /^\d+$/.test(v) && +v >= 1 && +v <= 1000 ? "" : "Indiquez un nombre entre 1 et 1000.",
      budget: v => v ? "" : "Choisissez une fourchette, ou « À définir ensemble ».",
      lieu: v => v.trim() ? "" : "Indiquez le lieu, ou « Au restaurant ».",
      accord: () => f.accord.checked ? "" : "Cochez cette case pour que le restaurant puisse vous répondre."
    };
    const check = n => {
      const el = f[n], m = rules[n](el.value), e = $("#e-" + n);
      el.setAttribute("aria-invalid", !!m); e.textContent = m; e.hidden = !m; return !m;
    };
    Object.keys(rules).forEach(n => {
      f[n].addEventListener("blur", () => { if (f[n].value && n !== "accord") check(n); });
      f[n].addEventListener("input", () => { if (f[n].getAttribute("aria-invalid") === "true") check(n); });
    });
    const label = el => el.options ? el.options[el.selectedIndex].text : el.value.trim();
    const data = () => ({
      "Nom": label(f.nom), "E-mail": label(f.email), "Téléphone": label(f.telephone), "Événement": label(f.type),
      "Date souhaitée": f.date.value.split("-").reverse().join("/"), "Convives": f.convives.value, "Budget": label(f.budget), "Lieu": label(f.lieu),
      ...(picks.get().length ? { "Plats choisis": picks.get().join(", ") } : {}), ...(f.message.value.trim() ? { "Message": f.message.value.trim() } : {})
    });
    const ready = $("#ready"), status = $("#status"), send = $("#send");
    form.addEventListener("submit", async e => {
      e.preventDefault(); status.textContent = "";
      const bad = Object.keys(rules).filter(n => !check(n));
      if (bad.length) { f[bad[0]].focus(); status.textContent = bad.length > 1 ? bad.length + " champs sont à compléter." : "Un champ est à compléter."; return; }
      /* Anti-robots : champ piège invisible et délai minimal de remplissage */
      if (f.site_web.value || Date.now() - started < 3000) { status.textContent = "L’envoi a été trop rapide pour être accepté. Patientez quelques secondes, puis réessayez."; return; }
      const d = data();
      if (!cfg.formEndpoint) {
        $("#recap").textContent = Object.entries(d).map(([k, v]) => k + " : " + v).join("\n");
        form.hidden = true; ready.hidden = false; ready.focus(); ready.scrollIntoView({ block: "start" }); return;
      }
      send.disabled = true; send.textContent = "Envoi en cours…";
      try {
        const r = await fetch(cfg.formEndpoint, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify({ ...cfg.formExtra, subject: "Demande de devis : " + d["Événement"], email: d["E-mail"], ...d }) });
        const j = await r.json().catch(() => ({}));
        if (!r.ok || String(j.success) === "false") throw 0;
        picks.set([]); location.href = "merci.html";
      } catch {
        status.textContent = "La demande n’est pas partie. Vérifiez votre connexion et réessayez, ou appelez le " + cfg.phone + ".";
        send.disabled = false; send.textContent = "Demander un devis";
      }
    });
    $("#edit").onclick = () => { ready.hidden = true; form.hidden = false; f.nom.focus(); };
    $("#copy").onclick = async e => {
      try { await navigator.clipboard.writeText($("#recap").textContent); e.target.textContent = "Récapitulatif copié"; }
      catch { getSelection().selectAllChildren($("#recap")); e.target.textContent = "Texte sélectionné, copiez-le"; }
    };
  }
})();
