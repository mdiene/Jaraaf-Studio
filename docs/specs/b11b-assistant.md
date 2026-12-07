# SPEC b11b-assistant : assistant « Nouveau projet » en 7 étapes (B11b)

- Classe du lot : S ; Type : fonctionnel ; exigences : ROAD-B11, ADR-001, ADR-002
- But : bouton « Nouveau projet » ouvrant un dialogue natif ; étape 1 formulaire, étapes 2 à 7 textes à copier tirés de web/actions/nouveau-projet.mjs et niveau tiré de web/actions/autorisations.json.

## Critères d'acceptation (`node --test tests/*.test.mjs`)
- [ ] Formulaire invalide : message à côté du champ fautif, `aria-invalid`, aucune étape suivante ; table illisible : message, aucune étape.
- [ ] Saisie valide : 7 étapes ; chaque étape montre le libellé de la table ; les seuls boutons sont Fermer, Précédent, Suivant ou Terminer, et Copier : aucun bouton d'exécution.
- [ ] Textes écrits par `textContent` ; seule requête : `actions/autorisations.json`, même origine ; aucun code de niveau dans l'écran ; aucune animation.

## Chemins
- web/assistant.mjs, web/assistant.css, web/app.mjs, web/style.css, tests/assistant.test.mjs, tests/assistant-relecture.test.mjs, docs/specs/b11b-assistant.md, .xamxam/sujets/nouveau-projet.md, .claude/HANDOFF-b11b-assistant.md
