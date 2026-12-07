# HANDOFF b10a-zoom (07/12/2026) : arrêt coupe-circuit

- Fait : zoom aller-retour (web/zoom.mjs), vu au rendu ; porte PASS et conformité 5/5 sur 1839da2.
- Impasse : HEAD f878254 en échec (5 tests) ; l'écoute du redimensionnement ne passe pas avec le faux DOM du test commité, protégé.
- Ticket : T-20261207-1650-b10a-relecture-coupe-circuit (défaut A), inbox Jaraaf.
- Écart à refuser avec preuve : « menu actif pendant le zoom » (web/panneaux.mjs, agir() appelle choisir(null) avant de zoomer).
- Ensuite : revue dans .scratch/revues/b10a-zoom.md, queue, demande de fusion à Jaraaf, puis lot b10b-cartes.
- B10b : la trousse écrit branches[].agent (id de agents.json) ; fonction, skills, périmètre et « absent » ne sont pas dans etat-circuit.json : afficher n/d et ouvrir un ticket S.
- Skills chargés : scratch-methode, code-review.
- Reprise : 1) lire la spécification et la réponse au ticket ; 2) `node --test tests/*.test.mjs` ; 3) `scratch.ps1 gate -Name b10a-zoom`.
