# SPEC b13b-vue : sessions sur le plan (B13-2)

- Classe du lot : courant ; Type : fonctionnel ; Exigences citées : ROAD-B13, ADR-001, ADR-002
## But
Sur les trois vues du plan : halos et pastille de session, section « Session » du panneau du paquet, colonne de droite. Lecture seule, aucune action nouvelle.
## Critères d'acceptation (binaires, `node --test tests/*.test.mjs`)
- [ ] `fixtures/depot-sessions.json`, vues damier, paquets et carte : chaque paquet porte sa marque (cyan, rouge, ambre, pause hachurée, rien) et une pastille en texte ; à plusieurs sessions : rouge, ambre, cyan, pause.
- [ ] Panneau « Session » : lot, état, verdict et raison, état du HANDOFF, résumé (trois lignes) posé comme texte.
- [ ] Colonne de droite : sessions ouvertes, décisions de Moussa en attente (clic : panneau du paquet), « Reste à faire », ordre conseillé et points à vérifier (bloc `conseil`).
- [ ] Sans bloc `sessions` : rien de surligné, panneau et colonne disent « état de session non relevé » ; sans `conseil` : « conseil non relevé ».
- [ ] Halo pulsé de `--d-halo` (2,2 s), arrêté par `prefers-reduced-motion` et la case « Mouvement » ; la couleur reste.
- [ ] Rendu sans erreur de console sur la fixture.
## Chemins prévus
- web/plan-sessions.mjs
- web/plan-vue.mjs
- web/plan-panneau.mjs
- web/plan.css
- fixtures/depot-sessions.json
- tests/sessions-vue.test.mjs
- tests/sessions-vue-relecture.test.mjs
- web/sessions.mjs
- docs/specs/b13b-vue.md
- .xamxam/sujets/sessions.md
- .claude/HANDOFF-b13b-vue.md
## Hors périmètre
- Écriture des blocs `sessions` et `conseil` (trousse K30c) ; HANDOFF complet.
