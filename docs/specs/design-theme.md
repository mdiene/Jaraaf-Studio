# SPEC design-theme : thème au niveau des maquettes

- Classe du lot : courant ; Type : fonctionnel ; Exigences citées : ROAD-B2, ADR-001, SPEC_SAMM 9

## But
Habiller l'interface comme les maquettes sans toucher à la logique, par une feuille chargée après `style.css`.

## Critères d'acceptation (binaires)
- [ ] `web/theme/jetons.css` porte couleurs d'état, halos, transitions et typographie ; `web/theme/theme.css` l'importe et habille les vues existantes et les panneaux de B3b, sans requête hors même origine.
- [ ] Tout texte à 4,5:1 au moins (table de `docs/design/THEME.md`) ; `prefers-reduced-motion` coupe animations et transitions.
- [ ] `pwsh -File scripts\captures.ps1 [-Theme]` sert sur 127.0.0.1 une copie temporaire, produit une image par fixture dans `.scratch\reports\captures` avec `INDEX.md`, sans modifier le dépôt ; captures avant et après prises.
  Preuve (07/12, `.scratch\reports\captures`, hors dépôt ; code 0) : avant `20261207-1541-<vue>.png`, après `20261207-1550-<vue>-theme.png` pour amont, depot-alpha, depot-beta, depot-perime, depot-ticket-c ; interaction B3b `20261207-1545-depot-alpha-focus-porte(-theme).png` ; une ligne par image dans `INDEX.md`. La vue avec clic et `-Racine`, `-Lot`, `-Sortie` servent à montrer l'écran d'un autre lot.
- [ ] `node --test tests/*.test.mjs` vert.

## Chemins prévus
- web/theme/**, docs/design/**, scripts/captures.ps1, docs/specs/design-theme.md, .xamxam/**, .claude/HANDOFF-design-theme.md

## Hors périmètre
- Branchement du thème dans `web/index.html` (ticket, lot propriétaire) ; zoom Équipe, assistant et plan (B10, B11, B12, B13) : leurs jetons sont prêts, pas leurs écrans.
