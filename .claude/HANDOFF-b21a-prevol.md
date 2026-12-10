# HANDOFF b21a-prevol (09/12) : mission M-20261209-studio-pre-vol-diagnostic, lot 1 sur 3
statut_fin: FAIT_AVEC_RÉSERVES ; branche ccr-895177e6-dfh118 (session cloud Linux, pas de worktree b21a-prevol ni de pwsh).
## Fait
- web/prevol.mjs (prevol, niveauNatt/Ram/Git, installerPrevol), web/seuils.mjs (seuils de Moussa, seule source), web/prevol.css.
- fixtures/depot-prevol-{vert,ambre,rouge}.json ; tests/prevol.test.mjs (table d'attendus écrite avant le code).
- Capture : docs/captures/b21a-prevol.png (trois fixtures, Edge sans tête, 0 erreur de console, refaite le 10/12).
- `node --test tests/*.test.mjs` : 290 tests, 290 OK (poste Windows, 10/12).
## Défauts appliqués / tickets J à déposer dans inbox\ (non joignable d'ici)
- ADR-002 (« aucun seuil recalculé ») contre web/seuils.mjs voulu par Moussa : défaut, amender ADR-002. Options : A amender ; B calcul dans la trousse au lot 2.
- Forme du bloc `prevol` {natt_s, ram_libre_go, git: propre|modifie|conflit} choisie ici : le lot 2 (trousse) la produit ou la renomme.
- La spécification qui fait foi : docs/specs/b21a-prevol.md. Champ absent + voyant rouge : global rouge, le message dit la raison du rouge et « non relevé ».
## Reste (poste de Moussa)
1. `scratch.ps1 validate` puis `scratch.ps1 gate -Name b21a-prevol` ; contrôle des fixtures contre le schéma non lancé ici.
2. Alerte de taille attendue : 11 fichiers hors tests (seuil 8), ~95 lignes de production.
3. /code-review medium, recopiée dans .scratch/revues/b21a-prevol.md, puis queue/merge.
4. Rebase sur b15a-coque : installerPrevol dans web/app.mjs, web/prevol.css dans web/index.html.
Skills chargés : scratch-methode. xamxam chercher/noter non lancés (pas de pwsh) : notes écrites à la main (sujets/prevol.md, decisions.md, lecons/prevol.md).
- [auto] étape porte : FAIL (48a890c9d0) 2026-12-10T08:46:16Z
- [auto] étape porte : PASS (cb25ffbbd0) 2026-12-10T08:52:11Z
