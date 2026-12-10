# HANDOFF b15a-coque (09/12)
Skills : scratch-methode, frontend-design, ecc:accessibility. Worktree .scratch\worktrees\b15a-coque, branche lot/b15a-coque (depuis bf9fcf9).
## Fait
- Coque : web/coque.mjs (vueDe, montrer, nonReleves, choixProjets, installerCoque), web/coque.css, index.html (barre, rail, six vues #vue-*), app.mjs (9 lignes), vue.mjs (métriques seulement si relevées).
- Graphe déplacé dans Circuit (hauteur de la fenêtre), âge dans la barre, échec et périmé au-dessus des vues, Nouveau projet en bas du rail, vue Équipe = cartes B10.
- Tests : tests/coque.test.mjs (6). Captures 1440x900 : avant 20261209-1545-coque-*, après 20261209-1557-coque-* (.scratch/reports/captures du dépôt d'origine). Relevé Edge : CLS 0, 0 erreur, une vue seule (spécification, section Preuves).
- Porte PASS ce3bf43 (PORTE-a195742ac0).
## Impasse
- Relecture ECARTS deux fois (d3778fd conformité, d6b6311 qualité) : coupe-circuit, ticket T-20261209-1610-b15a-coupe-circuit (défaut A). Réponses aux constats dans le ticket.
- Navigateur chrome-devtools partagé : clics étrangers vus (adresse #/equipe, graphe zoomé) ; mesurer avec Edge sans tête (leçon apercu).
- web/app.mjs aussi déclaré par b20-grammaire-1 (une ligne) : le second à fusionner rebase.
## Reprise
1. Lire reponses\T-20261209-1610-b15a-coupe-circuit.md.
2. Session neuve dans le worktree : scratch.ps1 review -Name b15a-coque ; si OK, queue, merge, preuve.
3. Puis b15b-accueil (accueil À toi, titre « (n) Jaraaf Studio »), depuis main après fusion.
- [auto] étape porte : PASS (b3e7608eeb) 2026-12-10T11:23:33Z
- [auto] étape porte : PASS (91ca333a67) 2026-12-10T11:29:49Z
