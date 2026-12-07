# Jaraaf Studio : brief (07/12/2026)

Copie des sections 1 et 2 de `C:\IT-Mozaic\scratch-kit\docs\BRIEF_JARAAF_STUDIO_20261207.md`. Ce brief fait foi.

## 1. Le produit et ses limites

**Rôle.** Studio est l'écran. Il lit `etat-circuit.json` et affiche. Il n'exécute rien et n'écrit aucun fichier. Une action produit soit une ligne de commande à copier (tant que Sàmm M4/M5 n'est pas livré), soit un appel `POST /action` de Sàmm (liste fermée), jamais autre chose.

**Place dans l'architecture.**
- Natt (trousse) calcule l'état. Studio ne recalcule aucune règle (classes, chemins C, seuils, étapes).
- Sàmm (dépôt `samm`) sert la page et porte les actions. Studio livre un dossier `web/` que Sàmm servira (lot Sàmm M1b, à créer).
- Les projets n'ont rien à installer : Studio lit la portée amont (tous les projets) ou la portée dépôt (un projet).

**Pile (même choix que l'ADR-001 de Sàmm).** HTML, CSS et JavaScript natif en modules ES, sans build, sans dépendance installée au runtime. Polices Inter et JetBrains Mono (Google Fonts) avec repli système. Tests : `node --test` sur les modules purs ; un contrôle de rendu Playwright seulement s'il est déjà présent sur le poste.

**Données.** Mode `?src=fixture` (fichiers de `fixtures/`, copies anonymisées de vrais `etat-circuit.json`), mode `?src=samm` (`GET /etat` de Sàmm, même origine). Aucune donnée de projet en dur. Sans état : « Aucun état : lance jaraaf.ps1 passe ». Toute chaîne lue est du texte, jamais du balisage.

**Écarté (décision du 07/12, ne pas réintroduire).**
- Prompt libre vers les agents : il contourne Jaraaf. À la place, « Envoyer au contexte » = demande structurée vers l'inbox de Jaraaf (bloc B8).
- Bouton « Approuver et fusionner » : Jaraaf fusionne après PASS ; Moussa garde seulement les tickets C et le push.
- Synchronisation qui écrit les fichiers depuis la page : `DECISIONS_MOUSSA.md` n'a qu'un écrivain, `jaraaf.ps1`.
- Passerelle Node ou FastAPI : c'est Sàmm (PowerShell).
- Agents « Claude / Cline », statut « CI Linux » : on affiche les agents réels et la preuve de la porte.
- Relecture toutes les 0,5 s : lecture toutes les 5 s, ou poussée SSE quand Sàmm l'offrira.

## 2. Les blocs à transformer en lots (une fiche Bëkk-néeg par bloc)

Chaque bloc donne un ou deux lots de 150 à 400 lignes, avec son critère vérifiable.

**B1. Socle et données.** Chargement de `etat-circuit.json` (dépôt et amont), contrôle léger de forme (`schema` = `etat-circuit/1`, clés attendues), âge des données toujours visible, bandeau rouge si `perime`, dernier état gardé si la lecture échoue, échappement de tout texte. Fixtures : 2 projets, 1 ticket C, 1 lot en coupe-circuit, 1 état périmé. *Critère* : tests node verts sur les fixtures ; les fixtures valident contre le schéma de la trousse (test qui lit `C:\IT-Mozaic\scratch-kit\templates\radar\etat-circuit.schema.json`, en lecture seule).

**B2. Graphe et paquets.** Thème sombre (fond #0b0d11, panneaux #101318, bordures #1e232b, accent #5fd4e6). Nœuds en pilules 172 × 56 (pastille à initiales, nom, rôle) : Moussa, Sàmm, Bëkk-néeg, Jaraaf, Gewel (pointillés, prévu), Session de lot, Seetkat, Porte & noyau, Natt, Xamxam, Équipe (carte des 7 agents : Defarkat, Jéemkat, Saytukat, Denckat, Bindkat, Aar, designer à nommer). État des nœuds tiré de `acteurs` (actif, repos, blocage). Arêtes courbes ; paquets animés tirés de `flux` (type pass vert #0f9f6e, blocage rouge #e4002b, pwsh ambre #e08a00, xamxam vert, info gris #8a8d93), moteur `getPointAtLength` en `requestAnimationFrame` repris de `circuit-reference.html`, arrêt avec `prefers-reduced-motion` et réglage « mouvement ». *Critère* : rendu sans erreur de console sur les fixtures ; un flux `blocage` donne des paquets rouges sur la bonne arête.

**B3. Interaction avec les nœuds.** Clic : le nœud s'allume, le reste tombe à 20 % (focus), menu contextuel d'actions (liste fermée de la SPEC_SAMM section 4 : passe, gate, ranger, serveurs, repondre ; plus « voir la preuve »), inspecteur à droite (nom, type, rôle, paramètres clé-valeur), console en bas à gauche (JSON du nœud et dernière commande préparée). Motion design SPEC_SAMM 9.2 à 9.5. *Critère* : chaque action du menu produit exactement la commande attendue (table de tests).

**B4. Trace et arbitrages.** Trace horodatée (changements entre deux lectures, alertes) avec étiquettes PASS, FAIL, PWSH, C, INFO. Tickets de `tickets` : options telles qu'écrites plus DÉFAUT (OUI, NON, DÉFAUT si binaire), « valeur à donner » signalée (ex. D-xx), OUI tapé obligatoire pour un C, panier multi-tickets qui produit une ligne par projet au format `jaraaf.ps1 repondre -Projet <p> -Source samm -Reponse "<id> : <r> ; <id2> : <r2>"`. *Critère* : option hors ticket refusée, C sans OUI refusé, ligne du panier identique à l'attendu.

**B5. Vue lots (kanban).** Colonnes : Cadrage (étapes 0-1), Code (2), Porte (3), Relecture (4), Fusionné (5-6), tirées de `branches[].etapes`. Carte : lot, classe, statut, agent, preuve de la porte, cases faites sur total, badge « relecture périmée » quand un commit suit la relecture. *Critère* : un lot de fixture à chaque étape tombe dans la bonne colonne.

**B6. Tiroir du lot (lecture seule).** Clic sur une carte : tiroir latéral avec les cases et leurs preuves (chemins), le ticket lié, puis plus tard le HANDOFF et les fichiers modifiés quand Sàmm exposera une lecture bornée (`GET /lot?nom=` : à demander dans Sàmm, pas ici). *Critère* : ouverture en 240 ms, cascade des coches (SPEC_SAMM 9.4), aucune requête hors même origine.

**B7. Multi-projets.** Onglets tirés de `projets` (portée amont) avec pastilles (C en attente, lot en cours, périmé), onglet « Tous les projets » : une carte par projet (tickets, lot en cours, âge du registre). *Critère* : six projets de la config affichés depuis la fixture amont.

**B8. Bandeau de métriques et « Envoyer au contexte ».** Bandeau : tickets ouverts / sans réponse, lots orphelins, constats majeurs ouverts, délai moyen de fusion. Valeurs lues dans un bloc `metriques` que Natt n'écrit pas encore : afficher « n/d » tant qu'il manque (dépendance trousse K30a, hors de ce dépôt). « Envoyer au contexte » : sur un ticket ou un constat, produit la ligne `jaraaf.ps1 idee -Projet <p> -Texte "<ticket, erreur, lot>"` (demande structurée, pas de prompt libre). *Critère* : bandeau correct avec et sans bloc `metriques`.

**B9. Intégration.** Doc `docs\INTEGRATION_SAMM.md` : ce que Sàmm doit servir (`web/`), les routes lues (`/etat`, puis `/serveurs`, `/action`), le contrat de version (`etat-circuit/1`). Pas de copie de code dans Sàmm depuis ce dépôt : Moussa ouvrira le lot Sàmm M1b. *Critère* : la page fonctionne servie par un simple serveur statique local sur les fixtures.

**B10. Zoom dans un nœud : la fenêtre des agents (ajout du 07/12, 12:13).** Clic sur la carte Équipe : le graphe zoome vers la carte (transform-origin sur son centre, échelle 2,6, fondu en 420 ms) pendant que la fenêtre des agents grandit depuis le même point (échelle 0,32 → 1, 560 ms, `cubic-bezier(0.22, 1, 0.36, 1)`) ; les cartes d'agents entrent en cascade (45 ms d'écart). Une carte par agent : nom wolof, fonction, état (actif, en attente, repos, absent), travail en cours, skills chargés, périmètre ; clic = inspecteur à droite avec ses actions (pause, voir son HANDOFF, envoyer au contexte). Bouton « Circuit » et fil d'Ariane pour revenir, transition inverse. Même mécanique réutilisable pour d'autres nœuds (Porte → détail des contrôles, Xamxam → fiches). Données : agent actif et état par lot dans `etat-circuit.json` (voir K30a) ; sans ces champs, la fenêtre affiche les agents déclarés et « état inconnu ». `prefers-reduced-motion` : bascule sans animation. *Critère* : aller-retour sans saut de mise en page ni élément cliquable caché (vues masquées en `visibility: hidden`, `aria-hidden`) ; état de chaque agent conforme à la fixture.

**B11. Nouveau projet pas à pas (ajout du 07/12, 12:13).** Bouton « Nouveau projet » : assistant en 7 étapes, chacune marquée par qui a le droit de l'exécuter.
1. Identité (formulaire : nom, dossier sous `C:\IT-Mozaic\`, alias, criticité 1 à 3 obligatoire, chemins C, dépôt GitHub, finalité), validée champ par champ avec message à côté du champ.
2. Créer le projet : commande `nouveau-projet.ps1` générée ; **Moussa seul, terminal, OUI** : verrouillé, copier seulement.
3. Brancher GitHub : `git -C <dossier> remote add origin …` ; **Jaraaf, pwsh non destructif** : bouton « Envoyer à Jaraaf » (demande pwsh) ou copier.
4. Superviser : `samm action demarrer`, puis `/jaraaf start` et `/bekneeg start` ; **Sàmm, liste fermée** : bouton « Exécuter via Sàmm » ou copier.
5. Alimenter Bëkk-néeg : prompt rempli avec le nom du projet ; à coller.
6. Session S0 : commandes et prompt de cadrage ; à coller.
7. Premier push : **Moussa seul**, après la fusion de S0.
Le niveau d'autorisation vient d'une table unique (`web/actions/autorisations.json`) alignée sur le noyau de la trousse et la liste fermée de Sàmm, jamais recopiée dans le code des écrans. *Critère* : formulaire invalide → pas d'étape suivante ; étape « Moussa seul » sans bouton d'exécution ; commandes générées identiques à une table d'attendus.

**Hors de ce dépôt (à router, pas à coder ici).**
- Trousse K30a : bloc `metriques` dans `etat-circuit.json` (tickets ouverts et sans réponse, lots orphelins, constats majeurs ouverts, délai moyen de fusion sur 14 jours, depuis `events.jsonl` et `merge-queue.jsonl`) ; `relecture_perimee` et agent par lot. Prompt en section 5.3.
- Sàmm M1b : servir `web/` de Studio ; plus tard `GET /lot` en lecture bornée.

