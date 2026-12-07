# HANDOFF b10a-zoom (07/12/2026)

- Fait : zoom aller-retour (web/zoom.mjs), recalage au redimensionnement, fondu seul sous 780 px. Porte et relecture : voir .scratch/reports.
- Coupe-circuit levé (T-20261207-1650, « Oui, corrige »). Relecture de cf0c53f : conformité 5/5, un constat refusé avec preuve (.scratch/revues/b10a-zoom.md).
- Ensuite : accord de Moussa sur ce refus, queue, demande de fusion à Jaraaf, puis lot b10b-cartes.
- B10b : la trousse écrit branches[].agent (id de agents.json) ; fonction, skills, périmètre et « absent » ne sont pas dans etat-circuit.json : afficher n/d et ouvrir un ticket S.
- Skills chargés : scratch-methode, code-review.
- Reprise : 1) lire la spécification ; 2) `node --test tests/*.test.mjs` ; 3) `scratch.ps1 gate -Name b10a-zoom`.
