# HANDOFF : spécifications des lots 2 et 3 (10/12/2026), mission M-20261209-studio-pre-vol-diagnostic
statut_fin: FAIT ; session lancée par Jaraaf (classe J, option A de Moussa : « Jaraaf l'écrit sur main à partir de la fiche de mission ») ; aucun code, aucun test, aucun push.
Destination prévue : `jaraaf-studio\.claude\HANDOFF-specs-b21b-b21c.md` ; écriture refusée à cette session (dossier .claude), à recopier par la session propriétaire.

## Commits sur main (locaux, non poussés)
- 9857bfa docs(spec): lot b21b-coupures : `docs/specs/b21b-coupures.md`
- 8049bf2 docs(spec): lot b21c-mobile : `docs/specs/b21c-mobile.md`
- 301c8de docs(spec): lot b21c-mobile, 5 onglets confirmés

## Décisions prises dans la session
- b21b : classe courante ; causes de coupure `reseau`, `lecture`, `sans_battement` (`genere` de plus de 15 s) ; seuil de 15 s dans `SEUILS_COUPURE` (export séparé, car `tests/prevol.test.mjs` fige `SEUILS`) ; forme `fournisseurs: [{nom, statut, diagnostic?, retry_apres?}]` ; aucun test modifié ; reprise du point (1) du lot 1 (relevé Natt rouge arrondi vers le haut au dixième) ; point (2), le branchement, hors périmètre avec `bloque_sur: b15a-coque`.
- b21c : classe courante ; reprend le branchement de pré-vol, coupure et fournisseurs dans la coque ; ne démarre que si b15a-coque et b21b-coupures sont fusionnés ; 5 onglets Accueil, Circuit, Plan, Lots, Plus (confirmé : « Oui, garder ») ; carte d'urgence C = lignes C de l'accueil ; circuit compact = acteurs actifs sous 760 px ; ordre de coupe fixé.

## Points ouverts
- La fiche `jaraaf\jaraaf-studio\missions\M-20261209-studio-pre-vol-diagnostic.md` porte encore « brouillon, non signée » ; les specs disent le 15 s validé par Moussa : vérifier la signature.
- `lot/b15a-coque` n'est pas fusionné (coupe-circuit de relecture, T-20261209-1610) : il bloque le branchement et tout le lot 3.
- Ticket J pour le schéma `etat-circuit.schema.json` (`fournisseurs`, `prevol`) : à émettre par la session de code de b21b.
- `.claude/HANDOFF.md` et `.xamxam/xamxam.json` restent modifiés par la session de mise à niveau 0.29 : pas touchés ici ; Moussa les committe.

## Reboot (3 actions)
1. `git log --oneline -5 main` : les trois commits ci-dessus sont présents.
2. Lire `docs/specs/b21b-coupures.md` puis `docs/specs/b21c-mobile.md`.
3. `git merge-base --is-ancestor lot/b15a-coque main` : dit si le lot 3 peut partir.

## Prochaine action
Moussa pousse main (les deux specs), puis Jaraaf lance la session de code de b21b-coupures (cloud Linux), sur `origin/main` à jour.
