# SPEC design-theme : thème au niveau des maquettes

- Classe du lot : courant ; Type : fonctionnel ; Exigences citées : ROAD-B2, ADR-001, SPEC_SAMM 9

## But
Habiller l'interface comme les maquettes sans toucher à la logique, par un thème importé dans `style.css` (après la fusion de B3b, accord de Jaraaf du 07/12).

## Critères d'acceptation (binaires)
- [ ] `web/theme/jetons.css` porte couleurs d'état, halos, transitions et typographie ; `web/theme/theme.css` l'importe et habille les vues existantes et les panneaux de B3b, sans requête hors même origine ; `web/style.css` importe le thème et place son apparence d'origine dans `@layer socle`, ses règles de comportement restant hors couche.
- [ ] Tout texte à 4,5:1 au moins (table de `docs/design/THEME.md`) ; `prefers-reduced-motion` coupe animations et transitions.
  Preuve : `web/style.css`, avant-dernière ligne, hors couche : `@media (prefers-reduced-motion: reduce) { *, *::before { animation: none !important; transition: none !important; } }` (les transitions du thème sont sur des éléments) ; vérifiée par `tests/interaction.test.mjs:71`.
- [ ] `pwsh -File scripts\captures.ps1` sert sur 127.0.0.1 une copie temporaire, produit une image par fixture dans `.scratch\reports\captures` avec `INDEX.md`, sans modifier le dépôt ; captures avant et après prises.
  Preuve (07/12, `.scratch\reports\captures`, hors dépôt ; code 0) : avant `20261207-1557-<vue>.png` (main), après `20261207-1558-<vue>.png` pour amont, depot-alpha, depot-beta, depot-perime, depot-ticket-c, depot-alpha-focus-porte, depot-ticket-c-focus-jaraaf ; une ligne par image dans `INDEX.md`. La vue avec clic et `-Racine`, `-Lot`, `-Sortie` servent à montrer l'écran d'un autre lot.
- [ ] `node --test tests/*.test.mjs` vert.

## Chemins prévus
- web/theme/**, web/style.css, docs/design/**, scripts/captures.ps1, docs/specs/design-theme.md, .xamxam/**, .claude/HANDOFF-design-theme.md

## Hors périmètre
- `web/index.html` ; zoom Équipe, assistant et plan (B10, B11, B12, B13) : leurs jetons sont prêts, pas leurs écrans.
