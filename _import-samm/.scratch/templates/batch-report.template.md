# Compte rendu de lot scratch

| Champ | Valeur |
| --- | --- |
| Lot | `<identifiant>` |
| Agent | `<agent>` |
| Session | `<identifiant de session>` |
| Objectif | une phrase |
| Exigences citées | D-xx, RPR-xx (obligatoire au niveau 3) |
| Point de reprise | commit ou étiquette avant le lot |
| Chemins touchés | liste |
| Tentatives | nombre, et vérification ou fichier en échec répété |
| Tokens, durée | mesurés (`claude-mem:agent-cost-report`), pas estimés |
| Coupe-circuit | déclenché : oui ou non, motif |

## Vérifications

| Vérification | Résultat | Preuve (chemin du rapport, hash) |
| --- | --- | --- |
| tests | PASS ou FAIL | |
| typage et build | PASS ou FAIL | |
| vérification métier | PASS ou FAIL | |

## Événements pour le réflecteur

- Passage de FAIL à PASS : vérification, commit.
- Correction de Moussa : citation exacte.
- Session interrompue ou relancée : motif.

## Propositions (jamais appliquées directement)

- Leçons candidates : identifiants, déposées dans la file.
- Tests proposés : chemins dans `.scratch/quarantine/`.
- Questions pour Moussa : 5 au plus.
