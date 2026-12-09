# HANDOFF r2-vue-par-projet (09/12)
Skills chargés : scratch-methode, seetkat. Aucun absent. Worktree : .scratch\worktrees\r2-vue-par-projet, branche lot/r2-vue-par-projet.

## Fait
- Serveur : GET /etat?projet=<nom> (Get-FichierEtat, serveur/serveur.ps1) ; forme ^[a-z0-9][a-z0-9-]{0,63}\z puis égalité exacte avec projets[].nom de l'amont ; 404 sinon ; sans paramètre : l'amont.
- Page : urlSource lit ?projet= (web/etat.mjs, NOM_PROJET) ; lien « Vue du projet » sur chaque carte amont (web/projets.mjs) ; onglets B7 inchangés.
- ADR-003 (ajout à ADR-002) ; spécification docs/specs/r2-vue-par-projet.md (8 critères, preuves navigateur).
- Tests : serveur/tests/projet.ps1, entré dans la porte par tests/serveur-projet.test.mjs ; tests/etat-projet.test.mjs. Aucun test existant modifié.
- Porte PASS (PORTE-8e5e98add5, citée en 1f363e4) ; Seetkat OK 8/8 au tour 2 sur 1f363e4 (.scratch/reports/seetkat-r2-vue-par-projet.md) ; lot en file.
- Seetkat tour 1 : ADR « à la casse près » corrigé ; critère 7 reformulé (relevé, pas de capture). Refusé : « ConvertFrom-Json lève sur clés en double de casse », non reproduit (-AsHashtable distingue la casse).

## Hors lot, à noter
- scratch.ps1 validate sur le worktree : FAIL inv.deny (interdictions jaraaf.ps1 pousser de la trousse 0.27 absentes du .claude/settings.json commité ; main a ces fichiers modifiés non commités). Pour Jaraaf.
- Mineurs Seetkat laissés : statut d'ADR-003 « proposé » (acceptation : Jaraaf ou Moussa) ; .xamxam/** hors « Chemins prévus ».

## Reprise
1. Lire resultats\ ou reponses\ de Jaraaf pour la demande de fusion D-20261209-r2-fusion.
2. Après fusion : marquer la fiche I-20261209-1029-ticket-1845-oui-mais-sous-cette faite (demande D-20261209-r2-prendre).
3. Prochain lot de la file : r3 servir web/ (rang 3). Prêt à pousser après fusion : `pwsh -File C:\IT-Mozaic\scratch-kit\scratch.ps1 pousser -HostRepo C:\IT-Mozaic\jaraaf-studio -Branche main` (Moussa).
