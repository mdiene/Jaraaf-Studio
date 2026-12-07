# SPEC b10b-cartes : cartes des agents et inspecteur (B10, seconde moitié)

- Classe du lot : courant ; Type : fonctionnel ; Exigences citées : ROAD-B10, ADR-001, ADR-002

## But
Dans la fenêtre Équipe, une carte par agent avec son état et son travail ; un clic ouvre son inspecteur à droite.

## Critères d'acceptation (binaires, `node --test tests/*.test.mjs` et rendu réel)
- [ ] Carte : nom, état (actif, en attente, repos, absent), fonction, travail en cours, skills, périmètre ; lus dans `branches[].agent` et `statut_lot`, et dans `equipe[]` s'il existe ; champ absent : « n/d ».
- [ ] Sans aucun champ `agent` : les sept agents déclarés et « état inconnu » ; état de chaque agent conforme à `fixtures/depot-equipe.json`.
- [ ] Clic ou clavier sur une carte : inspecteur à droite dans la fenêtre ; second clic, « Fermer » ou Échap le referme (Échap suivant : retour au circuit).
- [ ] « Voir son HANDOFF » : la ligne de l'action `preuve` de la liste fermée, avec « où » et « Copier » ; « Pause » et « Envoyer au contexte » inactifs, motif écrit ; rien sous `web/actions/`.
- [ ] Tout texte lu par `textContent` ; aucune requête ni écriture ; la sélection survit à la relecture de 5 s.

## Chemins prévus
- web/equipe.mjs, web/zoom.mjs, web/app.mjs, web/style.css, web/theme/theme.css, fixtures/depot-equipe.json, tests/equipe.test.mjs, scripts/captures.ps1, docs/specs/b10b-cartes.md, .xamxam/**, .claude/HANDOFF-b10b-cartes.md

## Tests modifiés
- tests/equipe.test.mjs : test créé par ce lot ; il attendait la passation d'un lot ouvert dans `.xamxam/passations/`, où elle n'arrive qu'à la fusion (relecture de dc45838).

## Hors périmètre
- Écriture de `equipe[]` par la trousse (hors dépôt) ; « Envoyer au contexte » (B8) ; exécution d'une pause ; fenêtres Porte et Xamxam.
