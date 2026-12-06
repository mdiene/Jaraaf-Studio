# ADR-002 : serveurs remote-control en `--spawn same-dir`

- Date : 2026-12-06, revue prévue le 2027-01-06 (après M3)
- Niveau d'autonomie : 4 (décision 3 de la spécification : « oui », par défaut accepté)
- Statut : proposé (soumis à Moussa avec le brief ; accepté par défaut sauf contraire)

## Question
Comment les serveurs `claude remote-control` créent-ils leurs sessions : dans le dossier du dépôt (`same-dir`) ou dans des worktrees Claude (`worktree`) ?

## Options
1. `--spawn same-dir` : la session s'ouvre dans le dossier du dépôt, puis ouvre son lot par `scratch.ps1 lot-new` et travaille dans le worktree Tabax.
2. `--spawn worktree` : Claude crée ses propres worktrees.

## Critères éliminatoires binaires (fixés avant l'essai)
- Tabax reste seul maître des worktrees (la porte, la file et Jaraaf ne connaissent que les siens) : 1 oui, 2 non
- Aucun worktree à nettoyer en dehors de `.scratch\worktrees` : 1 oui, 2 non
- Cohérent avec les fenêtres Jaraaf (`C:\IT-Mozaic\jaraaf`, qui n'est pas un dépôt à brancher) : 1 oui, 2 non

## Essai
Non réalisé en M0 (aucun lancement de `claude`). Éliminatoire 2 tiré de la spécification (section 3) : les worktrees Claude seraient invisibles pour la porte.

| Option | Tabax maître | Pas de worktree parasite | Jaraaf | Verdict |
| --- | --- | --- | --- | --- |
| same-dir | oui | oui | oui | retenue |
| worktree | non | non | non | éliminée |

## Comparaison pondérée des options survivantes
Une seule survit.

## Grille non fonctionnelle statique
| Axe | Constat |
| --- | --- |
| Maintenabilité | une valeur dans `samm.config.json` par serveur |
| Migration PostgreSQL | sans objet |
| Sauvegarde et restauration | une session reste reprenable après arrêt du serveur |

## Décision et preuves
`--spawn same-dir` pour tous les serveurs, `--capacity` réglable dans la config. Risque assumé : plusieurs sessions dans le même dossier avant `lot-new`. Atténuation : un lot = un worktree (règle de Tabax), le garde « un seul serveur par dossier » de `demarrer` (spec section 4). Preuve à venir : test de refus du second démarrage dans le même dossier (M4).

## Options écartées et pourquoi
`worktree` : double gestion des worktrees, hors de la vue de la porte.

## Leçon tirée (réflecteur)
Aucune à ce stade.
