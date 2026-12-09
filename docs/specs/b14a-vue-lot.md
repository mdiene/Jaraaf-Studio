# SPEC b14a-vue-lot : Vue du lot (bandeau, circuit, tickets, onglets HANDOFF et Porte)

- Classe du lot : courant ; niveau d'autonomie : 2 ; criticité du projet : 2
- Type : fonctionnel
- Exigences citées : ROAD-B14 (fiche I-20261209-1022-b14)

## But
Un écran par lot, ouvert par « Vue du lot » du panneau de paquet : bandeau, circuit de 8 étapes avec halo, tableau des tickets, onglets HANDOFF et Porte, commandes à copier.

## Critères d'acceptation (binaires)
- [x] `node --test tests/vue-lot.test.mjs` : sur fixtures/depot-vue-lot.json (lot C bloqué à la décision), le halo est sur l'étape « Décisions de Moussa » ; sur un lot en échec de porte, sur « Porte » ; sans bloc d'étapes : repli « non relevé »
- [x] même test : un ticket du lot renvoie à l'étape qui le cite, sinon à « Décisions de Moussa »
- [x] même test : le HANDOFF (`sessions[].resume`) est rendu comme texte (`<b>` non interprété) ; sans session : « état de session non relevé »
- [x] même test : les commandes sont égales à la table d'attendus (gate seule ; pause et renvoi absents de la liste fermée : non proposés) ; aucun bouton de fusion
- [x] `node --test tests/*.test.mjs` : vert ; contrôle Edge sans tête : 0 erreur de console (preuve : docs/specs/b14a-vue-lot-preuve.md ; DevTools, 0 erreur, capture .scratch/reports/captures/b14a-vue-lot.png ; halo sur « Décisions de Moussa », HANDOFF en texte, commande gate)

## Chemins prévus
web/vue-lot.mjs, web/vue-lot.css, web/plan-panneau.mjs, web/style.css (import), fixtures/depot-vue-lot.json, tests/vue-lot.test.mjs

## Hors périmètre
Journal filtrable (b14b, source serveur, chemin C), rail (B15), pause et renvoi (absents de web/actions).
