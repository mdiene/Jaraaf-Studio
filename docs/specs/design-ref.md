# SPEC design-ref : Studio comparé aux maquettes de référence

- Classe du lot : courant ; Type : fonctionnel ; Exigences citées : ROAD-B2, ADR-001

## But
Capturer les maquettes HTML de référence à chaque série, rapprocher le thème, consigner les écarts restants.

## Critères d'acceptation (binaires)
- [ ] `pwsh -File scripts\captures.ps1` capture aussi chaque `*.html` du dossier de références (lecture seule, copie temporaire) en `ref-<date>-<nom>.png`, sans aucune résolution de nom hors 127.0.0.1.
  Preuve (07/12, `.scratch\reports\captures`, code 0) : `ref-20261207-1634-maquette-circuit.png`, `-lot`, `-plan`, avec les vues `20261207-1634-*`.
- [ ] Logo, pastilles de 30 px, nœud choisi en cyan à halo, halo de blocage et menu repris de la référence circuit dans `web/theme/**`, sans donnée de maquette ni `dc-mini.js` ; focus clavier toujours distinct.
- [ ] `docs/design/THEME.md` donne les écarts restants, une ligne par vue.
- [ ] `node --test tests/*.test.mjs` vert.

## Chemins prévus
- web/theme/**, docs/design/**, scripts/captures.ps1, docs/specs/design-ref.md, .xamxam/**, .claude/HANDOFF-design-ref.md

## Hors périmètre
- Écrans absents de Studio (plan, vue du lot, zoom Équipe, assistant, onglets de projets, trace) : lots B4 à B13.
