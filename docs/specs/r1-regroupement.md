# SPEC r1-regroupement : Sàmm entre dans jaraaf-studio

- Classe du lot : C ; niveau d'autonomie : 3 ; criticité du projet : 2
- Type : mecanique (déplacement de fichiers déjà passés par la porte dans samm ; aucune ligne de logique nouvelle)
- Exigences citées : benchmark §8 (docs/cadrage/BENCHMARK_STUDIO_20261209.md), ticket T-20261209-1029
- Validée par : Moussa, le 2026-12-09 (OUI, 10:44)

## But
Le serveur de Sàmm (lot/m1a-serveur-lecture) rejoint ce dépôt avec son historique ; serveur/** devient un chemin C.

## Entrées et sorties
- Entrée : C:\IT-Mozaic\samm, branche lot/m1a-serveur-lecture, lue seulement.
- Sortie : samm.ps1, samm.config.json, serveur/, serveur/tests/, docs/samm/ (ADR-S01, ADR-S02), .xamxam/lecons/serveur-lecture.md.

## Invariants concernés
- Dépôt samm inchangé ; aucun fichier de la trousse de samm gardé ; aucun envoi vers GitHub.

## Critères d'acceptation (binaires)
- [x] git merge-base --is-ancestor cf601e4 HEAD : code 0 ; git log 251c8ca^2 -- serveur/serveur.ps1 : liste les commits de samm (--follow ne traverse pas un import par préfixe)
- [x] node --test tests/*.test.mjs : 224 pass, 0 fail
- [x] pwsh -NoProfile -File serveur/tests/run.ps1, relecture.ps1, lint.ps1 : code 0
- [x] REVIEW.md liste serveur/** ; décisions de samm dans .xamxam/decisions.md
- [x] git diff --name-status -M 48af6be HEAD : aucun fichier .claude, .scratch (hors scratch.config.json), CLAUDE.md ni guide SCRATCH de samm ajouté

## Preuves
- Rapport de porte : .scratch/reports/gate-<head>.json (checks node, serveur_tests, serveur_relecture, serveur_lint, secret_scan ; Type : mecanique)
- Preuve Seetkat : .scratch/reports/seetkat-r1-regroupement.md (head et verdict signés par le script)
- Historique : git merge-base --is-ancestor cf601e4 HEAD, code 0

## Chemins prévus
- serveur/**, samm.ps1, samm.config.json, docs/samm/**, docs/specs/r1-regroupement.md, .xamxam/**, REVIEW.md, .scratch/scratch.config.json (trois vérifications pwsh, ticket T-20261209-1345)

## Tests modifiés
- aucun (trois fichiers de test nouveaux sous serveur/tests/, chemin du dépôt corrigé)

## Hors périmètre
- samm.config.json ne change pas ; étapes 5 et 6 du §8 (file À faire, jaraaf.config.json) pour Jaraaf.
