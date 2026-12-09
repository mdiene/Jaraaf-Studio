# SPEC b21a-prevol : pré-vol local « au vert » (mission M-20261209-studio-pre-vol-diagnostic, lot-1)

- Classe du lot : courant ; Type : fonctionnel ; Exigences citées : M-20261209-studio-pre-vol-diagnostic, ADR-001, ADR-002
## But
Un indicateur de pré-vol calculé uniquement à partir de l'état lu (`etat-circuit/1`) : vert, ambre ou rouge, avec la raison de chaque voyant. Lecture seule, aucun appel externe, aucune clé, rien sous web/actions/** ni serveur/**.
## Critères d'acceptation (binaires, `node --test tests/*.test.mjs`)
- [ ] `prevol(etat, seuils)` rend trois voyants (relevé Natt, état Git du dépôt, RAM libre) et un `global` ; table d'attendus écrite d'avance dans tests/prevol.test.mjs sur `fixtures/depot-prevol-*.json`.
- [ ] Seuils lus dans une table unique (`web/seuils.mjs`), jamais dans les composants : relevé Natt vert sous 30 s, ambre de 30 s à 60 s, rouge au-delà de 60 s ; RAM libre verte à partir de 6 Go, rouge en dessous ; Git vert si propre, ambre si modifié, rouge si conflit.
- [ ] `global` est vert seulement si les trois voyants sont verts ; sinon la couleur la plus grave et sa raison en clair.
- [ ] Champ absent de l'état : voyant « n/d » (ni vert ni rouge) ; `global` ambre avec la mention « état de pré-vol non relevé ».
- [ ] Aucun nom de modèle versionné, aucune clé ni masque de clé dans web/, tests/ et fixtures/.
- [ ] Texte posé par textContent ; caractères de contrôle et de direction neutralisés ; rendu sans erreur de console sur chaque fixture.
## Chemins prévus
- web/prevol.mjs
- web/prevol.css
- web/seuils.mjs
- fixtures/depot-prevol-vert.json
- fixtures/depot-prevol-ambre.json
- fixtures/depot-prevol-rouge.json
- tests/prevol.test.mjs
- docs/specs/b21a-prevol.md
## Hors périmètre
- Branchement dans la coque (web/app.mjs, web/index.html) : fait au rebase sur b15a-coque, comme pour b15b.
- Coupures de flux (lot-2), mobile 360 px (lot-3), coffre de clés, pings fournisseurs, failover (tranches 2 et 3).
- Champ `fournisseurs` (lot-2).
## Preuves
- Sortie de `node --test tests/*.test.mjs` et capture du composant sur les trois fixtures, à joindre au HANDOFF.
