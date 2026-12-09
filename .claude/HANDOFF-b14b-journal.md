# HANDOFF b14b-journal (09/12)
Statut : en_cours. Partie sans serveur codée, tests verts (270/270). Rien n'est envoyé au dépôt distant.

## Décisions
- Source serveur (serveur/**, chemin C) mise de côté : ticket T-20261209-1745-b14b-source-journal (défaut A : GET /journal). bloque_sur dans l'état.
- Composant web/journal.mjs : filtrer/valeurs/depuisTrace/installerJournal ; vue du lot le monte préfiltré sur le lot, lit `etat.journal` (absent : « journal non relevé »).
- Fixture des événements dans tests/journal-evenements.json : tout fichier de fixtures/ doit suivre le schéma etat-circuit.
- events.jsonl : lecture interdite à la session (refus du classifieur), format des lignes à confirmer par la réponse C.

## Fichiers touchés
web/journal.mjs, web/vue-lot.mjs, web/vue-lot.css, tests/journal.test.mjs, tests/journal-evenements.json, docs/specs/b14b-journal.md

## Reprise (3 actions)
1. Commit, puis `scratch.ps1 gate -Name b14b-journal` et review.
2. Contrôle navigateur fait (docs/specs/b14b-journal-preuve.md), porte PASS PORTE-cb74d1a28a.
3. Lire reponses\ pour le ticket C ; selon l'option, brancher web/ sur la route, rien sous serveur/** avant.

## Prochaine action
Porte et relecture de la partie sans serveur (moins de 150 lignes de production : relecture moyenne).
- [auto] étape porte : PASS (963c55dac6) 2026-12-09T19:50:29Z
- [auto] étape relecture : OK (e533748936) 2026-12-09T19:53:32Z
- [auto] étape porte : PASS (f5f47a8e51) 2026-12-09T19:54:17Z
- [auto] étape relecture : ECARTS (b36538c853) 2026-12-09T19:55:57Z
- [auto] étape porte : PASS (cbe89d80e8) 2026-12-09T19:56:49Z
