# ADR-002 : contrat de lecture seule

- Date : 2026-12-07
- Statut : proposé (contrat fixé par le brief de Moussa, section 1)

## Décision
- Entrée unique : `etat-circuit.json`, version `etat-circuit/1`, portée `depot` ou `amont`. Schéma de référence : `C:\IT-Mozaic\scratch-kit\templates\radar\etat-circuit.schema.json` (lu, jamais recopié).
- Modes : `?src=fixture` (dossier `fixtures/`) et `?src=samm` (`GET /etat`, même origine). Relecture toutes les 5 s, ou SSE quand Sàmm l'offrira.
- Studio n'écrit aucun fichier, n'exécute rien et ne recalcule aucune règle (classes, chemins C, seuils, étapes).
- Une action est soit une ligne de commande à copier, soit un `POST /action` de Sàmm (liste fermée, SPEC_SAMM section 4). Rien d'autre.
- Toute chaîne lue est du texte, jamais du balisage.

## Conséquences
- Sans état : « Aucun état : lance jaraaf.ps1 passe ». Lecture en échec : dernier état gardé, âge visible.
- Un champ absent (ex. `metriques`) s'affiche « n/d » ; les évolutions du schéma sont en ajout seul.
- `web/actions/**` est le seul chemin C.
