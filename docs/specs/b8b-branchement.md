# SPEC b8b-branchement : bandeau de métriques dans la page

- Classe du lot : courant ; Type : fonctionnel ; Exigences citées : ROAD-B8, ADR-001, ADR-002
## But
Afficher dans la page le bandeau livré par b8a (T-20261207-1921, option A).
## Critères d'acceptation (binaires, `node --test tests/*.test.mjs`)
- [ ] `rendre()` remplit `#metriques` avec les valeurs lues ; sans état, la section est cachée et vidée.
- [ ] `index.html` porte la section `#metriques`, cachée au départ, et charge `metriques.css`.
## Chemins prévus
- web/vue.mjs, web/index.html, tests/metriques-branchement.test.mjs, docs/specs/b8b-branchement.md, .xamxam/sujets/metriques.md, .claude/HANDOFF-b8b-branchement.md
