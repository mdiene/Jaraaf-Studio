# SPEC b2a-graphe : thème, nœuds, arêtes (B2a)

- Classe du lot : courant ; Type : fonctionnel ; Exigences citées : ROAD-B2, ADR-001, ADR-002

## But
En portée dépôt, afficher le graphe des acteurs (thème sombre du brief), l'état des nœuds tiré de `acteurs`.

## Critères d'acceptation (binaires, `node --test tests/*.test.mjs`)
- [ ] Onze nœuds du brief : pilules 172 × 56 (initiales, nom, rôle) ; Gewel en pointillés ; carte Équipe des 7 agents ; aucun nœud ne se chevauche ; largeur minimale de 720 px (lisible sur petit écran).
- [ ] État du nœud = `acteurs[].etat` (actif, repos, blocage) ; acteur absent ou état inconnu : « état inconnu » ; état et `compte` écrits au-dessus du nœud.
- [ ] Arêtes courbes ; chaque flux des fixtures et des étapes de Natt a son arête (un sens ou l'autre).
- [ ] Rendu réel sur les quatre fixtures de dépôt : aucune erreur de console.
  Preuve (07/12, navigateur intégré, serveur statique, depot-alpha, beta, perime, ticket-c) : 11 nœuds, 17 arêtes, console vide.

## Chemins prévus
- web/graphe.mjs, web/vue.mjs, web/style.css, tests/graphe*.test.mjs, .xamxam/**, .claude/HANDOFF-b2a-graphe.md

## Hors périmètre
- Paquets et mouvement (B2b), clic et focus (B3), graphe en portée amont (B7).
