# SPEC b15b-accueil : accueil « À toi » (B15 lot 2)

- Classe du lot : courant ; Type : fonctionnel ; Exigences citées : ROAD-B15, D2, D7, W1, ADR-001, ADR-002
## But
En tête de page, la liste de ce qui attend Moussa, une action existante par ligne, les lots regroupés par avancement, et le compteur dans le titre de l'onglet. Lecture seule, aucune action nouvelle, rien sous web/actions/**.
## Critères d'acceptation (binaires, `node --test tests/*.test.mjs`)
- [ ] `fixtures/depot-accueil.json` : `aToi(etat)` rend exactement les lignes d'une table écrite d'avance dans tests/accueil.test.mjs : tickets `classe: C` puis le reste, chacun par `depuis` croissant (le plus ancien d'abord) ; éléments : tickets C, sessions `attente_decision`, alertes `niveau: rouge` ; ni ticket J ni alerte ambre.
- [ ] Une action par ligne, prise dans l'existant : ticket C « Arbitrer » (panier B4, web/arbitrages.mjs), session « Localiser » (panneau du paquet), alerte « Copier » (texte de l'alerte).
- [ ] « GO de push » et « commandes refusées » : aucun bloc dans l'état, une ligne « non relevé » chacun ; bloc `sessions` absent : « état de session non relevé ».
- [ ] Liste vide : « Rien ne t'attend ».
- [ ] Groupes de lots, depuis les champs de web/lots.mjs : Fini (fusionné), À trancher (étape courante en question ou en échec), Prêt à fusionner (colonne Relecture, étape faite), En cours (le reste) ; table d'attendus sur la fixture.
- [ ] `titre(n)` : « (3) Jaraaf Studio » pour 3, « Jaraaf Studio » pour 0 ; `document.title` suit à chaque lecture.
- [ ] Texte posé par textContent ; caractères de contrôle et de direction neutralisés ; rendu sans erreur de console sur la fixture.
## Chemins prévus
- web/accueil.mjs
- web/accueil.css
- web/app.mjs
- web/index.html
- fixtures/depot-accueil.json
- tests/accueil.test.mjs
- docs/specs/b15b-accueil.md
- .xamxam/**
- .claude/HANDOFF-b15b-accueil.md
## Hors périmètre
- Coque, rail et routeur (b15a-coque) : au rebase, la section entre dans #vue-accueil.
- Écriture des blocs push et commandes refusées (trousse).
