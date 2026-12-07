# SPEC b6-tiroir : tiroir du lot (lecture seule)

- Classe du lot : courant ; Type : fonctionnel ; Exigences citées : ROAD-B6, SPEC_SAMM 9.4, ADR-001, ADR-002

## But
Cliquer une carte de la vue lots ouvre un tiroir latéral : cases par étape, preuves (chemins en texte), tickets liés.
Ticket lié : `tickets[].lot` égal au nom du lot, ou `id` cité par une étape (`etapes[].ticket`).

## Critères d'acceptation (binaires, `node --test tests/*.test.mjs` et rendu réel)
- [ ] Lot -> chaque case avec son état (✓ / ✗), son texte et sa preuve (`n/d` si vide) ; tickets liés (id, classe, question, options, défaut) ou « Aucun ticket ».
- [ ] Carte activable à la souris et au clavier ; fermeture par bouton ou Échap, focus rendu à la carte ; le tiroir reste ouvert à la relecture, se ferme si le lot disparaît.
- [ ] Ouverture `grid-template-rows` 0fr → 1fr en `--d-tiroir` (240 ms), coches en cascade 30 ms par ligne, rejouées à l'ouverture seulement ; aucune animation en mouvement réduit.
- [ ] Texte par `textContent` ; aucune requête ni lien ajouté (preuves non cliquables) ; la page n'écrit rien.

## Chemins prévus
- web/tiroir.mjs, web/lots.mjs, web/lots.css, scripts/captures.ps1, tests/tiroir.test.mjs, tests/tiroir-relecture.test.mjs, tests/tiroir-direction.test.mjs, docs/specs/b6-tiroir.md, .xamxam/sujets/lots.md, .claude/HANDOFF-b6-tiroir.md

## Hors périmètre
- HANDOFF et fichiers modifiés (`GET /lot`, côté Sàmm) ; fichiers des lots b4b-arbitrages et b7-projets.
