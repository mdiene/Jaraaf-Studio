# SPEC b14b-journal : journal filtrable (W4), partie sans serveur

- Classe du lot : courant ; niveau d'autonomie : 2 ; criticité du projet : 2
- Type : fonctionnel
- Exigences citées : ROAD-B14 (fiche I-20261209-1022-b14, complément du 09/12)
- Partie mise de côté : source serveur (serveur/**, chemin C), ticket T-20261209-1745-b14b-source-journal

## But
Composant `web/journal.mjs` : liste d'événements {date, projet, lot, agent, nature, texte} filtrable sur quatre axes ; la trace B4 fournit des événements de nature FAIL, PASS, C, INFO ; onglet Journal de la vue du lot préfiltré sur le lot.

## Critères d'acceptation (binaires)
- [x] `node --test tests/journal.test.mjs` : sur tests/journal-evenements.json (hors fixtures/ : le contrôle de forme y impose le schéma etat-circuit), `filtrer` rend les identifiants de la table d'attendus pour chacun des quatre axes seuls et pour une combinaison ; sans critère, tout, du plus récent au plus ancien
- [x] même test : `valeurs` rend les choix triés et sans doublon de chaque axe ; un événement sans champ vaut « n/d »
- [x] même test : `depuisTrace` convertit les sorties de `changements` (web/trace.mjs) en événements de nature = étiquette ; le texte `<b>` reste du texte
- [x] même test : sans bloc `journal` dans l'état, la vue du lot dit « journal non relevé »
- [x] `node --test tests/*.test.mjs` : vert ; contrôle navigateur : 0 erreur de console (preuve : docs/specs/b14b-journal-preuve.md)

## Chemins prévus
web/journal.mjs, web/journal.css, web/vue-lot.mjs, web/style.css (import), tests/journal-evenements.json (hors fixtures/ : le contrôle de forme y impose le schéma etat-circuit), tests/journal.test.mjs

## Hors périmètre
Source serveur (serveur/**, web/actions/**) : décision C en attente ; rail (B15).
