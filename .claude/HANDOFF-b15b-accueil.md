# HANDOFF b15b-accueil (09/12)
Ouvert depuis main bf9fcf9 sur consigne de Moussa, b15a-coque n'étant pas fusionné (coupe-circuit T-20261209-1610, réponse A).
Fiche : C:\IT-Mozaic\jaraaf\jaraaf-studio\bekneeg\idees\I-20261209-1021-b15-coque-d-application-et-accue.md (lot 15b). Benchmark D2, W1 : docs/cadrage/BENCHMARK_STUDIO_20261209.md.

## Périmètre retenu (lot courant, rien sous web/actions/**)
- web/accueil.mjs : module pur `aToi(etat)` -> lignes triées (C d'abord, puis ancienneté `depuis`) : tickets C pour moussa, sessions `attente_decision` (web/sessions.mjs), alertes `niveau: rouge` ; groupes À trancher / En cours / Prêt à fusionner / Fini calculés depuis les lots (web/lots.mjs) ; « Rien ne t'attend » ; `titre(n)` -> « (n) Jaraaf Studio » ou « Jaraaf Studio ».
- GO de push et commandes refusées : aucun bloc dans le schéma d'état ; afficher « non relevé », ne rien inventer.
- Actions par ligne : seulement l'existant (Arbitrer vers le panier B4 web/arbitrages.mjs, Copier, Localiser via web/actions/actions.mjs).
- Rendu : section en tête de page sur main ; au rebase sur b15a, elle entre dans #vue-accueil.
- Tests : tests/accueil.test.mjs avec une table d'attendus écrite d'avance sur fixtures/depot-accueil.json ; titre avec et sans éléments.

## Reprise
1. `pwsh -File C:\IT-Mozaic\scratch-kit\scratch.ps1 validate` puis `spec -Name b15b-accueil` (10 lignes, critères avec commande exacte).
2. Écrire la table d'attendus et le test avant le code.
3. Coder, `node --test tests/*.test.mjs`, porte, review, queue.
- [auto] étape porte : FAIL (7a6c843d1e) 2026-12-09T17:26:16Z
- [auto] étape porte : PASS (861d9fa878) 2026-12-09T17:27:05Z
- [auto] étape porte : PASS (fa31549e01) 2026-12-09T17:27:49Z
- [auto] étape relecture : OK (3e206bca4e) 2026-12-09T17:30:25Z
