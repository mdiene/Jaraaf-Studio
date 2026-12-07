# SPEC b13a-sessions : calcul des sessions (B13-1)

- Classe du lot : courant ; Type : fonctionnel ; Exigences citées : ROAD-B13, ADR-001, ADR-002
## But
Module pur `web/sessions.mjs` : du bloc `sessions` d'`etat-circuit.json` (fiche trousse K30c) au halo, verdict, raison, état du HANDOFF et résumé.
## Critères d'acceptation (binaires, `node --test tests/*.test.mjs`)
- [ ] Fixture `fixtures/depot-sessions.json` (5 cas) : halo cyan (active), rouge (attend une décision), ambre (état inconnu), hachures sans halo (pause), rien (fermée).
- [ ] « Peut être fermée » seulement si `fermable` vrai, HANDOFF à jour et état `active` ou `pause` ; sinon « Ne pas fermer » avec une raison ; session fermée : aucun verdict.
- [ ] HANDOFF : à jour, à relire, périmé, absent ; autre valeur : inconnu.
- [ ] Résumé : trois lignes au plus, texte brut (balisage gardé tel quel, jamais de HTML produit), caractères de contrôle et de direction retirés.
- [ ] Sans bloc `sessions` (ou mal typé) : « état de session non relevé », rien de surligné ; aucune requête ni écriture ; le validateur de fixtures n'est pas modifié.
## Chemins prévus
- web/sessions.mjs
- fixtures/depot-sessions.json
- tests/sessions.test.mjs
- docs/specs/b13a-sessions.md
- .xamxam/sujets/sessions.md
- .claude/HANDOFF-b13a-sessions.md
## Hors périmètre
- Halos dessinés, panneau Session, colonne de droite, reduced-motion (B13-2, après la fusion de B12).
