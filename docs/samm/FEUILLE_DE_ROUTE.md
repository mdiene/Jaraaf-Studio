# Feuille de route Sàmm, M0 à M6 (06/12/2026)

Sources : `SPEC_SAMM.md` sections 4, 5, 9 et 10 ; `BRIEF_SAMM.md` ; ADR-001, ADR-002. Chaque lot : une spécification courte (`docs/specs/<lot>.md`), ouverte par `scratch.ps1 lot-new`, session fraîche, porte `scratch.ps1 gate`, seuils 150 lignes / 8 fichiers. Le statut d'un lot se lit dans le rapport de porte, pas ici.

| Lot | Contenu | Classe | Dépend de | Preuves attendues |
|---|---|---|---|---|
| M0 | brief, constitution, ADR-001, ADR-002, feuille de route | doc | | ce dossier, relu par Moussa |
| M1a | serveur de lecture : `samm.ps1`, `serveur/` ; GET `/` et `/etat`, 405 sur toute autre méthode, 403 hors 127.0.0.1 et 100.64.0.0/10 (adresse injectée), journal JSONL, bandeau « aucun état » si `etat-circuit.json` absent ; vérifier l'écoute sur l'adresse Tailscale | C (écoute réseau) | M0 | tests 200, 405, 403, état absent ; Seetkat |
| M1b | page : reprise de `circuit-reference.html`, données lues dans `/etat` toutes les 5 s (fixture), **motion 9.1** (courbe `cubic-bezier(0.22,1,0.36,1)`, ripple 400 ms), **9.2** (traînée de 3 points, cadences par type), **9.4** (tiroirs `0fr→1fr` 240 ms, cascade 30 ms), **9.6** (`prefers-reduced-motion` : boucle arrêtée, badges à t = 0,5, tout cliquable) | courant | M1a | test de page sur fixture ; capture ; reduced-motion testé ; aucune donnée en dur |
| M2 | `/serveurs` : processus `claude` lancés par Sàmm, lien de session lu dans `serveurs\<nom>.log`, âge, nombre de sessions ; page : **9.3** (tracés de 18 px, survol, clic nœud, clic flux, clic étape, panneau de droite) et cartes de serveurs ; à découper si > 150 lignes (`split-hint`) | courant | M1 | test sur logs de serveur factices ; journal réel relevé d'abord, repli « sans lien » si le format diffère |
| M3 | gardien : `gardien/`, tâche planifiée (ouverture de session Windows + 5 min), relance d'un serveur attendu et arrêté, trois relances en une heure = alerte | C (processus) | M2 | tests : relance, plafond de trois, serveur non attendu ignoré ; Seetkat |
| M4 | POST `/action` : `demarrer`, `arreter`, `relancer`, `passe`, `ranger` ; jeton, confirmation, journal | C | M3 | tests de refus : commande inconnue, argument hors config, sans jeton, hors Tailscale, second démarrage dans le même dossier ; Seetkat |
| M5 | `repondre` : choix fermés, panier groupé par projet, OUI tapé pour un ticket C, source Sàmm ; page : **9.5** (flash 300 ms, impulsion du panier) | C | M4, K28a, K28c | tests : option hors ticket refusée, C sans OUI refusé, ticket déjà répondu refusé ; Seetkat |
| M5b | `gate` à distance : activité de session (15 min), verrou par lot, `jaraaf.ps1 pwsh` | C | M5, K28c | tests : session active refusée, deux portes simultanées refusées ; Seetkat |
| M6 | mesure après deux semaines : ouvertures depuis le téléphone, relances du gardien, délai de réponse aux tickets C, ouvertures de l'app de bureau évitées ; recette sur soma-rh-main et auto-biz | doc | M5b | rapport de mesure |

## Ordre et jalons
- Tout de suite (lecture seule) : M1a, M1b, M2. M3 et M4 après relecture Seetkat. M5 et M5b quand Natt (K28a) et K28c sont livrés dans la trousse.
- MVP = M1a à M4.
- Un seul lot actif à la fois (une session, un worktree). Chemins C du projet : `serveur/**`, `gardien/**`, `actions/**`.

## Écarts avec la spécification
- M1 devient M1a et M1b (taille de la page, angle mort 2 du brief). Aucun autre changement de contenu ; la répartition des règles de motion respecte la section 9 (M1, M2, M5).

## Dépendances externes (trousse, hors Sàmm)
- K28a : Natt, `etat-circuit.json` et son schéma. K28c : `-Source samm` et droits du noyau. Lanceur `tabax.ps1 samm` : lot de la trousse, plus tard.
