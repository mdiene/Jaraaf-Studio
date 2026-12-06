# Sàmm : veiller et piloter Jaraaf et les sessions Claude depuis le téléphone ou un autre ordinateur (spécification du 06/12/2026)

Demande de Moussa (06/12, 19:26) : piloter Claude en remote-control sans ouvrir l'application de bureau, qui est lourde, et disposer d'une application distante pour travailler depuis n'importe quel appareil ; lancer son dossier par Jaraaf et Tabax pour terminer le développement.

Nom retenu le 06/12 : **Sàmm** (le berger qui veille sur le troupeau, en wolof), avec **Natt** comme sonde. Sàmm est le poste de vigie et de commande entre Moussa et l'appareil de production. Il complète l'équipe : Tabax construit, Jaraaf supervise, Natt relève, Sàmm veille et donne la main à distance.

## 1. Ce qui existe déjà, et ce qui manque

| Besoin | Déjà là | Manque |
|---|---|---|
| Atteindre le poste depuis le téléphone | Tailscale (poste et téléphone), SSH par clé (Termius), Bureau à distance, ports ouverts au seul réseau Tailscale | une page lisible au lieu d'un terminal |
| Parler à une session Claude Code sans le bureau | `claude remote-control` (Claude Code 2.1.337 installé) : la session tourne sur le poste, l'app Claude (rubrique Code) ou claude.ai/code n'est qu'une fenêtre dessus | démarrer, surveiller et relancer ces serveurs sans être au poste |
| Plusieurs sessions par projet | mode serveur : `--spawn same-dir\|worktree`, `--capacity <N>` (32 par défaut), `--name`, `--permission-mode` ; nouvelles sessions créées depuis le téléphone | une liste fermée de serveurs, un par projet et un pour les fenêtres Jaraaf |
| Être prévenu | notifications push de Claude Code (« Push when actions required ») pour les autorisations et les questions | rien : à activer par `/config` |
| Voir l'état des projets | Natt (trousse, K28a-b) écrit `etat-circuit.json` | l'afficher en direct, depuis n'importe quel appareil |
| Répondre aux tickets | `jaraaf.ps1 repondre` multi-tickets, dans la fenêtre Jaraaf | préparer la ligne de réponse sans rien taper à la main |

Limites de remote-control, tirées de la documentation : le poste doit rester allumé et le processus `claude` doit tourner ; en mode serveur, après environ 10 minutes sans réseau, le processus `claude remote-control` s'arrête ; une session plantée revient quand on lui envoie un message ; au premier lancement dans un dossier, Claude Code demande une confirmation (`y/n`) et la confiance du dossier, à faire une fois au poste.

## 2. Ce que fait Sàmm

1. **Voir** : la page du Circuit Jaraaf (carte, paquets, grille avec preuves, Xamxam, tickets), servie par le poste, lisible depuis le téléphone ou un autre ordinateur, rafraîchie toutes les 5 secondes depuis `etat-circuit.json`.
2. **Ouvrir une session** : pour chaque projet, l'état du serveur remote-control (en marche, arrêté, nombre de sessions, depuis quand) et le lien vers la session sur claude.ai/code. L'ouverture se fait dans l'app Claude : Sàmm ne parle jamais au modèle.
3. **Démarrer et arrêter** : une liste fermée d'actions sur le poste (section 4), avec confirmation.
4. **Garder en vie** : un gardien relance un serveur arrêté (coupure réseau, plantage, redémarrage du poste).
5. **Décider** : choix fermés sur chaque ticket (options écrites dans le ticket, plus Défaut ; OUI / NON / DÉFAUT si la question est binaire), panier groupé par projet, envoi par `jaraaf.ps1 repondre`. Pour un ticket C, l'envoi demande de taper OUI dans la page (règle du 24/11). La réponse est enregistrée avec la source « Sàmm (téléphone) », pas « fenêtre Jaraaf ».
6. **Relancer une porte** : `scratch.ps1 gate` d'un lot, depuis le téléphone, seulement si aucune session ne travaille sur ce lot (section 4).

Ce que Sàmm ne fait pas : écrire dans un dépôt, écrire `DECISIONS_MOUSSA.md` (seul écrivain : `jaraaf.ps1`), accorder un accord de fusion dans main, fusionner, pousser, sceller, lancer nouveau-projet ou renommer-agents, supprimer un fichier, appeler un modèle, exécuter une commande saisie librement.

## 3. Architecture

```
Téléphone / autre ordinateur ──Tailscale──▶ Poste Mozaïc
   navigateur : Sàmm                     ├─ samm serveur (PowerShell 7, HttpListener)
   app Claude : sessions                    │    GET  /            page
                                            │    GET  /etat        etat-circuit.json (Natt)
                                            │    GET  /serveurs    état des serveurs remote-control
                                            │    POST /action      liste fermée : serveurs, passe, ranger,
                                            │                      repondre (OUI tapé si C), gate ; jeton
                                            ├─ gardien (tâche planifiée Windows, toutes les 5 min)
                                            ├─ claude remote-control  ×  (1 Jaraaf + 1 par projet)
                                            └─ Natt (trousse) ← jaraaf.ps1 passe
```

- **Pile** : PowerShell 7 et un seul fichier HTML, sans npm ni compilation (garde-fou de Moussa : pas de sixième projet lourd). La page reprend `_essais\radar\circuit-reference.html` de la trousse.
- **Écoute** : 127.0.0.1 et l'adresse 100.x de l'interface Tailscale du poste ; toute autre adresse cliente reçoit 403 ; port par défaut 7788.
- **Serveurs remote-control** déclarés dans `samm.config.json` (une entrée par projet de `jaraaf.config.json`, plus « jaraaf ») :
  - fenêtres Jaraaf : dossier `C:\IT-Mozaic\jaraaf`, `--name "Jaraaf"`, `--spawn same-dir` (on y tape `/jaraaf start <projet>` depuis le téléphone) ;
  - sessions de lot : dossier du dépôt, `--name "<projet>"`, `--spawn same-dir`, `--capacity` réglable ; chaque session ouvre son lot par `scratch.ps1 lot-new` et travaille dans son worktree Tabax. Le mode `--spawn worktree` est écarté : il créerait des worktrees Claude à côté de ceux de Tabax, que la porte ne connaît pas.
  - mode de permission : `auto` pour les sessions de lot, comme aujourd'hui ; à confirmer par Moussa.
- **Journal** : chaque accès et chaque action en JSONL dans `samm\journal\` ; sortie des serveurs dans `samm\serveurs\<nom>.log` (le lien de session y est lu).

## 4. Actions à distance (liste fermée)

| Action | Effet | Garde |
|---|---|---|
| `demarrer <serveur>` | lance `claude remote-control` avec les arguments de la config, dans une fenêtre cachée | serveur connu de la config ; un seul à la fois par dossier |
| `arreter <serveur>` | arrête ce processus (ses sessions restent reprenables) | processus lancé par Sàmm seulement |
| `relancer <serveur>` | arrêter puis démarrer | idem |
| `passe <projet>` | `jaraaf.ps1 passe -Projet <projet>` | projet déclaré |
| `ranger <projet>` | `tabax.ps1 xamxam ranger` sur le dépôt du projet | projet déclaré |
| `repondre <projet>` | `jaraaf.ps1 repondre -Projet <p> -Reponse "<id> : <choix> ; …" -Source samm` | tickets présents dans `inbox\` sans réponse ; choix parmi les options du ticket ou Défaut ; ticket C : OUI tapé dans la page ; valeur demandée (ex. D-xx) saisie dans un champ court validé par motif |
| `gate <projet> <lot>` | `scratch.ps1 gate` du lot, dans son worktree, par `jaraaf.ps1 pwsh` (journal et point de restauration de Jaraaf) | lot `active` ou `paused` ; aucune mise à jour de l'état de session depuis 15 minutes ; une porte à la fois par lot |

Chaque action demande un jeton (porteur, stocké hors des dépôts, dans le magasin d'identifiants de Windows) et une confirmation dans la page ; `repondre` sur un ticket C demande en plus OUI tapé. Les arguments sont validés contre les deux fichiers de configuration et passés en tableau, jamais en chaîne de shell assemblée. Le noyau de la trousse refuse `samm` aux sessions de lot et aux agents.

## 5. Lots (ROAD)

| Lot | Contenu | Classe |
|---|---|---|
| M0 | étape 0 (mozaic-dev-method) : brief, décisions, ADR « pile PowerShell + HTML », ADR « spawn same-dir » | doc |
| M1 | serveur de lecture : GET `/`, `/etat`, 405 et 403 testés ; la page lit `/etat` ; fonctionne même si Natt n'est pas encore livré (bandeau « aucun état ») | C (écoute réseau) |
| M2 | `/serveurs` : processus `claude` lancés par Sàmm, lien de session lu dans le journal du serveur, âge, nombre de sessions | courant |
| M3 | gardien : tâche planifiée à l'ouverture de session Windows et toutes les 5 minutes ; relance un serveur attendu et arrêté ; trois relances en une heure = alerte au lieu d'une boucle | C (processus) |
| M4 | POST `/action` pour les serveurs, `passe` et `ranger` : jeton, confirmation, journal ; tests de refus (commande inconnue, argument hors config, sans jeton, hors Tailscale) | C |
| M5 | `repondre` : choix fermés, panier groupé par projet, OUI tapé pour un ticket C, source « Sàmm » ; tests (option hors ticket refusée, C sans OUI refusé, ticket déjà répondu refusé) ; dépend de K28c dans la trousse | C |
| M5b | `gate` à distance : contrôle d'activité de la session, verrou par lot, passage par `jaraaf.ps1 pwsh` ; tests (session active → refus, deux portes simultanées → refus) | C |
| M6 | mesure après deux semaines : ouvertures depuis le téléphone, relances du gardien, délai de réponse aux tickets C, ouvertures de l'app de bureau évitées | doc |

Chaque lot reste sous 150 lignes et 8 fichiers. Ordre : M0, M1 et M2 tout de suite (lecture seule) ; M3 et M4 après relecture Seetkat ; M5 et M5b quand Natt (K28a) et K28c sont livrés dans la trousse.

**Dépendance dans la trousse (K28c, petit lot).** `jaraaf.ps1 repondre` accepte `-Source samm` : le fichier de réponse dit « réponse de Moussa, Sàmm (téléphone), <date> » au lieu de « fenêtre Jaraaf », et le précédent créé pour un ticket C garde cette source. Le noyau autorise à Sàmm `repondre`, `passe`, `pwsh` pour `scratch.ps1 gate` et `xamxam ranger`, et lui refuse tout le reste (push, sceller-trousse, nouveau-projet, renommer-agents, suppression).

## 6. Préparation côté Moussa (une fois, au poste)

1. Dans `C:\IT-Mozaic\jaraaf` et dans chaque dépôt : lancer `claude` une fois (confiance du dossier), puis `claude remote-control`, répondre `y`, arrêter par Ctrl+C.
2. Dans Claude Code, `/config` : activer « Push when actions required » (et, si souhaité, « Push when Claude decides »).
3. Sur le téléphone : app Claude connectée au même compte, rubrique Code.
4. Brancher le poste en Ethernet et activer Wake on LAN dans le BIOS (le gardien ne peut rien si le poste dort).

## 7. Décisions de Moussa (réponse par défaut entre parenthèses)

1. Nom **Sàmm** (identifiant technique `samm`), dossier `C:\IT-Mozaic\samm`, criticité 2, chemins C : `serveur/**`, `gardien/**`, `actions/**` ? (décidé le 06/12 : Sàmm + Natt, dépôt propre ; criticité et chemins par défaut)
2. Natt reste dans la trousse (K28a-b) ; Sàmm affiche son `etat-circuit.json` sans rien recalculer ? (oui)
3. Serveurs remote-control en `--spawn same-dir` : Tabax garde ses propres worktrees ? (oui)
4. Réponses aux tickets envoyées depuis Sàmm, avec OUI tapé pour les C et la source « Sàmm » ? (décidé le 06/12)
5. Actions à distance : serveurs, passe, ranger, repondre et gate (décidé le 06/12) ; jeton et confirmation ; la porte seulement sur un lot sans activité de session depuis 15 minutes ? (oui pour le délai de 15 minutes)
6. Sàmm prend le rôle de cockpit prévu le 25/11 dans Mozaic Scheduler ; le Scheduler garde la planification et le Gantt, et lira plus tard le même `etat-circuit.json` ? (oui)
7. Sessions de lot en mode de permission `auto`, comme aujourd'hui ? (oui)

## 8. Lancement par Jaraaf et Tabax

Premier usage réel de `nouveau-projet.ps1` (K27). Au poste, ou en SSH depuis le téléphone :

```
pwsh -File C:\IT-Mozaic\scratch-kit\outils\nouveau-projet.ps1 -Nom samm -Chemin C:\IT-Mozaic\samm -Criticality 2 -Alias sm -CheminsC "serveur/**","gardien/**","actions/**" -Finalite "Piloter Jaraaf et les sessions Claude depuis le téléphone ou un autre ordinateur, sans l'application de bureau"
```

Puis, comme l'affiche la commande :

```
cd C:\IT-Mozaic\jaraaf
claude
/jaraaf start samm "Piloter Jaraaf et les sessions Claude à distance, sans l'application de bureau"
/bekneeg start samm
```

Puis la première session du dépôt :

```
cd C:\IT-Mozaic\samm
claude --permission-mode auto
```

```text
Tu travailles sur le nouveau projet samm de Moussa Diene, dans C:\IT-Mozaic\samm. Langue : français.
Charge mozaic-dev-method : étape 0 et cadrage du nouveau projet samm.
Source : C:\IT-Mozaic\scratch-kit\docs\SPEC_SAMM_20261206.md (spécification et décisions de Moussa, réponses par défaut acceptées sauf mention contraire dans DECISIONS_MOUSSA.md). Copie-la dans docs\cadrage\SPEC_SAMM.md, puis écris le brief, les deux ADR du lot M0 et la feuille de route M0 à M6. Les règles de motion design (section 9) vont dans les lots M1, M2 et M5 ; le tableau de la section 10 tranche les écarts avec le prompt externe reçu le même jour.
Maquette de la page : C:\IT-Mozaic\scratch-kit\_essais\radar\circuit-reference.html (à reprendre pour l'interface ; ses données sont en dur, elles devront venir de /etat).
Règles : écriture seulement dans C:\IT-Mozaic\samm ; lecture seule de scratch-kit et jaraaf ; aucune action en ligne, aucun push, aucune lecture de .env ; pas d'npm ni de compilation ; aucun appel de modèle dans le produit.
Arrête-toi à la fin de M0 : compte rendu de 20 lignes, cinq questions au plus avec réponse par défaut, état pour Jaraaf. Le code commence au lot M1, ouvert par scratch.ps1 lot-new.
```

## 9. Motion design et interactivité (reçu le 06/12 à 19:43, retenu)

Ces règles s'appliquent à la page de Sàmm (lots M1, M2 et M5) et à la maquette `circuit-reference.html`. Elles remplacent le mouvement actuel, où la boucle `tick(now)` déplace les points de façon linéaire (`((now/1700)+d.ph)%1`) avec un simple fondu, et où l'on ne peut pas cliquer sur un flux.

**9.1 Physique d'impulsion.** Chaque paquet suit une courbe d'accélération asymétrique, `cubic-bezier(0.22, 1, 0.36, 1)` : départ vif du nœud émetteur, vitesse de croisière le long de la courbe, décélération souple à l'arrivée. Une onde d'impact (ripple) de 400 ms parcourt la bordure du nœud touché.

**9.2 Traînée et cadence par type.** Le halo devient une traînée de trois points, placés à t, t − 0,03 et t − 0,06, d'opacité 1 → 0,4 → 0,1 et de rayon décroissant. Le sens se lit sans le badge. La cadence dépend du type :
- blocage ou ticket C (`#e4002b`) : battement de 1,2 s, paquet plus large (6 px) qui frappe le nœud Moussa ou Jaraaf ;
- PASS ou Xamxam (`#0f9f6e`) : glissement continu de 1,8 s, traînée émeraude ;
- PowerShell (`#e08a00`) : rafale de micro-paquets toutes les 0,9 s, comme une sortie de terminal.

**9.3 Tout est cliquable.**
- Chaque courbe active est doublée d'un tracé invisible de 18 px de large (`stroke: transparent; cursor: pointer`). Les badges en transit sont cliquables et survolables.
- Au survol d'un flux : la ligne passe à 4 px, le badge se fixe au milieu de la courbe, et une infobulle montre la commande en transit et son résultat (par exemple `scratch.ps1 gate → FAIL gate.traceability`).
- Clic sur un nœud : ses liaisons entrantes et sortantes restent visibles, le reste de la carte tombe à 20 %. Le panneau de droite affiche le journal du secteur (dernières commandes, compteurs) et ses actions de la liste fermée.
- Clic sur un flux ou un badge : détail de l'échange (émetteur → récepteur, contenu, statut) et, si l'action est dans la liste fermée de la section 4, son bouton.
- Clic sur une étape de la grille ou une pilule du bandeau : focus sur les 2 ou 3 nœuds de cette étape et rafale de démonstration de ses paquets.

**9.4 Tiroirs fluides.** Le tiroir des preuves d'une branche s'ouvre par `grid-template-rows: 0fr → 1fr` en 240 ms (`cubic-bezier(0.16, 1, 0.3, 1)`). Les coches ✓ et ✗ apparaissent en cascade, 30 ms par ligne.

**9.5 Retour tactile sur les décisions.** Un choix (option du ticket, OUI, NON, DÉFAUT) déclenche un flash de bordure de 300 ms et une impulsion sur le compteur du panier.

**9.6 Accessibilité.** Avec `prefers-reduced-motion: reduce`, la boucle `requestAnimationFrame` s'arrête. Les badges restent fixes à t = 0,5 et tout reste cliquable.

## 10. Prompt reçu « Création du projet Sàmm » : ce qui est retenu

Un second prompt est arrivé avec ces règles (dossier `samm-cockpit`, collecteur, passerelle SSH, déploiement dans la trousse). **En cas d'écart, les sections 1 à 9 font foi.** Les écarts, vérifiés sur le poste ou décidés le 06/12 :

| Prompt reçu | Retenu | Raison |
|---|---|---|
| dossier `C:\IT-Mozaic\samm-cockpit`, créé par `mkdir` et `git init` | `C:\IT-Mozaic\samm`, créé par `nouveau-projet.ps1` (section 8) | la commande K27 installe aussi Tabax, Xamxam et la déclaration à Jaraaf |
| `server/samm-collecteur.ps1`, `etat-samm.json` | la sonde est **Natt**, dans la trousse (K28a-b) ; Sàmm lit `etat-circuit.json` | décision du 06/12 : Sàmm + Natt ; une seule lecture des fichiers de Jaraaf |
| `scratch-kit\jaraaf\jaraaf.config.json` | `C:\IT-Mozaic\jaraaf\jaraaf.config.json` | emplacement réel |
| `POST /exec` : commande PowerShell libre, filtrée par une liste blanche de texte et un refus de `; \| &` | `POST /action` : nom d'action et arguments validés, passés en tableau ; aucune chaîne de commande reçue (section 4) | une liste blanche sur du texte libre se contourne ; une liste d'actions nommées, non |
| exécution « distante via SSH » (`ssh -i ...`) depuis le serveur | exécution locale sur le poste ; SSH reste ton accès de secours depuis Termius | le serveur tourne déjà sur le poste : un SSH vers lui-même n'apporte rien et ajoute une clé à protéger |
| `scratch.ps1 review` et `git status`, `git worktree list`, `git log` | non : la relecture appartient à la session et à Seetkat ; l'état Git vient de Natt | rien à exécuter pour voir, Natt relève déjà |
| `claude remote-control` (statut et démarrage) | oui : actions `demarrer`, `arreter`, `relancer`, plus le gardien (M3) | c'est le cœur de la demande du 06/12 |
| `jaraaf.ps1 repondre`, `scratch.ps1 gate`, `tabax.ps1 xamxam` | oui, avec les gardes de la section 4 : OUI tapé pour un ticket C, source « Sàmm », porte seulement sans session active depuis 15 min, `ranger` seulement | décision du 06/12 |
| `deployer-samm.ps1` qui copie Sàmm dans `scratch-kit\outils` et ajoute `samm` à `tabax.ps1` et `jaraaf.ps1` | Sàmm reste dans son dépôt ; seul un lanceur court s'ajoute plus tard à la trousse (`tabax.ps1 samm` qui appelle `C:\IT-Mozaic\samm\samm.ps1`), par un lot de la trousse | décision du 06/12 : dépôt propre ; la trousse scellée n'embarque pas de serveur réseau |
| quatre lots (collecteur, bridge, interface, intégration) | lots M0 à M6 de la section 5, les règles de la section 9 dans M1, M2 et M5 | sonde déjà dans la trousse ; actions découpées par risque |
| collecte en moins de 500 ms | 2 s au plus sur cinq dépôts, mesuré par le test de Natt | aucun appel Git lourd prévu, mais rien n'est mesuré aujourd'hui |

Repris tels quels du prompt reçu : la direction artistique (Swiss Control Room, carte de transit, Archivo, thème clair et sombre, palette signal), la page en un seul fichier sans dépendance npm en production, l'écoute limitée à 127.0.0.1 et à Tailscale (100.64.0.0/10, port 7788), le jeton porteur, le refus 403 journalisé dans `audit-samm.jsonl`, et la recette finale sur soma-rh-main et auto-biz (lot M6).
