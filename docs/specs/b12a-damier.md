# SPEC b12a-damier : plan du projet, moteur et damier

- Classe du lot : courant ; Type : fonctionnel ; Exigences citées : ROAD-B12, ADR-001, ADR-002
- Fiche : bekneeg I-20261207-1537-b12-plan-du-projet-damier-paquet (paquets et carte : lot b12b ; panneau et actions : B12-2)

## But
Voir l'avancement d'un projet par paquets : bandeau, filtres, « À traiter en premier », damier.

## Critères d'acceptation (binaires, `node --test tests/*.test.mjs` et rendu réel)
- [ ] `fixtures/depot-plan.json` (14 paquets) : regroupement, pourcentages (arrondis vers le bas, lots à venir comptés), paquets par état et urgences égaux aux valeurs écrites d'avance.
- [ ] Sans bloc `plan` : `branches[]` et `tickets[]` groupés par `package`, « Général » sans ce champ, mention « plan non relevé ».
- [ ] Tri : mis en avant, urgents, bloqués, en cours, priorité. Un travail fini n'est jamais urgent.
- [ ] Chaque case porte l'état de son lot (`data-etat`, nom et état en toutes lettres) et sa couleur ; contour rouge si urgent.
- [ ] Filtres : tout, urgences et C, bloqué, en cours, à venir, fait ; le choix tient d'une lecture à l'autre.
- [ ] Texte lu par `textContent` ; aucune requête ni écriture de plus ; portée amont : pas de vue ; pulsation coupée sans mouvement ; rendu sans erreur de console, y compris sous 900 px.

## Preuve du rendu (07/12)
Navigateur sur le worktree, `fixtures/depot-plan.json` : console vide ; filtre et focus gardés après une relecture. Captures 1440 et 800 px : `.scratch/reports/captures/*-depot-plan*.png` (voir INDEX.md).

## Chemins prévus
- web/plan.mjs, web/plan-vue.mjs, web/plan.css, web/app.mjs, web/style.css, fixtures/depot-plan.json, tests/plan.test.mjs, tests/plan-relecture.test.mjs, scripts/captures.ps1, docs/design/THEME.md, docs/specs/b12a-damier.md, .xamxam/sujets/plan.md, .claude/HANDOFF-b12a-damier.md

## Hors périmètre
- Modes paquets et carte (b12b) ; clic sur une case, panneau, actions (B12-2) ; sessions (B13) ; vue.mjs, index.html, web/actions/ (réservés).

## Contrat lu (bloc `plan`, trousse K30b pas encore livrée)
`plan.paquets[]` : id, titre, package, priorite, urgent, en_avant, lots[] { nom, etat: fait|en_cours|relecture_perimee|bloque|a_venir }.
