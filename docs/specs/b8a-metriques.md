# SPEC b8a-metriques : bandeau de métriques (module)

- Classe du lot : courant ; Type : fonctionnel ; Exigences citées : ROAD-B8, ADR-001, ADR-002
## But
Bandeau en lecture seule : tickets ouverts, tickets sans réponse, lots orphelins, constats majeurs ouverts, délai moyen de fusion (14 j), lus dans le bloc `metriques`.
## Critères d'acceptation (binaires, `node --test tests/*.test.mjs`)
- [ ] Avec bloc (`fixtures/depot-metriques.json`) : les valeurs de la fixture, 0 compris ; délai en heures, avec le nombre de fusions sur 14 j.
- [ ] Sans bloc, bloc `null`, valeur absente ou mal typée, délai `null` : « n/d » ; aucun état : bandeau caché.
- [ ] Portée amont : une ligne par projet (`projets[].metriques`), plus la ligne « amont » si le bloc racine existe.
- [ ] Tout texte par `textContent` ; aucune requête, écriture ni champ de saisie.
- [ ] Le validateur de fixtures lit `integer`, une liste de types et `oneOf` du schéma de la trousse, sans accepter davantage : valeur mal typée refusée.
## Tests modifiés
- tests/fixtures.test.mjs
## Chemins prévus
- tests/fixtures.test.mjs, web/metriques.mjs, web/metriques.css, fixtures/depot-metriques.json, tests/metriques.test.mjs, docs/specs/b8a-metriques.md, .xamxam/sujets/metriques.md, .claude/HANDOFF-b8a-metriques.md
## Hors périmètre
- Branchement (`vue.mjs`, `index.html`, tenus par b4b-arbitrages) : après sa fusion, lot suivant. « Envoyer au contexte » : lot C séparé.
