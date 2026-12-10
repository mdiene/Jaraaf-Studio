# HANDOFF b21b-coupures (10/12) : mission M-20261209-studio-pre-vol-diagnostic, lot 2 sur 3
statut_fin: FAIT_AVEC_RÉSERVES ; branche ccr-895177e6-dfh118 (session cloud Linux, sans worktree ni pwsh) ; base origin/main 9857bfa.
## Fait
- web/coupure.mjs (coupure, installerCoupure), web/fournisseurs.mjs (fournisseurs, installerFournisseurs), SEUILS_COUPURE dans web/seuils.mjs, `cause` dans lire() (web/etat.mjs), arrondi vers le haut du relevé Natt rouge (web/prevol.mjs).
- fixtures/coupure-frais.json, coupure-perime.json (seul `genere` diffère), depot-fournisseurs.json (six statuts).
- tests/coupure.test.mjs, tests/fournisseurs.test.mjs (tables écrites d'avance, rouges avant le code). Aucun test existant modifié.
- `node --test tests/*.test.mjs` : 279 tests, 274 OK, 5 échecs d'environnement déjà présents avant le lot (schéma lu sous C:/, pwsh absent).
- `git diff main --stat -- web/actions serveur` : vide.
- Capture docs/captures/b21b-coupures.png (trois causes, sans coupure masquée, fournisseurs complets et n/d), 0 erreur de console.
- Relecture /code-review medium : .scratch/revues/b21b-coupures.md (2 nits corrigés, 1 refusé ; critère 9 en écart).
- web/diagnostic.css non créé (pas de style nécessaire).
## Reste (poste de Moussa)
1. Critère 9 : lancer le `git grep` des clés de la spécification (refusé ici par le crochet règle env) ; s'il est vide, passer le critère 9 à OK.
2. `scratch.ps1 validate` puis `scratch.ps1 gate -Name b21b-coupures` ; alerte de nombre de fichiers attendue (8 hors tests, ~110 lignes de production).
3. Si la porte refuse depot-fournisseurs.json contre le schéma : défaut S (spécification), en attente du ticket J trousse.
4. queue puis merge ; push par Moussa.
## Tickets J à déposer (inbox\, non joignable d'ici)
- Trousse : ajouter à etat-circuit.schema.json le champ facultatif `fournisseurs` {nom, statut ok|quota|limite|auth|coupe|inconnu, diagnostic?, retry_apres? ISO 8601} en ajout seul ; rappeler le bloc `prevol` (forme-prevol, A).
## bloque_sur
- b15a-coque : branchement de installerPrevol, installerCoupure, installerFournisseurs dans web/app.mjs et web/index.html ; écarter sans_battement en ?src=fixture.
Skills chargés : scratch-methode. xamxam noter fait à la main (sujets/prevol.md, decisions.md, lecons/prevol.md : L-prevol-003, L-prevol-004).
