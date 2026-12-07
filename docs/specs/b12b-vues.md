# SPEC b12b-vues : plan du projet, modes paquets et carte

- Classe du lot : courant ; Type : fonctionnel ; Exigences citées : ROAD-B12, ADR-001, ADR-002
- Fiche : bekneeg I-20261207-1537-b12-plan-du-projet-damier-paquet ; suite de b12a-damier (panneau et actions : B12-2)

## But
Voir le même plan en trois modes : damier, paquets, carte, avec une transition entre eux.

## Critères d'acceptation (binaires, `node --test tests/*.test.mjs` et rendu réel)
- [ ] Trois boutons de mode (damier par défaut) ; le choix et le filtre tiennent d'un mode et d'une lecture à l'autre.
- [ ] Paquets : colonnes Bloqué, En cours, À venir, Fait ; une carte par paquet avec la barre de ses lots fusionnés, et le compte écrit.
- [ ] Carte : une zone par `package` (« Général » sans ce champ), paquets en tuiles avec leurs lots en mini-cases colorées ; une zone avec un blocage est teintée de rouge et le dit, même quand le filtre cache le paquet bloqué.
- [ ] Transition au changement de mode seulement ; coupée sans mouvement.
- [ ] Texte lu par `textContent` ; aucune requête ni écriture de plus ; rendu sans erreur de console, y compris sous 900 px.

## Preuve du rendu (07/12)
Navigateur sur le worktree, fixtures/depot-plan.json : changement de mode avec focus gardé après une relecture, 7 zones, pas de défilement horizontal, aucune erreur de console au chargement. Captures 1440 et 800 px : .scratch/reports/captures/*-depot-plan-{paquets,carte}*.png.

## Chemins prévus
- web/plan-vue.mjs, web/plan-modes.mjs, web/plan.css, scripts/captures.ps1, tests/plan-modes.test.mjs, tests/plan-modes-relecture.test.mjs, docs/design/THEME.md, docs/specs/b12b-vues.md, .xamxam/sujets/plan.md, .claude/HANDOFF-b12b-vues.md

## Hors périmètre
- Clic sur une carte ou une tuile, panneau, actions (B12-2) ; sessions (B13) ; web/plan.mjs, web/actions/.
