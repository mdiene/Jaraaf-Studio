# SPEC b10a-zoom : zoom aller-retour dans la carte Équipe (B10, première moitié)

- Classe du lot : courant ; Type : fonctionnel ; Exigences citées : ROAD-B10, ADR-001, ADR-002

## But
Cliquer la carte Équipe zoome dans le graphe et ouvre la fenêtre des agents déclarés ; « Circuit » ou Échap revient.

## Critères d'acceptation (binaires, `node --test tests/*.test.mjs` et rendu réel)
- [ ] Clic, Entrée ou Espace sur la carte Équipe : graphe `scale(2.6)` et fondu en `--d-fondu`, fenêtre de `scale(.32)` à 1 en `--d-zoom` avec `--courbe-impulsion`, depuis le centre de la carte (sous 780 px : fondu sans agrandir le graphe, pour ne pas faire défiler) ; une carte par agent de `AGENTS`, cascade `--d-cascade`.
- [ ] Retour par le bouton « Circuit » du fil d'Ariane ou Échap, transition inverse, focus rendu à la carte Équipe.
- [ ] La vue masquée est en `visibility: hidden` et `aria-hidden="true"` ; aller-retour sans saut de mise en page ; la fenêtre ouverte survit à la relecture de 5 s ; elle se ferme s'il n'y a plus de graphe.
- [ ] Mouvement réduit ou case « Mouvement » décochée : bascule sans animation.
- [ ] Mécanique réutilisable : un nœud zoomable de plus est une entrée de `FENETRES` ; rien sous `web/actions/`.

## Chemins prévus
- web/zoom.mjs, web/app.mjs, web/panneaux.mjs, web/style.css, web/theme/theme.css, tests/zoom.test.mjs, scripts/captures.ps1, docs/specs/b10a-zoom.md, .xamxam/**, .claude/HANDOFF-b10a-zoom.md

## Hors périmètre
- B10b : état, travail, skills, périmètre des agents, inspecteur et actions. Fenêtres Porte et Xamxam.
