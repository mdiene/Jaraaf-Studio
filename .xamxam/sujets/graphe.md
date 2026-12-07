# graphe
État, pièges, liens. 80 lignes au plus. Citer le lot, le rapport ou la migration qui fait foi, sans recopier compteur ni statut.
- 2026-12-07 : web/graphe.mjs : topologie du brief (ids Natt m,j,s,g,x,o,a,sk) ; seul l'état vient de acteurs ; arete(de,vers) donne l'arête et le sens.
- 2026-12-07 : web/paquets.mjs : flux -> paquets (CADENCE porte les couleurs) ; app.mjs recrée le SVG toutes les 5 s, la phase vient de l'horloge : aucun saut.
- 2026-12-07 : web/interaction.mjs : app.mjs appelle avantRendu() puis rafraichir() ; zones cliquables reposées à chaque SVG neuf ; menu refait seulement si ses entrées changent (la saisie survit).
- 2026-12-07 : B10a : web/zoom.mjs zoome dans un nœud ; un nœud zoomable de plus = une entrée de FENETRES (titre, lignes).
- 2026-12-07 : web/panneaux.mjs : la ligne préparée du menu ne vit qu'avec son entrée (origine) ; saisie, nœud ou ticket changé : effacée (tests/retouches.test.mjs).
