# Lot s0-cadrage : étape 0 de jaraaf-studio

Classe du lot : courant
Type : mecanique (copies : brief et fixtures ; aucun code de production)
Exigence : ROAD-S0
But : poser le cadrage, les deux ADR et les fixtures avant tout code.
Chemins : docs/**, fixtures/**, tests/**, .gitignore, REVIEW.md, .xamxam/**, .scratch/quarantine/config-verifications.md (proposition seule, arbitrée par le ticket T-20261207-1320)

## Critères d'acceptation
- [ ] docs/cadrage/BRIEF.md reprend les sections 1 et 2 du brief du 07/12 mot pour mot.
- [ ] docs/adr/ADR-001-pile-html-js-natif.md et ADR-002-contrat-lecture-seule.md présents.
- [ ] fixtures/ : deux états dépôt, un amont, un périmé, un avec ticket C, anonymisés.
- [ ] `node --test tests/fixtures.test.mjs` vert (schéma de la trousse, aucune donnée réelle).
- [ ] .gitignore : node_modules, /journal/, *.log, .scratch/worktrees/ et entrées de la trousse.
- [ ] REVIEW.md : chemin C = web/actions/**, aucun autre.
