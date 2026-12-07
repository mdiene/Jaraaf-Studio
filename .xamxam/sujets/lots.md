# lots
État, pièges, liens. 80 lignes au plus. Citer le lot, le rapport ou la migration qui fait foi, sans recopier compteur ni statut.
- 2026-12-07 : web/lots.mjs : vue lots posée après #racine par app.mjs (installerLots), colonne = étape courante comme natt.ps1, merged = Fusionné ; badge seulement si relecture_perimee === true.
- 2026-12-07 : web/tiroir.mjs (B6) : tiroir ouvert depuis web/lots.mjs sans toucher app.mjs ni index.html ; ticket lié = tickets[].lot ou etapes[].ticket ; contenu refait seulement s'il change, cascade à l'ouverture ; la CSP refuse l'attribut style (utiliser style.setProperty).
