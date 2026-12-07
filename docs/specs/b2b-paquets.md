# SPEC b2b-paquets : paquets animés (B2b)

- Classe du lot : courant ; Type : fonctionnel ; Exigences citées : ROAD-B2, ADR-001, ADR-002

## But
Faire circuler les `flux` sur les arêtes du graphe, dans le sens de l'opération (SPEC_SAMM 9.1, 9.2, 9.6).

## Critères d'acceptation (binaires, `node --test tests/*.test.mjs`)
- [ ] Flux -> (arête, couleur) : pass et xamxam #0f9f6e, blocage #e4002b, pwsh #e08a00, info #8a8d93 ; un `blocage` donne des paquets rouges sur la bonne arête, de `de` vers `vers` ; flux sans arête ignoré.
- [ ] Courbe cubic-bezier(0.22, 1, 0.36, 1), traînée de trois points (t, t-0,03, t-0,06), cadence 1,2 s (blocage, 6 px), 1,8 s (pass, xamxam, info), rafale 0,9 s (pwsh), onde de 400 ms à l'arrivée ; moteur `getPointAtLength` en `requestAnimationFrame`.
- [ ] Case « Mouvement » décochée ou `prefers-reduced-motion` : aucune boucle `requestAnimationFrame`, paquets fixes à t = 0,5.
- [ ] `etiquette` rendue en texte ; rendu réel sur les fixtures sans erreur de console.
  Preuve (07/12, navigateur intégré en mouvement réduit) : 4 fixtures de dépôt et amont, console vide, paquets fixes ; moteur lancé à la main : positions changeantes, aucune image après l'arrêt.

## Chemins prévus
- web/paquets.mjs, web/app.mjs, web/index.html, web/style.css, tests/paquets*.test.mjs, docs/specs/b2b-paquets.md, .xamxam/**, .claude/HANDOFF-b2b-paquets.md

## Hors périmètre
- Clic, survol et focus d'un flux (SPEC_SAMM 9.3, bloc B3) ; mémorisation du réglage entre deux chargements.
