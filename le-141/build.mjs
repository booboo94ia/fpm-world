/* Assemble les pages : node build.mjs   (aucune dépendance)
   node build.mjs --apercu fichier.html  produit en plus une version en un seul fichier. */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const dir = path.dirname(fileURLToPath(import.meta.url));
const rd = f => fs.readFileSync(path.join(dir, f), "utf8");

/* Adresse définitive du site, sans barre finale. Une fois remplie : liens canoniques, plan du site et image de partage. */
const URL_SITE = "";
const TEL = "01 42 07 81 99", TELH = "tel:+33142078199";
const MAPS = "https://www.google.com/maps/search/?api=1&query=Le%20141%2C%20141%20Rue%20Ch%C3%A9ret%2C%2094000%20Cr%C3%A9teil";
const UBER = "https://www.ubereats.com/fr/store/le-141/blBn1KaIQSS8Q6YGZvwW6Q";
const ROO = "https://deliveroo.fr/fr/menu/paris/creteil-echat-champeval/le-141-141-rue-cheret";

const sizes = JSON.parse(rd("assets/img/tailles.json"));
const img = (n, alt, { s = "100vw", eager, cls } = {}) => {
  const i = sizes[n], u = w => `assets/img/${n}-${w}.webp`;
  return `<picture${cls ? ` class="${cls}"` : ""}><img src="${u(i.ws.at(-1))}" srcset="${i.ws.map(w => `${u(w)} ${w}w`).join(", ")}" sizes="${s}" width="${i.w}" height="${i.h}" alt="${alt}" ${eager ? 'fetchpriority="high"' : 'loading="lazy" decoding="async"'}></picture>`;
};
const carte = JSON.parse(rd("carte.json"));
const slug = t => t.normalize("NFD").replace(/[^\w]+/g, "-").toLowerCase().replace(/^-|-$/g, "");
const cartes = () => `<div class="tabs" role="tablist" aria-label="Familles de plats">${carte.map(c => `<button role="tab" id="t-${slug(c.nom)}" aria-controls="p-${slug(c.nom)}">${c.nom}</button>`).join("")}</div>
${carte.map(c => `<div role="tabpanel" id="p-${slug(c.nom)}" aria-labelledby="t-${slug(c.nom)}"><ul class="dishes">${c.plats.map(([n, d]) => `<li><div><h3>${n}</h3><p>${d}</p></div><button class="add" data-dish="${n}" aria-pressed="false" aria-label="${n} : ajouter à ma demande de devis">Ajouter</button></li>`).join("")}</ul></div>`).join("\n")}`;
const galerie = () => JSON.parse(rd("galerie.json")).map(([n, c, alt, vrai]) =>
  `<li data-c="${c}" data-full="assets/img/${n}-${sizes[n].ws.at(-1)}.webp" data-cap="${alt}${vrai ? "" : " (photo d’illustration)"}"><button aria-label="Agrandir : ${alt}">${img(n, alt, { s: "(max-width:1040px) 50vw, 33vw" })}</button></li>`).join("\n");

const pages = {
  "index.html": ["Accueil", "Le 141 à Créteil : pizzas, tacos et spécialités tunisiennes", "Pizzas, sandwichs, tacos et spécialités tunisiennes au 141 rue Chéret, à Créteil. Sur place, à emporter, en livraison, et sur devis pour vos événements."],
  "cuisine.html": ["Notre cuisine", "Notre cuisine : la carte du 141, Créteil", "Mlewi, makloub, chapati, pizzas, tacos et burgers : la carte du 141 et ses spécialités tunisiennes. Composez votre sélection et demandez un devis."],
  "atelier.html": ["L’atelier", "L’atelier : composez votre pizza en 3D, Le 141, Créteil", "Garnissez, faites cuire et découpez votre pizza en 3D, puis joignez-la à votre demande de devis au 141, à Créteil."],
  "evenements.html": ["Événements privés", "Événements privés et repas de groupe : Le 141, Créteil", "Mariage, anniversaire, réception, dîner professionnel ou séminaire : demandez un devis au 141, à Créteil."],
  "galerie.html": ["Galerie", "Galerie photo : Le 141, Créteil", "Les plats, l’adresse et l’ambiance du 141, restaurant à Créteil."],
  "contact.html": ["Contact et devis", "Demander un devis : Le 141, Créteil", "Décrivez votre événement au 141 : date, nombre de convives, budget. Adresse, téléphone et accès au restaurant de Créteil."],
  "merci.html": ["", "Demande envoyée : Le 141, Créteil", "Votre demande de devis a été envoyée."],
  "mentions.html": ["", "Mentions et données personnelles : Le 141, Créteil", "Données personnelles et crédits photographiques du site du 141."]
};
const navs = Object.entries(pages).filter(([f, p]) => p[0] && f !== "contact.html");

const ld = JSON.stringify({ "@context": "https://schema.org", "@type": "Restaurant", name: "Le 141", telephone: "+33142078199", priceRange: "10–20 €", servesCuisine: ["Pizza", "Tacos", "Sandwichs", "Cuisine tunisienne"], address: { "@type": "PostalAddress", streetAddress: "141 rue Chéret", postalCode: "94000", addressLocality: "Créteil", addressCountry: "FR" }, hasMap: MAPS, ...(URL_SITE && { url: URL_SITE, image: URL_SITE + "/assets/img/partage-social.jpg", hasMenu: URL_SITE + "/cuisine.html" }) });

const vars = { TEL, TELH, MAPS, UBER, ROO, cartes: cartes(), galerie: galerie() };
/* Espaces insécables : ponctuation française, euros et numéro de téléphone */
const typo = h => h.replace(/ ([:?!;»€])/g, "\u00a0$1").replace(/« /g, "«\u00a0").replaceAll(TEL, TEL.replaceAll(" ", "\u00a0")).replace(/(\d) (h|avis|€)/g, "$1\u00a0$2");
const body = f => typo(rd("pages/" + f)
  .replace(/\{\{img ([\w]+) "([^"]*)"(?: (\{.*?\}))?\}\}/g, (_, n, a, o) => img(n, a, o ? JSON.parse(o) : {}))
  .replace(/\{\{(\w+)\}\}/g, (m, k) => { if (!(k in vars)) throw Error(f + " : " + m); return vars[k]; }));

const header = f => `<a class="skip" href="#contenu">Aller au contenu</a>
<header class="top">
  <a class="logo" href="index.html" aria-label="Le 141, accueil"><span>Le</span><b>141</b></a>
  <button class="sens" id="sens" aria-pressed="false" aria-label="Activer le son et les sensations" hidden><i></i><i></i><i></i><i></i></button>
  <button class="burger" aria-expanded="false" aria-controls="nav" aria-label="Ouvrir le menu"><i></i><i></i></button>
  <nav class="nav" id="nav" aria-label="Navigation principale">
    ${navs.map(([h, p]) => `<a href="${h}"${h === f ? ' aria-current="page"' : ""}>${p[0]}</a>`).join("\n    ")}
    <a class="btn" href="contact.html"${f === "contact.html" ? ' aria-current="page"' : ""}>Demander un devis</a>
  </nav>
</header>`;
const footer = typo(`<footer class="band dark">
  <div class="foot-main">
    <a class="logo" href="index.html" aria-label="Le 141, accueil"><span>Le</span><b>141</b></a>
    <div><h2>Venir</h2><p>141 rue Chéret<br>94000 Créteil</p><p><a href="${MAPS}" target="_blank" rel="noopener">Itinéraire</a></p><p><a href="${TELH}">${TEL}</a></p></div>
    <div><h2>Commander</h2><ul><li><a href="${UBER}" target="_blank" rel="noopener">Uber Eats</a></li><li><a href="${ROO}" target="_blank" rel="noopener">Deliveroo</a></li></ul><p class="small soft">Livraison de 18 h à 23 h</p></div>
    <nav aria-label="Pied de page"><h2>Découvrir</h2><ul>${navs.slice(1).map(([h, p]) => `<li><a href="${h}">${p[0]}</a></li>`).join("")}<li><a href="contact.html">Demander un devis</a></li></ul></nav>
  </div>
  <div class="legal"><p>Photos d’illustration, sauf la façade et la pizza en boîte, prises au 141.</p><p><a href="mentions.html">Mentions et données personnelles</a></p></div>
</footer>`);

const head = (f, [, t, d]) => {
  const priv = f === "merci.html", u = URL_SITE && `${URL_SITE}/${f === "index.html" ? "" : f}`;
  return `<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${t}</title>
<meta name="description" content="${d}">
${priv ? '<meta name="robots" content="noindex">\n' : ""}<meta name="theme-color" content="#101010">
<meta property="og:type" content="website"><meta property="og:locale" content="fr_FR"><meta property="og:site_name" content="Le 141">
<meta property="og:title" content="${t}"><meta property="og:description" content="${d}">
${u ? `<link rel="canonical" href="${u}"><meta property="og:url" content="${u}"><meta property="og:image" content="${URL_SITE}/assets/img/partage-social.jpg"><meta name="twitter:card" content="summary_large_image">\n` : ""}<link rel="icon" href="assets/icone.svg" type="image/svg+xml">`;
};
for (const [f, p] of Object.entries(pages)) {
  fs.writeFileSync(path.join(dir, f), `<!doctype html>
<html lang="fr">
<head>
${head(f, p)}
<link rel="preload" href="assets/fonts/gloock.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="assets/site.css">
<script>document.documentElement.classList.add("js")</script>
${f === "index.html" || f === "contact.html" ? `<script type="application/ld+json">${ld}</script>\n` : ""}</head>
<body>
${header(f)}
<main id="contenu">
${body(f)}
</main>
${footer}
<script src="assets/config.js"></script>
<script src="assets/site.js"></script>
</body>
</html>
`);
}
if (URL_SITE) fs.writeFileSync(path.join(dir, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${Object.keys(pages).filter(f => f !== "merci.html").map(f => `<url><loc>${URL_SITE}/${f === "index.html" ? "" : f}</loc></url>`).join("")}</urlset>\n`);
fs.writeFileSync(path.join(dir, "robots.txt"), `User-agent: *\nAllow: /\n${URL_SITE ? `Sitemap: ${URL_SITE}/sitemap.xml\n` : ""}`);

/* Aperçu en un seul fichier : toutes les pages, images et polices incluses */
const k = process.argv.indexOf("--apercu");
if (k > 0) {
  const b64 = (f, m) => `data:${m};base64,${fs.readFileSync(path.join(dir, f)).toString("base64")}`;
  const imgs = {};
  const small = h => h.replace(/ srcset="[^"]*" sizes="[^"]*"/g, "").replace(/(src|data-full)="assets\/img\/(\w+)-\d+\.webp"/g, (_, a, n) => { const w = ["four", "facade", "pizza141"].includes(n) ? sizes[n].ws.at(-1) : 800; imgs[n] ??= b64(`assets/img/${n}-${w}.webp`, "image/webp"); return `${a}="" data-i="${n}"`; })
    .replace(/url\(assets\/img\/(\w+)-\d+\.webp\)/g, (_, n) => { imgs[n] ??= b64(`assets/img/${n}-800.webp`, "image/webp"); return `url(${imgs[n]})`; });
  const css = rd("assets/site.css").replace(/url\((fonts\/[\w.]+)\)/g, (_, f) => `url(${b64("assets/" + f, "font/woff2")})`);
  const views = Object.keys(pages).map(f => `<div class="vue" data-v="${f}" hidden>${small(body(f))}</div>`).join("\n");
  fs.writeFileSync(process.argv[k + 1], `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Le 141, Créteil</title><style>${css}</style><script>document.documentElement.classList.add("js")</script></head><body>${header("")}<main id="contenu">${views}</main>${footer}
<script>window.SANS_3D=1;if(document.createElement("canvas").getContext("webgl2"))document.documentElement.classList.add("charge3d");${rd("assets/config.js")}
const I=${JSON.stringify(imgs)};
document.querySelectorAll("[data-i]").forEach(e=>{const u=I[e.dataset.i];if(e.tagName==="IMG")e.src=u;else e.dataset.full=u});
const go=h=>{const [f,q]=h.split("?");document.querySelectorAll(".vue").forEach(v=>v.hidden=v.dataset.v!==f);document.querySelectorAll(".nav a").forEach(a=>a.getAttribute("href")===f?a.setAttribute("aria-current","page"):a.removeAttribute("aria-current"));scrollTo({top:0,behavior:"instant"});if(q)dispatchEvent(new CustomEvent("prefill",{detail:q}));dispatchEvent(new Event("pageshow"))};
document.addEventListener("click",e=>{const a=e.target.closest("a[href]");if(!a)return;const h=a.getAttribute("href");if(/^\\w+\\.html/.test(h)){e.preventDefault();history.pushState(h,"");go(h)}else if(h==="#contenu"||h.startsWith("#")){e.preventDefault();const t=document.querySelector('.vue:not([hidden]) '+h)||document.querySelector(h);t&&t.scrollIntoView()}});
addEventListener("popstate",e=>go(e.state||"index.html"));go("index.html");
</script><script>${rd("assets/site.js")}</script><script>${rd("assets/3d.js").replaceAll("</script", "<\\/script")}</script></body></html>`);
}
console.log("Site assemblé.");
