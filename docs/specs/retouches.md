# SPEC retouches : copie et ligne préparée

- Classe du lot : courant ; Type : fonctionnel ; Exigences citées : ROAD-B3, ROAD-B4, ROAD-B11, ADR-002
## But
Copier sans presse-papiers affiche le refus ; la ligne préparée du menu disparaît quand elle est périmée ; BRIEF B11 étape 3 dit « Moussa seul ».
## Critères d'acceptation (binaires, `node --test tests/*.test.mjs`)
- [ ] `tests/retouches.test.mjs` : Copier du menu et du panier sans presse-papiers affiche « Copie refusée ».
- [ ] `tests/retouches.test.mjs` : ligne effacée après changement de saisie, de nœud ou de ticket ; gardée à la relecture sans changement.
- [ ] `docs/cadrage/BRIEF.md` : seule l'étape 3 de B11 change (T-20261207-1930).
## Chemins prévus
- web/panneaux.mjs
- web/arbitrages.mjs
- docs/cadrage/BRIEF.md
- tests/retouches.test.mjs
- docs/specs/retouches.md
- .xamxam/**
- .claude/HANDOFF-retouches.md
