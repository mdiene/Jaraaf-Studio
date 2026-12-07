# SPEC b7-projets : multi-projets (onglets et « Tous les projets »)

- Classe du lot : courant ; Type : fonctionnel ; Exigences citées : ROAD-B7, ADR-001, ADR-002

## But
En portée amont, passer d'un projet à l'autre et voir tous les projets d'un coup. La liste vient de `projets` : `fixtures/amont.json` en porte sept (la fiche en citait six), tous affichés, aucun nom en dur.

## Critères d'acceptation (binaires, `node --test tests/*.test.mjs` et captures)
- [ ] Fixture amont : un onglet par projet plus « Tous les projets » (choisi au départ), une carte par projet ; un onglet de projet montre sa seule carte ; le choix et le focus survivent à la relecture ; un projet disparu ramène à « Tous les projets ».
- [ ] Pastilles en toutes lettres sur l'onglet et la carte : « C en attente » (`decisions_c` > 0), « lot en cours » (`branches_ouvertes` > 0), « périmé » (`perime` vrai).
- [ ] Carte : tickets C, J, S, lots en cours (nombre : l'amont ne donne pas leur nom), à faire, lots fusionnés, âge du registre (`n/d` si absent) ; les anciennes cartes de l'amont ne sont plus affichées.
- [ ] Tout texte lu par `textContent` ; portée dépôt ou sans état : pas d'onglets ; aucune requête ni écriture de plus ; aucune animation ajoutée ; lisible sous 900 px.

## Chemins prévus
- web/projets.mjs, web/projets.css, web/app.mjs, web/style.css, tests/projets.test.mjs, docs/design/THEME.md, docs/specs/b7-projets.md, .xamxam/sujets/projets.md, .claude/HANDOFF-b7-projets.md

## Hors périmètre
- Détail d'un projet en portée dépôt (une seule source lue) ; `vue.mjs`, `index.html`, `panneaux.mjs`, `web/actions/` (b4b-arbitrages).
