# SPEC b21c-mobile : écran étroit 360 px, barre à 5 onglets, carte d'urgence C, circuit compact (mission M-20261209-studio-pre-vol-diagnostic, lot-3 sur 3)

- Classe du lot : courant ; Type : fonctionnel (mise en page) ; Exigences citées : M-20261209-studio-pre-vol-diagnostic, B19 (`docs/cadrage/BENCHMARK_STUDIO_20261209.md`), ADR-001, ADR-002
- Spécification écrite par Jaraaf sur main à partir de la fiche de mission ; la session de code ne lit ni la fiche ni `reponses\` : tout ce qu'il lui faut est ici.

## Conditions de départ (à vérifier avant tout code)
Le lot ne démarre que si les trois sont vrais sur `origin/main` :
1. `lot/b15a-coque` est fusionné : `git merge-base --is-ancestor lot/b15a-coque origin/main` (la barre d'onglets, le rail et `web/coque.css` n'existent que là). Faux le 10/12/2026.
2. `b21a-prevol` est fusionné (vrai le 10/12/2026, `4371c00`).
3. `b21b-coupures` est fusionné (`web/coupure.mjs` et `web/fournisseurs.mjs` présents). Faux le 10/12/2026.
Si l'une manque : ne rien coder, écrire `bloque_sur: b15a-coque` (ou `b21b-coupures`) dans l'état et rendre la main.

## But
À 360 px de large, Studio reste utilisable sans défilement horizontal : le rail devient une barre du bas à 5 onglets, les tickets C de l'accueil forment une carte d'urgence en tête, le pré-vol et la coupure sont visibles, et le circuit passe en liste compacte des acteurs actifs. Le lot fait aussi le branchement laissé par les lots 1 et 2 : `installerPrevol`, `installerCoupure` et `installerFournisseurs` entrent dans la coque. Lecture seule : aucune action nouvelle, aucune clé, aucun appel externe, rien sous `web/actions/**` ni `serveur/**`.

## Définitions fixées ici
- Écran étroit : largeur de fenêtre de 759 px au plus (B19 : « sous 760 px »). C'est une limite de mise en page, pas un seuil métier : elle vit dans le CSS, pas dans `web/seuils.mjs`.
- Barre à 5 onglets (décidée le 10/12/2026, voir « Décisions ») : Accueil, Circuit, Plan, Lots, Plus. « Plus » ouvre Équipe, Journal et Nouveau projet. Au-dessus de 759 px, le rail de b15a reste tel quel (six vues et Nouveau projet).
- Carte d'urgence C : en tête de la vue Accueil, les lignes « À toi » de classe C (`critique`, web/accueil.mjs) regroupées dans un bloc visible sans défilement à 360 × 800, avec leur bouton « Arbitrer ». Aucun ticket C : pas de carte. Pas de nouvelle donnée : mêmes lignes et même ordre que `aToi(etat)`.
- Circuit compact : en écran étroit, le graphe SVG de la vue Circuit est remplacé par la liste des acteurs actifs (mêmes champs que les cartes de `equipe(etat)`, web/equipe.mjs, filtrées sur l'état actif). Le graphe reste en place au-delà de 759 px.
- Cible tactile : 44 × 44 px au moins pour chaque onglet, le bouton Plus, ses entrées et les boutons de la carte d'urgence (B19).

## Critères d'acceptation
Par `node --test tests/*.test.mjs` :
- [ ] La page déclare la barre à 5 onglets dans l'ordre Accueil, Circuit, Plan, Lots, Plus ; Plus contient Équipe, Journal, Nouveau projet ; chaque `href="#/<vue>"` du rail reste présent (le test existant de la coque passe sans modification).
- [ ] `web/coque.css` (ou `web/mobile.css` lié par `web/index.html`) contient une règle `@media (max-width: 759px)` qui fixe `min-height` et `min-width` d'au moins 44px aux onglets, à Plus et à ses entrées.
- [ ] `urgencesC(etat)` (ou nom équivalent, dans web/accueil.mjs) rend exactement les lignes C de `aToi(etat)`, dans le même ordre ; table d'attendus sur `fixtures/depot-accueil.json` et liste vide sur `fixtures/amont.json`.
- [ ] `acteursActifs(etat)` (web/equipe.mjs ou web/circuit-compact.mjs) rend les seuls acteurs actifs ; table d'attendus sur `fixtures/depot-equipe.json` ; liste vide : « aucun acteur actif ».
- [ ] Les sections Pré-vol, Coupure et Fournisseurs sont branchées dans la coque (web/app.mjs, web/index.html) et redessinées à chaque lecture ; en mode `?src=fixture`, la cause `sans_battement` n'est pas affichée (les fixtures ont un `genere` ancien) ; test sur `urlSource` ou sur l'option passée à `coupure()`.
- [ ] Texte posé par `textContent` ; aucun `innerHTML`, `outerHTML`, `insertAdjacentHTML` dans les fichiers touchés.
- [ ] `git diff main --stat -- web/actions serveur` est vide ; `git grep -nE "sk-|\.secrets\.env|claude-[a-z]+-[0-9]|gemini-[0-9]|deepseek-[a-z]" -- web tests fixtures` est vide.

Par contrôle navigateur (`scratch.ps1 gate` sur le poste de Moussa, ou Playwright/Edge sans tête dans la session cloud), à consigner au HANDOFF :
- [ ] À 360 × 800, pour chacune des six vues sur `?src=fixture&f=depot-accueil`, `depot-equipe`, `depot-plan`, `depot-lots`, `depot-prevol-rouge` : `document.documentElement.scrollWidth <= 360`, aucune erreur de console.
- [ ] À 360 × 800 sur `depot-accueil` : la carte d'urgence C et le pré-vol sont dans la première hauteur d'écran sans défilement horizontal ; Plus s'ouvre au clavier (Entrée) et au clic, et chaque entrée mène à sa vue.
- [ ] À 1 440 × 900 : rail et graphe inchangés par rapport à b15a (captures avant/après), aucune erreur de console.

## Chemins prévus
- web/index.html (barre, Plus, sections branchées)
- web/app.mjs (branchement pré-vol, coupure, fournisseurs, circuit compact)
- web/coque.css ou web/mobile.css (une seule des deux)
- web/accueil.mjs, web/accueil.css (carte d'urgence C)
- web/equipe.mjs ou web/circuit-compact.mjs (acteurs actifs)
- tests/mobile.test.mjs (nouveau)
- docs/captures/b21c-mobile-360.png, docs/captures/b21c-mobile-1440.png
- docs/specs/b21c-mobile.md

Seuils de taille (tests exclus) : alerte à 150 lignes de production ou 8 fichiers, refus à 400 lignes ou 15 fichiers. Estimation : 120 à 180 lignes, 7 à 8 fichiers ; l'alerte est possible. Au-delà de 400 lignes, couper le circuit compact (voir « Ordre de coupe »), ne pas étendre.

## Ordre de coupe (si le lot déborde)
1. Garder : barre à 5 onglets, cibles de 44 px, absence de défilement horizontal, branchement pré-vol et coupure.
2. Garder : carte d'urgence C.
3. Couper en premier : circuit compact (le graphe est alors seulement réduit à la largeur, sans débordement) et section Fournisseurs ; les noter au HANDOFF pour un lot b21d.

## Tests modifiés
- Aucun. `tests/coque.test.mjs` (de b15a), `tests/accueil.test.mjs`, `tests/equipe.test.mjs`, `tests/prevol.test.mjs` passent sans modification. Si l'un d'eux fige une structure que ce lot doit changer : ne pas le toucher, ticket J (test, assertion, changement voulu), partie mise de côté.

## Hors périmètre
- Le reste de B19 : damier remplacé par la liste des paquets, accueil et listes en pleine largeur au-delà de ce qu'exige l'absence de défilement, bouton Copier hors HTTPS.
- Test sur un vrai Android ; accès par Tailscale ou SSH ; alertes push ntfy.
- Coffre de clés, pings fournisseurs, failover (tranches 2 et 3).
- Toute modification de `web/actions/**` et `serveur/**`. Le bouton Nouveau projet est seulement déplacé dans Plus ; l'assistant qu'il ouvre ne change pas.
- Tout seuil nouveau : 759 px et 44 px sont des valeurs de mise en page reprises de B19, pas des seuils métier. Tout autre seuil : ticket C à Moussa, partie mise de côté.

## Décisions (recopiées ici ; la session cloud ne lit pas `reponses\`)
- Décision du 10/12/2026 (classe J, défaut de Jaraaf confirmé dans la session de rédaction : « Oui, garder ») : les 5 onglets sont Accueil, Circuit, Plan, Lots, Plus. La fiche dit « barre à 5 onglets » sans les nommer, alors que le rail de b15a en compte sept. Ne se rediscute pas dans la session de code.
- Défaut appliqué par Jaraaf le 10/12/2026 : la carte d'urgence C est la liste des lignes C de l'accueil, sans donnée nouvelle.
- T-20261210-0916-b21a-adr002-seuils : A, amender ADR-002 par ajout, exception limitée aux seuils du pré-vol posés dans `web/seuils.mjs` ; toute autre comparaison à un seuil reste interdite (décision de Jaraaf, classe J, 2026-12-10). Ce lot n'ajoute aucun seuil.
- T-20261210-0916-b21a-forme-prevol : A, garder la forme `prevol {natt_s, ram_libre_go, git: propre|modifie|conflit}` (décision de Jaraaf, classe J, 2026-12-10).
- Mission (Moussa, 2026-12-09) : tranche 1 en lecture seule, ADR-002 inchangé ; captures à 360 px.

## Preuves
- Sortie complète de `node --test tests/*.test.mjs` (commande et résultat), au HANDOFF.
- Relevé navigateur : pour chaque vue et chaque fixture à 360 × 800, la valeur de `scrollWidth` et le nombre d'erreurs de console.
- Captures `docs/captures/b21c-mobile-360.png` (accueil avec carte C et pré-vol, Plus ouvert, circuit compact) et `docs/captures/b21c-mobile-1440.png`.
- Sorties vides de `git diff main --stat -- web/actions serveur` et du `git grep` des clés.

## Étapes de la session de code
1. Vérifier les conditions de départ sur `origin/main` ; sinon s'arrêter avec `bloque_sur`.
2. Lire cette spécification, `docs/specs/b21a-prevol.md`, `docs/specs/b21b-coupures.md`, les HANDOFF de b15a, b21a et b21b, `.xamxam/lecons/prevol.md` (L-prevol-002 : Playwright dans le conteneur Linux).
3. Tests d'abord : `tests/mobile.test.mjs` avec ses tables d'attendus, rouges avant le code.
4. Code, puis `node --test tests/*.test.mjs` jusqu'au vert complet ; relevé navigateur et captures.
5. Notes Xamxam (cinq lignes au plus, dont deux leçons candidates avec preuve), commit local qui cite M-20261209-studio-pre-vol-diagnostic.
6. Porte sur le poste de Moussa : `scratch.ps1 gate -Name b21c-mobile`.
7. `/code-review medium`, recopiée dans `.scratch/revues/b21c-mobile.md`, chaque constat passé à `corrige` ou `refuse`.
8. `.claude/HANDOFF-b21c-mobile.md`, puis demande de fusion.
Aucun push : il reste à Moussa. Ne jamais lancer `scratch.ps1 pousser` ni `scratch.ps1 accord`.
