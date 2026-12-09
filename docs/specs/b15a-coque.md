# SPEC b15a-coque : coque d'application (B15, lot 1)

- Classe du lot : courant ; Type : fonctionnel ; Exigences citées : ROAD-B15 (fiche I-20261209-1021, D1, D3, D4), ADR-002, ADR-003
## But
Remplacer la page unique par une coque : rail à gauche (Accueil, Circuit, Plan, Lots, Équipe, Journal, Nouveau projet), barre du haut (sélecteur de projet, âge des données, Mouvement), une seule vue visible, choisie par l'adresse `#/vue` ; graphe dans Circuit à la hauteur de la fenêtre ; un seul bandeau « Non relevé » pour les blocs absents. Lecture seule, aucune action nouvelle, rien sous web/actions/**.
## Critères d'acceptation (binaires, `node --test tests/*.test.mjs`)
- [ ] `tests/coque.test.mjs` : `vueDe` rend la vue de `#/accueil` … `#/journal`, et `accueil` pour une adresse vide ou inconnue ; `montrer` laisse une seule vue sans `hidden` et pose `aria-current="page"` sur sa seule entrée du rail.
- [ ] `tests/coque.test.mjs` : la feuille force `display: none` sur toute vue `[hidden]` (aucune vue masquée cliquable) ; la page porte les six vues, toutes `hidden` au départ (le routeur choisit).
- [ ] `tests/coque.test.mjs` : `nonReleves` rend « métriques (K30a) » sans bloc `metriques`, « sessions (K30c) » en portée dépôt sans `sessions`, rien avec les deux ; le bandeau de métriques n'est plus montré sans bloc (plus de rangée « n/d »).
- [ ] `tests/coque.test.mjs` : le sélecteur liste « Tous les projets » puis `projets[].nom` en amont, le projet courant en dépôt ; un nom hors `NOM_PROJET` n'y entre pas ; texte posé par textContent.
- [ ] Navigateur (Edge sans tête, fixtures depot-alpha et amont) : chaque vue ouverte par son adresse s'affiche seule, `#/vue` rechargé rend la même vue, aucune erreur de console, aucun décalage de mise en page après la première lecture (CLS relevé à 0) ; captures avant/après de chaque vue à 1 440 × 900 (scripts/captures.ps1 -Taille 1440,900).
## Chemins prévus
- web/coque.mjs ; web/coque.css ; web/app.mjs ; web/index.html ; web/vue.mjs ; web/style.css ; tests/coque.test.mjs ; scripts/captures.ps1 ; docs/specs/b15a-coque.md ; .xamxam/** ; .claude/HANDOFF-b15a-coque.md
## Tests modifiés
- aucun
## Hors périmètre
- Accueil « À toi » et compteur du titre (b15b) ; journal filtrable (B14) ; clavier (B16) ; écran étroit (B19) ; grammaire visuelle (B20).
