# Le 141, Créteil

Site statique en six pages, plus la page de confirmation et les mentions. Aucune dépendance.

- `pages/` : textes de chaque page. `carte.json` : les plats. `galerie.json` : les photos.
- `build.mjs` : assemble les pages. Relancer `node build.mjs` après toute modification.
- `3d/` : sources des scènes 3D (three.js, licence MIT). Après modification, dans un dossier où `three` et `esbuild` sont installés : `NODE_PATH=node_modules npx esbuild …/le-141/3d/index.js --bundle --minify --target=es2022 --outfile=…/le-141/assets/3d.js`.
- `3d/atelier.js` : la pizza à composer. `3d/sens.js` : sons synthétisés, vibration et inclinaison, activés par le visiteur.
- `assets/config.js` : réglage de l'envoi des devis.

## Avant la mise en ligne

1. **Activer l'envoi des devis.** Créer un compte gratuit chez Web3Forms ou Formspree avec l'e-mail du restaurant, puis remplir `formEndpoint` (et `formExtra` pour Web3Forms) dans `assets/config.js`. Tant que c'est vide, le site propose d'appeler et n'annonce jamais un envoi.
2. **Indiquer l'adresse du site** dans `URL_SITE`, en haut de `build.mjs`, puis relancer l'assemblage. Cela ajoute les liens canoniques, le plan du site et l'image de partage.
3. **Faire valider par le restaurant** la carte, les horaires, l'offre pour événements et les mentions légales (raison sociale, SIRET, hébergeur).
4. **Remplacer les photos d'illustration** par des photos du restaurant.
