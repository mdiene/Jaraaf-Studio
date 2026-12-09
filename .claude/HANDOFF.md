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
- étape citer : exigences ADR-002 (35ea25d4b0) 2026-12-09T14:57:32Z
- étape porte : PASS (35ea25d4b0) 2026-12-09T14:57:37Z
- étape relecture : OK (35ea25d4b0) 2026-12-09T14:59:01Z
- étape porte : FAIL (484abb39c6) 2026-12-09T15:06:07Z
- étape porte : PASS (484abb39c6) 2026-12-09T15:06:44Z
- étape citer : exigences ADR-002 (87da8bf657) 2026-12-09T15:06:55Z
- étape porte : PASS (87da8bf657) 2026-12-09T15:07:11Z

## r3-servir-web : coupe-circuit Seetkat (2026-12-09)
- Tour 1 (35ea25d) : B ECARTS (test node cassé par la code page OEM) ; corrigé en 484abb3, porte PASS (PORTE-8ce1d36f8f), citer 87da8bf.
- Tour 2 (87da8bf) : relecteurs de session OK/OK ; `scratch.ps1 seetkat` signé : ECARTS (A ECARTS sans défaut de code, au seul titre de serveur/** chemin C ; B OK, 7/7).
- bloque_sur: T-20261209-1615-r3-coupe-circuit (Jaraaf, classe J, doute: oui). Ne pas relancer seetkat avant sa réponse.
- Reprise : 1. lire reponses\ de Jaraaf ; 2. option A (grille) ou B (tour 3) en session neuve ; 3. seetkat OK puis citer, queue.
- Décision Moussa (09/12) sur T-20261209-1615 : option A. Fait : règle ajoutée à scratch-kit/templates/REVIEW.template.md, rendue dans scratch-kit/_sorties/jaraaf-studio/REVIEW.md (diff : un paragraphe).
- Reste, dans l'ordre : 1. Moussa : `pwsh -File C:\IT-Mozaic\scratch-kit\outils\maj-depot.ps1 -HostRepo C:\IT-Mozaic\jaraaf-studio` (OUI sur REVIEW.md), commit sur main ; 2. session neuve : rebase lot/r3-servir-web sur main, porte -Name r3-servir-web, citer, `scratch.ps1 seetkat` ; 3. si OK : .scratch/revues/r3-servir-web.md puis queue.
- [auto] étape porte : FAIL (bf9fcf94f4) 2026-12-09T15:59:03Z
- [auto] étape porte : PASS (d3778fdff1) 2026-12-09T15:59:56Z
- [auto] étape relecture : ECARTS (d3778fdff1) 2026-12-09T16:01:30Z
- [auto] étape porte : PASS (d6b6311a60) 2026-12-09T16:02:36Z
- [auto] étape relecture : ECARTS (d6b6311a60) 2026-12-09T16:03:54Z
- [auto] étape porte : PASS (ce3bf439a9) 2026-12-09T16:05:57Z
