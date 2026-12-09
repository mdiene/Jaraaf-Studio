# SPEC <lot> : <titre>

<!-- Lot de classe C (paie, moteur comptable, clôture, RLS, migration, pont de paie, sécurité, ADR accepté) : toutes les sections, 30 lignes au plus.
     Lot courant (interface, CRUD simple) : 10 lignes suffisent (But, Critères d'acceptation, Chemins prévus ; supprimer les autres sections).
     Chaque critère d'acceptation devient un test ou un contrôle. Lot C : au moins un critère « - [ ] » ; la relecture (scratch.ps1 review)
     les vérifie un à un et la file refuse un lot C dont la relecture n'a pas « criteres: n/n » (0.12, K14b). -->

- Classe du lot : C | courant ; niveau d'autonomie : 1 | 2 | 3 | 4 ; criticité du projet : 1 | 2 | 3
- Type : fonctionnel | refacto | mecanique | harnais   (refacto : aucun test ajouté ni modifié ; mecanique : exempté des seuils de taille ; harnais : premier lot de tests d'un projet de niveau 3 sans vérification de tests)
- Exigences citées : D-xx, RPR-xx, GAP-xx
- Validée par : orchestrateur | Moussa (obligatoire si invariant métier touché ou niveau 3-4), le AAAA-MM-JJ

## But
Une phrase.

## Entrées et sorties
- Entrée :
- Sortie :

## Invariants métier concernés
- (ex. net jamais négatif ; débit = crédit ; aucun accès entre locataires)

## Cas limites
-

## Critères d'acceptation (binaires)
- [ ] commande ou test : résultat attendu
- [ ]

## Chemins prévus
- (les chemins hors de cette liste déclenchent une question)

## Tests modifiés
- (tests existants que ce lot modifie ou supprime, un chemin par ligne avec la raison ; en général aucun : ajouter un nouveau fichier de test)

## Hors périmètre
-
