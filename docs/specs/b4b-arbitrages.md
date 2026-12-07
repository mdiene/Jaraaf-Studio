# SPEC b4b-arbitrages : tickets, OUI tapé et panier (B4, seconde moitié)

- Classe du lot : C ; niveau d'autonomie : 3 ; Type : fonctionnel
- Exigences citées : ROAD-B4, ADR-001, ADR-002, SPEC_SAMM 4 et 9.5
- Validée par : Moussa (fiche B4 validée le 2026-12-07, T-20261207-1247-prop-b4-trace-et-arbitrages)

## But
Liste des tickets de l'état et panier qui produit une ligne `jaraaf.ps1 repondre` par projet.

## Entrées et sorties
- Entrée : `tickets[]` de l'état (donnée non sûre) ; choix, valeur et OUI tapés. Sortie : `panier(entrees)` -> [{projet, ligne}] ; rien n'est exécuté, écrit, envoyé ni gardé hors de la page.

## Invariants et cas limites
- Même contrôle pour une réponse seule et pour le panier (`web/actions/actions.mjs`) : motif ASCII, refus sans échappement ; une entrée refusée refuse le panier.
- Ticket sans options (liste vide) : OUI, NON, DÉFAUT ; `natt.ps1` le marque `valeur_a_donner`, la valeur y est facultative. Options illisibles : DÉFAUT seul. Même ticket deux fois : la dernière réponse.
- Ticket modifié ou disparu à la relecture : retiré du panier, et c'est dit. Saisie modifiée après l'ajout : retiré aussi.
- Classe hors R, S, J : traitée comme C. Un OUI tapé ne vaut que pour son ticket.

## Critères d'acceptation (binaires, `node --test tests/*.test.mjs` et rendu réel)
- [ ] Panier de deux projets : deux lignes exactes `jaraaf.ps1 repondre -Projet <p> -Source samm -Reponse "<id> : <r> ; <id2> : <r2>"`.
- [ ] Option hors ticket refusée ; C sans `OUI` exact refusé ; guillemet, `;`, `$`, retour à la ligne dans une valeur refusés ; ticket sans options : OUI, NON, DÉFAUT admis.
- [ ] Interface : chaque ticket montre ses options telles qu'écrites plus DÉFAUT ; « valeur à donner » signalée ; champ OUI pour un C ; texte par `textContent`.
- [ ] La saisie survit à la relecture de 5 s ; un ticket modifié ou disparu quitte le panier.
- [ ] Choix : flash de bordure ; panier : compteur à impulsion ; coupés en mouvement réduit.

## Chemins prévus
- web/actions/actions.mjs, web/arbitrages.mjs, web/arbitrages.css, web/panneaux.mjs, web/vue.mjs, web/index.html, tests/arbitrages.test.mjs, tests/arbitrages-relecture.test.mjs, tests/arbitrages-affichage.test.mjs, tests/arbitrages-libre.test.mjs, docs/specs/b4b-arbitrages.md, .xamxam/sujets/arbitrages.md, .claude/HANDOFF-b4b-arbitrages.md

## Hors périmètre
- `POST /action` (Sàmm non livré) ; « Envoyer au contexte » (B8) ; tickets de plusieurs projets dans une même page (B7) ; `-Source samm` côté trousse (K28c).
