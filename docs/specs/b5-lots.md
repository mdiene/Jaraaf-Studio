# SPEC b5-lots : vue lots (kanban)

- Classe du lot : courant ; Type : fonctionnel ; Exigences citées : ROAD-B5, ADR-001, ADR-002

## But
Voir chaque lot de l'état dans la colonne de son étape. Colonnes : Cadrage (étapes 0-1), Code (2), Porte (3), Relecture (4), Fusionné (5-6).
Étape d'un lot, comme la calcule la trousse : celle qui n'est ni `fait` ni `a_venir` ; sinon la première après la plus haute faite ; `merged` : Fusionné.

## Critères d'acceptation (binaires, `node --test tests/*.test.mjs` et rendu réel)
- [ ] Un lot de `fixtures/depot-lots.json` à chaque étape 0 à 6 tombe dans la bonne colonne.
- [ ] Carte : lot, classe, statut et état de l'étape en toutes lettres, agent (`n/d` si vide), preuve de la porte (étape 3, `n/d` sans preuve), cases faites sur total des sept étapes.
- [ ] Badge « relecture périmée » si `relecture_perimee` vaut `true` ; aucun badge si `false` ou absent.
- [ ] Tout texte lu par `textContent` ; la page n'écrit et ne demande rien de plus ; portée amont : pas de vue ; dépôt sans lot : « Aucun lot ».

## Chemins prévus
- web/lots.mjs, web/lots.css, web/app.mjs, web/style.css, fixtures/depot-lots.json, tests/lots.test.mjs, scripts/captures.ps1, docs/design/THEME.md, docs/specs/b5-lots.md, .xamxam/sujets/lots.md, .claude/HANDOFF-b5-lots.md

## Hors périmètre
- Tiroir du lot au clic (B6) ; multi-projets (B7) ; tout fichier réservé par b4b-arbitrages (vue.mjs, index.html, panneaux.mjs, web/actions/).
