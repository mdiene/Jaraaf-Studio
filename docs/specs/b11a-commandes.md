# SPEC b11a-commandes : table des autorisations et commandes d'un nouveau projet (B11a)

- Classe du lot : C ; niveau d'autonomie : 3 ; Type : fonctionnel
- Exigences citées : ROAD-B11, ADR-001, ADR-002, SPEC_SAMM section 4, noyau de la trousse (lecture seule)
- Validée par : Moussa (fiche B11 validée le 2026-12-07, T-20261207-1247-prop-b11-nouveau-projet-pas-a-pas)

## But
Un module pur `web/actions/nouveau-projet.mjs` (contrôle de la saisie, textes à copier des 7 étapes) et la table unique `web/actions/autorisations.json` (qui a le droit d'exécuter chaque étape).

## Entrées et sorties
- Entrée : saisie {nom, dossier, alias, criticite, cheminsC, depot, finalite}, donnée non sûre ; la table lue.
- Sortie : `erreurs(saisie)` -> {champ: message} ; `etapes(saisie, table)` -> 7 étapes {n, titre, niveau, libelle, blocs: [{ou, texte}]}, ou une erreur. Rien n'est exécuté, écrit ni envoyé.

## Invariants et cas limites
- Saisie refusée, jamais échappée : aucun guillemet (droit ou typographique), `;`, `|`, `&`, `$`, accent grave, `<`, `>`, retour à la ligne, tiret en tête, `..`.
- `dossier` sous `C:\IT-Mozaic\` ; `nom` et `alias` : motifs de l'outil de création ; `criticite` 1, 2 ou 3 ; `depot` au format compte/nom (obligatoire : étapes 3 et 7).
- Une ligne que le noyau de la trousse refuse aux sessions n'est que dans une étape de niveau `moussa`. Étape 3 (dépôt distant) : `moussa`, car le noyau la refuse à Jaraaf (écart au brief, ticket T-20261207-1930-b11a-etape-3).
- Cet invariant porte sur les gabarits : un nom saisi tel qu'un hébergeur peut tomber sous une règle du noyau (faux positif sans effet, rien n'est exécuté).
- Étape absente de la table ou niveau inconnu : erreur (aucune étape rendue). Aucun niveau n'a de bouton d'exécution tant que Sàmm M4 n'est pas livré.

## Critères d'acceptation (binaires, `node --test tests/*.test.mjs`)
- [ ] Table d'attendus : les textes des 7 étapes sont identiques, caractère pour caractère.
- [ ] Criticité hors 1 à 3, dossier hors `C:\IT-Mozaic\`, guillemet ou `;` dans un nom, et chaque valeur piégée de chaque champ : erreur sur ce champ, et `etapes` refuse.
- [ ] Étapes 2, 3 et 7 : niveau `moussa` ; le niveau affiché vient de la table passée en argument, aucun niveau écrit dans le module.
- [ ] Alignement lu sur `noyau.json` : toute étape dont un texte tombe sous une règle du noyau est `moussa` ; le niveau `samm` n'a que des verbes de la liste fermée.

## Chemins prévus
- web/actions/autorisations.json, web/actions/nouveau-projet.mjs, tests/autorisations.test.mjs, tests/autorisations-relecture.test.mjs, docs/specs/b11a-commandes.md, .xamxam/sujets/nouveau-projet.md, .claude/HANDOFF-b11a-commandes.md

## Hors périmètre
- Assistant et messages à côté des champs (B11b) ; `POST /action` et boutons « Exécuter via Sàmm » / « Envoyer à Jaraaf » (Sàmm M4 non livré) ; `actions.mjs` inchangé.
