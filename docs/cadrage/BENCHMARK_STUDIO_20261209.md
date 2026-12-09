# Jaraaf Studio : benchmark Paperclip, Hermes, agent view de Claude Code, graphify et autres (09/12/2026)

**Statut : proposé. Questions pour Moussa au §6, avec la réponse par défaut entre parenthèses.**
Complète `BRIEF_JARAAF_STUDIO_20261207.md` (fait foi) et `CADRAGE_PARALLELISME_JARAAF_2026-12-09.md`. Ne change aucune décision du §1 « Écarté » du brief.

## 0. Demande de Moussa (09/12, 10:07)

- Continuer le développement de Jaraaf Studio (session relancée).
- Au final : **intégration facile dans les dépôts sur lesquels on travaille**, configuration simple « comme graphify », **accès facile à l'interface**.
- Poursuivre le benchmark : design, workflow, mode de travail, gestion des agents ; regarder Hermes, Paperclip et les outils comparables.

Écho : décisions fermes = intégration en une commande et accès direct ; hypothèse de Claude, à confirmer (§6, Q1) = « comme graphify » veut dire une installation par dépôt réversible (`install`, `status`, `uninstall`), pas un nouvel outil à côté de la trousse.

## 1. Où en est Studio (relevé le 09/12 à 10:10)

- 28 lots fusionnés dans `main` (B1 à B13, design-theme, design-ref, retouches), trousse 0.26 (K29d). `web/` : environ 2 600 lignes, HTML et JS natifs, sans build.
- **B14 (vue du lot) n'est pas commencé.**
- Ce qu'on voit sur les captures du 07/12 (21:36) :
  - tout est empilé sur une seule page : métriques, graphe, alertes, plan, lots. Plus de 2 400 px à faire défiler ;
  - le bouton « Nouveau projet » flotte sous l'en-tête ;
  - « état inconnu » est répété sur 10 nœuds sur 11, et « n/d » sur les 5 métriques : K30a à K30d ne sont pas livrés, donc la page montre surtout des trous ;
  - le graphe prend 660 px de haut alors que ce qui demande une action (décisions, blocages) est plus bas.
- Accès aujourd'hui : `python -m http.server` sur les fixtures. Sàmm M1a (serveur de lecture) est en pause, et `/etat` ne permet pas de choisir un projet (ticket `T-20261207-1845-b9-fichier-servi-par-etat`). **Aucune lecture réelle n'est possible tant que Sàmm M1 n'est pas livré.**

## 2. Les outils regardés

| Outil | Ce que c'est | Licence | Ce qu'on prend | Ce qu'on laisse |
|---|---|---|---|---|
| **Paperclip** (paperclipai) | plan de contrôle d'une « entreprise d'agents » : organigramme, tickets, budgets, battements, approbations, journal d'audit ; Node et React, port 3100 | MIT | barre latérale, boîte « Décisions », historique des passages par agent, signaux de santé du tableau de bord, budgets avec seuil puis arrêt, indicateur « passage en cours » relu toutes les 5 s, version mobile | le moteur lui-même (trop de jetons, constat de Moussa du 17/11), l'agent PDG qui embauche, le chat avec les agents |
| **Hermes Agent** (Nous Research) | agent autonome à mémoire et skills auto-créés ; tableau kanban SQLite avec répartiteur, tableau de bord web, « curateur » de skills | MIT | **nature du blocage typée**, répétition d'un même blocage → triage, codes de sortie qui distinguent un quota (on remet en file) d'une erreur fatale (on bloque), reprise d'une tâche dont le PID a disparu, curateur (compteurs d'usage, mise à l'écart, archive, rien supprimé) | Hermes comme agent ou comme exécutant (clés API, fournisseurs multiples, hors forfait Max), glisser-déposer qui change l'état |
| **Agent view de Claude Code** (`claude agents`) | écran natif des sessions en arrière-plan : en cours, attend une réponse, fini | Anthropic | **vocabulaire d'états**, `claude agents --json` (liste lisible par un script), crochet `Notification` (`agent_needs_input`, `agent_completed`), groupes « À relire / Attend une réponse / En cours / Fini », compteur dans le titre de l'onglet | lancer les lots par `--bg` sans vérification (voir A4) ; les résumés de ligne écrits par un modèle |
| **graphify** | graphe de connaissance d'un dépôt ; installation en couches : skill global, bloc dans CLAUDE.md et crochet par dépôt, crochets git, page `graph.html` à ouvrir | MIT | **le modèle d'intégration** : `install`, `status`, `uninstall`, idempotent, blocs balisés, crochet git qui rafraîchit après un commit ou un changement de branche, une page à ouvrir | rien de plus : son crochet de lecture reste retiré (décision du 06/12) |
| Superset, Conductor, Claude Squad | espaces de travail pour agents en parallèle, un worktree par tâche, relecture du diff | ELv2, propriétaire, AGPL | « prêt pour relecture » comme groupe ; diff du lot visible (plus tard, via `GET /lot` de Sàmm) | l'éditeur intégré : Studio ne remplace pas l'éditeur |
| Vibe Kanban | tableau kanban qui lance les agents | Apache 2.0 | rien de neuf par rapport à B5 | l'éditeur a annoncé la fermeture de la société en avril 2026 |

Licences MIT : on s'en inspire seulement, aucun code n'est recopié (règle du 07/12 sur les skills externes).

## 3. Ce qu'on retient, par axe

### A. Intégration et accès (modèle graphify)

graphify s'installe en quatre couches : un skill global installé une fois, un bloc dans CLAUDE.md par dépôt, des crochets git qui reconstruisent après chaque commit, et une page HTML à ouvrir. Chaque couche a `install`, `status` et `uninstall`.

Pour Studio, on prend le même modèle **en l'ajoutant à ce qui existe déjà** (`maj-depot.ps1`, `nouveau-projet.ps1`), sans nouvel outil :

| Couche | graphify | Studio |
|---|---|---|
| une fois sur le poste | `pip install` puis `graphify install` (skill) | rien à installer (pas de build) ; la trousse connaît le dossier `web/` (`jaraaf.config.json` : `studio_web`) et livre le skill `/studio` (la trousse est la seule source des skills) |
| par dépôt | `graphify claude install` : bloc CLAUDE.md et crochet | `tabax.ps1 studio install` (appelé aussi par `maj-depot.ps1` et `nouveau-projet.ps1`) : bloc balisé de 3 lignes dans CLAUDE.md, entrée `studio` dans `.claude/launch.json` (ouverture en un clic dans l'aperçu de l'application Claude) |
| rafraîchir | `graphify hook install` : reconstruit après commit et changement de branche | crochet git `post-merge` seulement : `natt.ps1 -Projet <p>` en arrière-plan, pour que le tableau soit juste après une fusion |
| ouvrir | `graphify-out/graph.html` | `jaraaf.ps1 studio [-Projet <p>]` : démarre Sàmm s'il est arrêté, ouvre `http://127.0.0.1:<port>/?projet=<p>` ; `/studio` dans une session Claude donne le même lien ; depuis le téléphone, la même adresse par Tailscale |
| contrôler, retirer | `status`, `uninstall` | `tabax.ps1 studio status` (ce qui est posé, version, âge de l'état) ; `uninstall` retire les blocs balisés et le crochet, rien d'autre |

Conditions :
- **Sàmm M1 est le seul serveur** (brief, §1 : pas de passerelle Node ni FastAPI). On relance M1a (serveur de lecture, en pause) et M1b (servir `web/`) avant tout le reste de Sàmm.
- `/etat?projet=<nom>` : Sàmm vérifie le nom contre la liste des projets de la portée amont, sinon 404. Côté Studio, `?projet=` dans l'adresse ; les onglets de projets deviennent des liens. C'est une évolution d'ADR-002 (« la page ne peut pas demander un projet ») : ADR-003, en ajout seul.
- Le crochet git ne fait que relever (Natt, sans IA) ; il n'écrit rien dans le dépôt et ne bloque jamais un commit (erreur journalisée, sortie 0).

### B. Design

| Id | Constat | Proposition | Source |
|---|---|---|---|
| D1 | une seule colonne, 2 400 px | **coque d'application** : rail à gauche (Accueil, Circuit, Plan, Lots, Équipe, Journal, Nouveau projet), barre du haut (projet, âge des données, Mouvement), une vue à la fois ; reprend le rail prévu dans B14 | Paperclip (barre latérale), maquette « Vue du lot » |
| D2 | ce qui demande Moussa est en bas | **Accueil « À toi »** : une liste triée de tout ce qui attend Moussa (tickets C, GO de push, commandes refusées, sessions qui attendent une réponse, alertes rouges), une action par ligne (Arbitrer, Copier) ; « Rien ne t'attend » quand c'est vide ; compteur dans le titre de l'onglet, « (3) Jaraaf Studio » | Paperclip (Décisions, Inbox), agent view (`2 awaiting input`) |
| D3 | « état inconnu » × 10, « n/d » × 5 | n'afficher que les états connus ; **un seul bandeau** « Non relevé : métriques (K30a), sessions (K30c) » à la place des trous répétés | constat des captures |
| D4 | graphe surdimensionné | graphe dans sa vue « Circuit », hauteur adaptée à la fenêtre ; sur l'accueil, une bande compacte des acteurs actifs | Hermes (onglets du tableau de bord) |
| D5 | tout à la souris | clavier : `j`/`k` pour descendre ou monter, Entrée pour ouvrir, Échap pour fermer, `Ctrl+K` pour une **palette** (aller à un lot, un ticket, un agent ; préparer une commande de la liste fermée) | Paperclip (palette, navigation j/k) |
| D6 | page pensée pour 1 440 px | **écran étroit** (< 760 px) : rail en barre du bas, listes à la place du damier et du graphe ; pour le téléphone via Sàmm et Tailscale | Paperclip (mode mobile), demande du 06/12 |
| D7 | lots rangés par étape seulement | groupes de l'agent view : **À trancher, En cours, Prêt à fusionner, Fini** sur l'accueil et la vue Lots | agent view |

### C. Workflow et mode de travail

| Id | Proposition | Effet attendu | Où |
|---|---|---|---|
| W1 | L'accueil « À toi » regroupe toutes les décisions et le panier B4 ; Moussa traite **par lot** au lieu d'être interrompu à chaque ticket | moins d'arrêts par jour (cible K29 : 2 au plus hors cadrage) | Studio B15 |
| W2 | **Signaux de santé** calculés par Natt, sans IA, avec un seuil : rien n'a avancé depuis 3 h ; décisions qui s'empilent (plus de 3, ou plus vieille que 24 h) ; budget du jour à 80 % ; même porte en échec 2 fois ; mémoire sous la réserve. Studio colore et ne calcule rien | on voit le problème avant de le subir | trousse K30f, Studio B18 |
| W3 | **Notifications** : le crochet `Notification` de Claude Code (`agent_needs_input`, `agent_completed`) écrit une alerte que Natt relève ; Sàmm la pousse au téléphone quand il aura le SSE | Moussa n'a pas à surveiller l'écran | trousse K30e, Sàmm |
| W4 | Un seul **journal d'activité** filtrable (projet, lot, agent, nature) à partir d'`events.jsonl` ; la trace B4 en devient un filtre | une source au lieu de trois | Studio B14 (onglet Journal) élargi |

### D. Gestion des agents

| Id | Proposition | Source | Où |
|---|---|---|---|
| A1 | **Un seul vocabulaire d'états** de session, aligné sur Claude Code : en cours, attend (avec le motif : permission, question, décision C), bloqué, fini, échec, arrêté. Natt lit `claude agents --json --all` (interface déclarée stable ; les fichiers `~/.claude/jobs/*/state.json` ne le sont pas) en plus des fichiers d'état de Jaraaf | agent view | trousse K30e, puis B13 et B15 |
| A2 | **Nature du blocage typée** dans les tickets et l'état : dépendance (reprend seul quand l'autre lot fusionne), décision (Moussa), capacité (outil ou droit manquant : trousse), passager (quota, réseau : on relance). Le même blocage deux fois de suite part en triage chez Jaraaf (c'est notre coupe-circuit à 2) | Hermes (`kanban_block`) | trousse K30e ; Studio colore |
| A3 | **Quota de l'abonnement** : une session arrêtée par la limite d'usage est remise en file sans compter un échec ; une erreur fatale (identifiants, modèle) bloque tout de suite. À ajouter au lanceur K29j | Hermes (codes 75 et 78) | K29j1 |
| A4 | **Lancement des lots** : on garde `claude -p` dans le worktree (K29j). `claude --bg` n'est pas retenu tant que deux points ne sont pas vérifiés au poste : une session en arrière-plan sans terminal attaché s'arrête au bout d'environ 1 h si elle n'est pas épinglée ; et la documentation dit qu'elle « commit et pousse avant de finir » (le noyau refuse le push, à vérifier sur un essai). Le support Windows de l'agent view n'est pas documenté | agent view | K29j2 (essai) |
| A5 | **Historique des passages** par agent : début, fin, lot, tours, durée, verdict, motif d'arrêt, tirés d'`events.jsonl` ; fiche agent dans Studio (clic dans l'Équipe) | Paperclip (Runs) | trousse K30e, Studio B17 |
| A6 | **Budget par agent** affiché avec seuil d'avertissement, puis arrêt de la file (le budget du jour existe : K29a, K29f) ; affiché seulement s'il est mesuré (règle du brief : pas de chiffres estimés) | Paperclip | Studio B17 |
| A7 | **Curateur** des skills de la trousse et des leçons Xamxam, sans IA : compteurs d'usage, « à revoir » après 14 jours sans usage, archive après 30 jours, rien n'est supprimé, épinglage, rapport `REPORT.md` par passe, annulation possible. À faire seulement si le retrait des leçons (J-07, 29/11) n'est pas déjà livré | Hermes (Curator) | trousse, à router par Jaraaf |

## 4. Écarté (décision prise, ne pas reproposer)

- Installer Paperclip ou Hermes comme moteur : un second orchestrateur à côté de Jaraaf, plus de jetons (constat du 17/11), clés API au lieu du forfait Max, et un agent « PDG » qui embauche, ce qui contredit les tickets C.
- Glisser-déposer qui change l'état d'une carte : Studio n'écrit rien (ADR-002). Une action reste une ligne à copier ou un `POST /action` de Sàmm.
- Agent teams de Claude Code : expérimental, et sans effet en mode `-p`.
- Chat avec les agents : c'est le prompt libre, déjà écarté le 07/12 (« Envoyer au contexte » le remplace).
- Résumés écrits par un modèle dans Studio ou dans Natt : Natt reste sans IA ; le résumé du HANDOFF (K30c) suffit.
- Éditeur et diff intégrés (Superset, Conductor) : l'éditeur reste l'éditeur ; le diff d'un lot viendra par `GET /lot` de Sàmm (B6), en lecture seule.

## 5. Blocs et lots proposés

### Studio (une fiche Bëkk-néeg par bloc)

**B15. Coque d'application et accueil « À toi » (D1, D2, D3, D4, D7, W1).** Rail à gauche (Accueil, Circuit, Plan, Lots, Équipe, Journal, Nouveau projet), barre du haut (sélecteur de projet tiré de `projets`, âge des données, réglage Mouvement), une vue à la fois, adresse `#/vue` pour revenir au même endroit ; graphe dans la vue Circuit. Accueil : liste « À toi » triée (C d'abord, puis par ancienneté) qui regroupe tickets C, GO de push, commandes refusées, sessions qui attendent, alertes rouges ; une action par ligne, celles qui existent déjà (Arbitrer vers B4, Copier, Localiser) ; groupes À trancher, En cours, Prêt à fusionner, Fini ; compteur dans le titre de l'onglet. Un seul bandeau « Non relevé » pour les blocs absents. Reprend le rail prévu dans B14 lot 1, que B14 n'a donc plus à faire. *Critère* : sur les fixtures, chaque vue s'ouvre seule, sans saut de mise en page ; l'accueil liste exactement les éléments attendus d'une table écrite d'avance ; titre de l'onglet juste ; aucune vue masquée cliquable (`hidden`, `aria-hidden`) ; rendu sans erreur de console. Classe courant (aucune action nouvelle).

**B16. Clavier et palette de commandes (D5).** `j`/`k`, Entrée, Échap dans toutes les listes ; `Ctrl+K` ouvre une palette : aller à un lot, un ticket, un agent, une vue ; préparer une commande de la liste fermée, lue dans `web/actions/autorisations.json` (aucune commande nouvelle). *Critère* : chaque entrée de la palette produit la même ligne que le menu B3 (table d'attendus) ; focus jamais perdu ; aucun raccourci actif pendant la saisie dans un champ. Classe courant si aucune entrée n'est ajoutée à `autorisations.json`, C sinon.

**B17. Fiche agent : passages et budget (A5, A6).** Depuis l'Équipe (B10) : les 10 derniers passages de l'agent (lot, début, durée, tours, verdict, motif d'arrêt), budget du jour consommé avec seuil, état et motif d'attente (A1). Données : bloc `agents[].passages` et `budget` d'`etat-circuit.json` (K30e) ; sans lui, « non relevé ». *Critère* : fixture de 3 agents (un actif, un en attente de permission, un arrêté par le quota) → bonnes lignes et bons états ; aucun chiffre affiché s'il est absent. Classe courant.

**B18. Signaux de santé (W2).** Bandeau de l'accueil : un voyant par signal (rien n'avance, décisions qui s'empilent, budget, porte en échec répétée, mémoire), vert, ambre ou rouge selon le niveau écrit par Natt, avec la raison en une ligne et un lien vers l'élément en cause. Studio ne calcule aucun seuil. Remplace la rangée « n/d » de B8 quand le bloc existe. *Critère* : fixture avec chaque signal à chaque niveau → bonne couleur, bon texte, bon lien ; sans bloc, bandeau absent. Classe courant.

**B19. Écran étroit et téléphone (D6).** Sous 760 px : rail en barre du bas, accueil et listes en pleine largeur, damier remplacé par la liste des paquets, graphe remplacé par la liste des acteurs actifs ; cibles tactiles de 44 px ; le bouton Copier reste utilisable hors HTTPS (limite connue de B9 : ligne sélectionnable). *Critère* : captures à 390 × 844 et 1 440 × 900 de chaque vue, sans débordement horizontal ni texte coupé. Classe courant.

**B14 reste** tel qu'au brief du 07/12, sans le rail (repris par B15) ; son onglet Journal devient le journal filtrable de W4.

Ordre conseillé : **B15 > B14 > B18 > B16 > B17 > B19.**

### Hors de ce dépôt (à router par Jaraaf, une fiche « autre dépôt » chacun)

- **Sàmm M1 (relance)** : M1a (serveur de lecture) puis M1b (servir `web/`), avec `/etat?projet=<nom>` contrôlé contre la liste amont. Priorité la plus haute : sans lui, Studio n'a pas de données réelles.
- **Trousse K30e (Natt, sessions et agents)** : lire `claude agents --json --all` (vérifier d'abord que la commande existe et répond sous Windows ; sinon champ absent) ; vocabulaire d'états A1 ; nature du blocage A2 dans `tickets[]` et `sessions[]` ; `agents[].passages` et `budget` depuis `events.jsonl` (A5, A6) ; crochet `Notification` qui écrit une alerte (W3) ; schéma en ajout seul. À placer après K30c, ou fusionné avec K30c si K30c n'est pas lancé.
- **Trousse K30f (intégration de Studio et signaux)** : `tabax.ps1 studio install|status|uninstall` (bloc balisé dans CLAUDE.md, entrée `studio` dans `.claude/launch.json`, crochet `post-merge` qui lance Natt sans jamais bloquer) ; `jaraaf.ps1 studio [-Projet]` ; skill `/studio` ; étape ajoutée à `maj-depot.ps1` et `nouveau-projet.ps1` ; signaux de santé W2 dans le bloc `metriques`. Classe C (crochets git dans les dépôts).
- **K29j** : ajouter A3 (quota remis en file, erreur fatale bloquée) à K29j1 et l'essai A4 (`--bg` sous Windows, arrêt à 1 h, push refusé) à K29j2.
- **Curateur A7** : seulement si J-07 n'est pas livré ; sinon rien.

## 6. Questions pour Moussa (réponse par défaut entre parenthèses)

1. « Comme graphify » = `install`, `status` et `uninstall` par dépôt, ajoutés à `maj-depot.ps1` et `nouveau-projet.ps1`, sans nouvel outil ? (oui)
2. Sàmm M1 reste le seul serveur ; on le relance en premier, avant les autres lots de Sàmm ? (oui)
3. `/etat?projet=` et `?projet=` dans l'adresse de Studio (ADR-003, ajout à ADR-002) ? (oui)
4. Crochet git seulement sur `post-merge`, jamais bloquant ? (oui)
5. Accueil « À toi » comme page d'ouverture de Studio, graphe déplacé dans sa vue « Circuit » ? (oui)
6. Lancement des lots en `claude -p` (K29j), `claude --bg` seulement après l'essai A4 ? (oui)
7. Natt lit `claude agents --json` en plus des fichiers d'état de Jaraaf ? (oui)

## 7. Prompts

### 7.1 Bëkk-néeg de jaraaf-studio (après `/bekneeg start jaraaf-studio`)

```text
Ajout de Moussa au brief de jaraaf-studio (09/12) : benchmark Paperclip, Hermes, agent view de Claude Code, graphify, dans C:\IT-Mozaic\jaraaf-studio\docs\cadrage\BENCHMARK_STUDIO_20261209.md. Le lire en entier ; le brief du 07/12 fait toujours foi et son §1 « Écarté » s'applique, plus le §4 de ce benchmark.
Blocs B15 à B19 (§5) : une fiche et un ticket proposé par bloc, texte de Moussa mot pour mot (titre et paragraphe du bloc). Priorité : B15 > B14 > B18 > B16 > B17 > B19. Classes : courant, sauf B16 en C si elle ajoute des entrées à web/actions/autorisations.json.
B15 reprend le rail de navigation prévu dans B14 lot 1 : complète la fiche B14 pour retirer le rail (pas de doublon) et note que son onglet Journal devient le journal filtrable (W4).
Vérifie avec chercher ce que B4, B5, B8, B10 et B13 couvrent déjà, pour ne rien doubler.
Hors de ce dépôt (§5) : Sàmm M1 (relance, priorité la plus haute), trousse K30e, trousse K30f, ajouts à K29j, curateur A7 : une fiche « autre dépôt » chacun, sans ticket de lot ici ; signale-les-moi en une ligne.
Les questions du §6 ont leur réponse par défaut tant que je n'ai rien dit.
Rends : le tableau bloc, fiche, ticket, classe ; puis les fiches hors dépôt en une ligne chacune.
```

### 7.2 Fenêtre Jaraaf de jaraaf-studio

```text
/jaraaf etat jaraaf-studio
Après le passage de Bëkk-néeg : range B15 en tête de la file À faire, puis B14, B18, B16, B17, B19. Lance les sessions de lot dans cet ordre, avec le prompt 5.2 du brief. Une session design en parallèle reste possible (prompt 5.6 du brief), limitée à web/theme/** et docs/design/**, si aucun lot actif ne déclare web/style.css.
Signale-moi dès que Sàmm M1 est livré : on passera alors des fixtures à la lecture réelle.
```

### 7.3 Ajout au prompt des sessions de lot (5.2 du brief), pour B15 à B19

```text
Références en plus : docs\cadrage\BENCHMARK_STUDIO_20261209.md (§3 B et §5) ; captures de départ dans .scratch\reports\captures\20261207-2136-*.png.
Pour B15 et B19 : captures avant et après de chaque vue avec scripts\captures.ps1 (1 440 × 900 ; et 390 × 844 pour B19).
```

### 7.4 Bëkk-néeg de samm (après `/bekneeg start samm`)

```text
Demande de Moussa (09/12) : relancer Sàmm M1 en priorité, pour que Jaraaf Studio lise de vraies données. Référence : C:\IT-Mozaic\jaraaf-studio\docs\cadrage\BENCHMARK_STUDIO_20261209.md §3 A et §5, et C:\IT-Mozaic\jaraaf-studio\docs\INTEGRATION_SAMM.md.
Une fiche et un ticket : M1a (serveur de lecture, reprendre le worktree en pause) puis M1b (servir web/ de Studio à la racine, types MIME de INTEGRATION_SAMM §1), avec GET /etat?projet=<nom> : nom contrôlé contre la liste des projets de la portée amont, 404 sinon ; sans paramètre, la portée amont. Écoute sur 127.0.0.1 et l'adresse Tailscale seulement (SPEC_SAMM §3 et §5).
Critère : la page de Studio servie par Sàmm affiche soma-rh-main et jaraaf-studio à partir des vrais etat-circuit.json, sans erreur de console ; un nom de projet inconnu donne 404.
```

## Sources (consultées le 09/12/2026)

- Paperclip : README du dépôt paperclipai/paperclip ; docs.paperclip.ing (Dashboard, Issues, Decisions, Approvals, Watching agents work).
- Hermes Agent : hermes-agent.nousresearch.com/docs (Kanban, Curator, index llms.txt).
- Claude Code : code.claude.com/docs/en/agent-view, agent-teams.
- graphify : dépôt safishamsi/graphify et page PyPI graphifyy.
- Comparatifs d'outils en parallèle : nimbalyst.com, superset.sh (pages de comparaison), agentsroom.dev.

## 8. Regroupement : Sàmm entre dans jaraaf-studio (ajout du 09/12, 10:30)

**Constat (dépôt samm relevé à 10:25).** Sàmm a M0 (cadrage) dans `main` et M1a (serveur de lecture : `samm.ps1`, `serveur/serveur.ps1`, tests, environ 390 lignes, porte passée) dans la branche `lot/m1a-serveur-lecture`, jamais fusionnée. Sa feuille de route prévoit en M1b **sa propre page** (reprise de `circuit-reference.html`), ce qui double Studio. Chaque changement de contrat (`/etat?projet=`, `/action`) touche deux dépôts, deux fenêtres Jaraaf et deux Bëkk-néeg. La séparation date du 06/12, avant que Studio existe ; elle n'a plus de raison.

**Cible : trois emplacements, plus les produits.**

| Emplacement | Rôle | Projet suivi par Jaraaf ? |
|---|---|---|
| `C:\IT-Mozaic\scratch-kit` (futur `tabax` sur GitHub) | la méthode et ses outils : Tabax, scripts de Jaraaf, Natt, Xamxam, skills | oui |
| `C:\IT-Mozaic\jaraaf-studio` | **le cockpit** : la page (`web/`, Studio) et le serveur (`serveur/`, Sàmm : lecture, actions, gardien, accès depuis le téléphone) | oui |
| `C:\IT-Mozaic\jaraaf` | les données de travail de Jaraaf (état, tickets, idées, rapports) ; pas un projet, on n'y code pas | non |
| `soma-rh-main`, `salya-compta`, etc. | les produits | oui |

Les noms restent : Studio est la page, Sàmm est le serveur ; `samm.ps1` reste la commande (`samm.ps1 demarrer|ouvrir|status`).

**Structure après regroupement.**
```
jaraaf-studio\
  web\            Studio (inchangé) ; web\actions\** reste C
  serveur\        Sàmm : serveur.ps1, puis actions\ et gardien\ ; serveur\** est C
  samm.ps1, samm.config.json
  serveur\tests\  tests pwsh de Sàmm (hors de tests\, chemin protégé de la trousse)
  docs\samm\      BRIEF, SPEC, FEUILLE_DE_ROUTE, ADR de Sàmm (renumérotés ADR-S01, ADR-S02)
```

**Méthode (historique gardé, dépôt samm seulement lu ; révisée à 11:45).**
1. Dans le worktree du lot `r1-regroupement` de jaraaf-studio : `git fetch C:\IT-Mozaic\samm lot/m1a-serveur-lecture` (lecture seule de samm, rien n'y est écrit).
2. `git merge -s ours --no-commit --allow-unrelated-histories FETCH_HEAD`, puis `git read-tree --prefix=_import-samm/ -u FETCH_HEAD`, puis commit « r1 : import de samm, historique gardé ».
3. `git mv` de `_import-samm` vers la structure ci-dessus (`samm.ps1`, `samm.config.json`, `serveur\`, `serveur\tests\`, `docs\samm\`, leçons dans `.xamxam\lecons\`) ; les fichiers de la trousse propres à samm (`.claude\`, `.scratch\`, CLAUDE.md, REVIEW.md, guides SCRATCH) restent hors du dépôt : `git rm` sur `_import-samm` une fois vide de ce qui sert ; commit.
4. `serveur/**` ajouté aux chemins C de REVIEW.md ; décisions de samm reportées dans `.xamxam\decisions.md` ; tests node et pwsh verts ; Seetkat sur `serveur/**` si M1a ne l'a pas eue.
5. Feuille de route de Sàmm reprise dans la file À faire : l'ancien M1b (page propre) est retiré et devient « servir `web/` » ; M2 à M6 suivent.
6. Après fusion : samm sort de `jaraaf.config.json` ; `C:\IT-Mozaic\jaraaf\samm\` part en `_archives` après report de ses tickets ; Moussa envoie jaraaf-studio vers GitHub et archive `mdiene/samm` (lecture seule, rien supprimé).

**Ordre des lots de jaraaf-studio après ce choix :** r1-regroupement > vue par projet (`?projet=` et `/etat?projet=`, ADR-003, ticket 1845) > servir `web/` > B15 > B14 > B18 > B16 > B17 > B19.

**Mozaic Scheduler (`Task-sheduler`)** : le 25/11 il devait être le cockpit. Ce rôle passe à jaraaf-studio ; Task-sheduler garde son rôle de planificateur de tâches et de projets (question à Moussa).
