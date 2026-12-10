# SPEC b15a-coque : coque d'application (B15, lot 1)

- Classe du lot : courant ; Type : fonctionnel ; Exigences citées : ROAD-B15 (fiche I-20261209-1021, D1, D3, D4), ADR-002, ADR-003
## But
Remplacer la page unique par une coque : rail à gauche (Accueil, Circuit, Plan, Lots, Équipe, Journal, Nouveau projet), barre du haut (sélecteur de projet, âge des données, Mouvement), une seule vue visible, choisie par l'adresse `#/vue` ; graphe dans Circuit à la hauteur de la fenêtre ; un seul bandeau « Non relevé » pour les blocs absents ; l'échec de lecture et l'état périmé au-dessus de toutes les vues ; la vue Équipe montre les cartes des agents de B10 (`equipe()`, champs seulement). Lecture seule, aucune action nouvelle, rien sous web/actions/**.
## Critères d'acceptation (binaires, `node --test tests/*.test.mjs`)
- [ ] `tests/coque.test.mjs` : `vueDe` rend la vue de `#/accueil` … `#/journal`, et `accueil` pour une adresse vide ou inconnue ; `montrer` laisse une seule vue sans `hidden` et pose `aria-current="page"` sur sa seule entrée du rail.
- [ ] `tests/coque.test.mjs` : la feuille force `display: none` sur toute vue `[hidden]` (aucune vue masquée cliquable) ; la page porte les six vues, toutes `hidden` au départ (le routeur choisit).
- [ ] `tests/coque.test.mjs` : `nonReleves` rend « métriques (K30a) » sans bloc `metriques`, « sessions (K30c) » en portée dépôt sans `sessions`, rien avec les deux ; le bandeau de métriques n'est plus montré sans bloc (plus de rangée « n/d »).
- [ ] `tests/coque.test.mjs` : le sélecteur liste « Tous les projets » puis `projets[].nom` en amont, le projet courant en dépôt ; un nom hors `NOM_PROJET` n'y entre pas ; texte posé par textContent.
- [ ] Navigateur (Edge sans tête, fixtures depot-alpha et amont) : chaque vue ouverte par son adresse s'affiche seule, `#/vue` rechargé rend la même vue, aucune erreur de console, aucun décalage de mise en page après la première lecture (CLS relevé à 0) ; captures avant/après de chaque vue à 1 440 × 900 (scripts/captures.ps1 -Taille 1440,900).
## Chemins prévus
- web/coque.mjs ; web/coque.css ; web/app.mjs ; web/index.html ; web/vue.mjs ; tests/coque.test.mjs ; scripts/captures.ps1 ; docs/specs/b15a-coque.md ; .xamxam/** ; .claude/HANDOFF-b15a-coque.md
## Preuves du critère 5 (relevé du 09/12, commit relu d3778fd)
- Relevé : Edge sans tête, `--dump-dom`, fenêtre 1 440 × 900, relevé injecté avant app.mjs (erreurs `error`, `unhandledrejection`, `console.error` ; entrées `layout-shift`), lu à 6,5 s (deux lectures de l'état). Chaque adresse est un chargement neuf : c'est le rechargement de `#/vue`. Deux passages complets, identiques :
  - depot-sessions `#/accueil`, `#/circuit`, `#/plan`, `#/lots`, `#/equipe`, `#/journal` : une seule vue visible, celle de l'adresse ; `aria-current` sur sa seule entrée ; 0 élément rendu dans les vues cachées ; 0 erreur ; CLS 0.
  - amont `#/circuit` et `#/accueil` : idem, message « se lit par projet » dans Circuit ; depot-alpha `#/inconnue` : Accueil ; `#/circuit` puis `location.hash = '#/lots'` à 3 s : vue Lots seule.
- Un premier passage, avant ces deux, avait noté une fois un événement `error` sans message sur `#/journal` ; non reproduit en trois passages (cause inconnue, noté au HANDOFF).
- Captures 1 440 × 900 (`scripts/captures.ps1 -Taille 1440,900 -Seulement coque-*`), dans `.scratch/reports/captures/` du dépôt d'origine, listées dans son INDEX.md : avant `20261209-1545-coque-*.png` (8), après `20261209-1557-coque-*.png` (8) : depot-accueil, -circuit, -plan, -lots, -equipe, -journal, alpha-accueil, amont-accueil.
## Relevé après rebase sur main 1927400 (10/12, commits 8d103e3 puis correctif CLS)
- Même relevé (Edge sans tête, 1 440 × 900, lu à 6,5 s) : depot-sessions `#/accueil` … `#/journal`, amont `#/circuit` et `#/accueil`, depot-alpha `#/inconnue` : une seule vue visible, `aria-current` sur sa seule entrée, 0 erreur.
- CLS : sur b3e7608, Accueil en portée dépôt à 0,040 (depot-sessions) et 0,049 (depot-alpha) : « Lecture… » posé dans `#racine` était poussé par la section « À toi » (b15b) remplie à la première lecture (main sans la coque : 0,110 et 0,106 ; relecture controleur, critère 5 en écart). Correctif : « Lecture… » posé dans `#accueil`, que la première lecture remplace ; `#racine` part vide. Relevé refait : CLS 0 sur les 12 adresses (dont depot-alpha et depot-accueil `#/accueil`), 0 erreur.
- Accueil (b15b) « Localiser » : la carte du lot est dans la vue Lots, cachée ; `aller` (web/app.mjs) ouvre la vue (`#/lots`) avant le focus. Relevé depot-accueil : vue Lots seule, focus sur le bouton du lot, 0 erreur.
## Tests modifiés
- aucun
## Hors périmètre
- Accueil « À toi » et compteur du titre (b15b) ; journal filtrable (B14) ; clavier (B16) ; écran étroit (B19) ; grammaire visuelle (B20).
