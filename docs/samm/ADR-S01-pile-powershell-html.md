# ADR-S01 : pile PowerShell 7 + un fichier HTML

- Date : 2026-12-06, revue prévue le 2027-01-06 (après M2)
- Niveau d'autonomie : 4 (décision de Moussa : « pas de sixième projet lourd »)
- Statut : proposé (soumis à Moussa avec le brief ; accepté par défaut sauf contraire)

## Question
Quelle pile pour le serveur et la page de Sàmm ?

## Options
1. PowerShell 7 (`HttpListener`) + un seul fichier HTML, sans npm ni compilation.
2. Node (serveur) + bundle front.
3. Python (serveur) + HTML.

## Critères éliminatoires binaires (fixés avant l'essai)
- Décision du propriétaire respectée (pas de npm, pas de compilation, pas de projet lourd) : 1 oui, 2 non, 3 non
- Aucune nouvelle dépendance sur le poste : 1 oui, 2 non, 3 non vérifié
- Appel de `scratch.ps1`, `jaraaf.ps1`, `tabax.ps1`, `claude` par tableau d'arguments, sans interpréteur supplémentaire : 1 oui

## Essai
Non réalisé en M0 (pas de code). Options 2 et 3 éliminées sur la décision du propriétaire, sans essai. À vérifier en M1a : écoute de `HttpListener` sur l'adresse Tailscale (angle mort 1 du brief).

| Option | Décision de Moussa | Dépendance | Verdict |
| --- | --- | --- | --- |
| PowerShell + HTML | oui | aucune | retenue |
| Node + bundle | non | npm | éliminée |
| Python | non | interpréteur | éliminée |

## Comparaison pondérée des options survivantes
Une seule survit.

## Grille non fonctionnelle statique
| Axe | Constat |
| --- | --- |
| Maintenabilité | même langage que Tabax et Jaraaf ; HTML unique repris de la maquette |
| Migration PostgreSQL | sans objet (aucune base) |
| Sauvegarde et restauration | dépôt Git ; config et jeton hors dépôt, régénérables |

## Décision et preuves
PowerShell 7 + `HttpListener` + un fichier HTML. Plafond connu : pas de forte concurrence, usage d'une personne, `/etat` relu toutes les 5 s. Preuve à venir : tests de M1a.
Conséquences : `.ps1` en UTF-8 avec BOM ; HTML sans dépendance externe (repli système si Archivo manque) ; tout module PowerShell tiers = ticket J.

## Options écartées et pourquoi
Node et Python : outillage et dépendance que Moussa refuse pour ce projet.

## Leçon tirée (réflecteur)
Aucune à ce stade.
