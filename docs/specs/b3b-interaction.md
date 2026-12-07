# SPEC b3b-interaction : focus, menu, inspecteur, console (B3b)

- Classe du lot : courant ; Type : fonctionnel ; Exigences citées : ROAD-B3, ADR-001, ADR-002, SPEC_SAMM 9.3 à 9.6

## But
Cliquer un nœud ou un flux : focus, menu d'actions de `web/actions/actions.mjs`, inspecteur à droite, console en bas à gauche.

## Critères d'acceptation (binaires, `node --test tests/*.test.mjs` et rendu réel)
- [ ] Nœud choisi : lui, ses liaisons et ses voisins restent pleins, le reste à 20 % ; un second clic, un clic sur le fond ou Échap annule ; la sélection survit à la relecture de 5 s.
- [ ] Menu : les entrées de `menu(etat, noeud)` ; chaque clic donne dans la console la ligne de `commande(...)` à l'identique, avec « où », ou le motif du refus ; `repondre` demande choix, valeur et OUI selon le ticket ; la saisie n'est pas effacée par la relecture.
- [ ] Inspecteur : nom, type, rôle, paramètres clé-valeur et flux du nœud ; console : JSON du nœud et dernière ligne préparée. Tout texte lu passe par textContent ; aucune requête, aucune écriture.
- [ ] Flux : tracé invisible de 18 px, ligne à 4 px au survol, infobulle ; clic sur le tracé ou le badge : émetteur, récepteur, contenu, statut (le `type` du flux), et les actions du destinataire.
- [ ] Clavier : nœuds et flux atteignables par Tab, Entrée ou Espace ; mouvement réduit ou case « Mouvement » décochée : aucune transition ni animation (tiroir 240 ms et cascade 30 ms sinon, flash de 300 ms sur un choix).

Aussi : boutons « Copier » (presse-papiers) et « Fermer », panneaux empilés sous 900 px ; panneaux refaits seulement si leur contenu change.

## Chemins prévus
- web/interaction.mjs (partie pure), web/panneaux.mjs (DOM), web/app.mjs, web/paquets.mjs, web/index.html, web/style.css, tests/interaction*.test.mjs, docs/specs/b3b-interaction.md, .xamxam/**, .claude/HANDOFF-b3b-interaction.md

## Hors périmètre
- Grille d'étapes et pilules (absentes de Studio) ; panier et son compteur (B4) ; tiroir du lot (B6) ; `POST /action`.
