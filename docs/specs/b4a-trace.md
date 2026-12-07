# SPEC b4a-trace : trace horodatée (B4, première moitié)

- Classe du lot : courant ; Type : fonctionnel ; Exigences citées : ROAD-B4, ADR-001, ADR-002

## But
Sous le circuit, la liste horodatée de ce qui a changé entre deux lectures, avec étiquettes PASS, FAIL, PWSH, C, INFO.

## Critères d'acceptation (binaires, `node --test tests/*.test.mjs` et rendu réel)
- [ ] Deux états : ticket apparu ou clos, lot apparu, statut ou étape changé, flux ou alerte apparus, projet devenu périmé donnent chacun une ligne avec son étiquette ; deux états égaux : rien.
- [ ] Première lecture : les alertes et périmés présents seulement. Lecture en échec : une ligne FAIL, pas répétée.
- [ ] La plus récente en tête, heure de `genere` (heure locale pour un échec), 100 lignes au plus.
- [ ] Texte lu par `textContent` seul, borné ; aucune requête ni écriture ; apparition animée coupée en mouvement réduit.

## Chemins prévus
- web/trace.mjs, web/trace.css, web/vue.mjs, web/index.html, tests/trace.test.mjs, tests/trace-relecture.test.mjs, docs/specs/b4a-trace.md, .xamxam/sujets/trace.md, .claude/HANDOFF-b4a-trace.md
