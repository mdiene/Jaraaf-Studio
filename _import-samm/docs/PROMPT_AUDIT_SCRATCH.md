# PROMPT : audit scratch du travail existant (méthode 2.1, trousse 0.3, 22/11/2026)

À lancer dans Claude Code, à la racine du dépôt hôte, après `scratch.ps1 audit`. Lecture seule : le seul fichier que tu écris est `docs/audit/AUDIT_<AAAA-MM-JJ>.md`.

## 1. Mission

Contrôler le travail déjà fait, le faire avancer et préparer des solutions robustes. « Au niveau des meilleures équipes » se mesure ici par des critères binaires vérifiables (section 4), jamais par des adjectifs.

## 2. Entrées

- Le dernier `.scratch/reports/audit-*.json` (faits bruts produits par la trousse).
- `.scratch/scratch.config.json`, `CLAUDE.md`, `docs/learnings/`, `docs/adr/`.
- Les documents du projet : passation, registre des risques et décisions, recette, rapports existants.
- Les décisions du propriétaire : **ne pas les rediscuter**.

## 3. Règles

1. Lecture seule. Aucun commit, aucun push, aucune action sur un service en ligne ni sur la base.
2. Chaque constat a une preuve : `fichier:ligne`, commande et sortie, ou test. Un secret n'est jamais recopié : fichier et ligne seulement.
3. Séparer « constaté » et « analyse ». Aucun chiffre légal sans source officielle datée (règle K2).
4. Toute « meilleure pratique » invoquée cite une source primaire datée, ouverte pendant l'audit, avec son niveau de preuve : A (documentation officielle, étude publiée), B (retour d'expérience d'un éditeur), C (opinion). Sans source ouverte : « à vérifier ».
5. Tu ne lances aucun évaluateur toi-même : ils peuvent solliciter la base locale. Tu t'appuies sur le rapport de la trousse ; s'il manque des résultats, tu le dis.
6. Projet déjà audité : tu produis un **différentiel** avec les audits existants, pas une réécriture.
7. Sobriété : extraits plutôt que fichiers entiers, résumé de 15 lignes au plus dans la réponse finale.

## 4. Grille de contrôle (le niveau visé)

Ces critères découlent des invariants de scratch et des décisions du propriétaire ; ils ne prétendent pas être une norme externe. Réponds OUI, NON ou INCONNU, avec la preuve.

| Axe | Question binaire |
| --- | --- |
| Évaluateur | Chaque vérification a une sortie PASS ou FAIL, rejouable, de durée connue ? |
| Tests protégés | Les tests officiels sont-ils protégés des agents (droits, hook, contrôle du diff) ? |
| Non-régression | Existe-t-il un benchmark figé et rejouable ; les tests instables sont-ils en quarantaine ? |
| Base de données | Les migrations se rejouent-elles depuis la baseline sur une base vide ; les essais tournent-ils en conteneur éphémère ? |
| Sécurité | Aucun secret suivi ; RLS testée pour chaque rôle ; fonctions `security definer` revues ? |
| Domaine (paie) | Propriétés testées : net jamais négatif, calcul idempotent, arrondis conformes à la règle sourcée, période clôturée immuable ? |
| Traçabilité | Les commits citent-ils l'exigence (D-xx, RPR-xx) et le rapport de test ? |
| Décisions | Chaque choix structurant a-t-il un ADR avec la grille non fonctionnelle ? |
| Agents | Définitions présentes, leçons avec preuve, coupe-circuit actif, parallèle limité aux chemins disjoints ? |
| Exploitation | Sauvegarde et restauration testées ; retour arrière possible en une commande ? |
| Documentation | Les documents sont-ils alignés avec le code (écarts listés) ? |
| Spécifications et lots | Les lots récents partent-ils d'une spécification ; leur taille médiane reste-t-elle petite (lignes de production, fichiers) ? |
| Chaîne d'approvisionnement | Fichier de verrouillage présent ; dépendances récentes justifiées ; serveurs MCP sur liste blanche, version figée ? |
| Imposé ou guidé | Les règles sans exception sont-elles imposées (hooks, interdictions, porte) plutôt que seulement écrites dans `CLAUDE.md` ; `CLAUDE.md` reste-t-il sous 200 lignes ? |

## 5. Étapes

1. **Faits** : relis le rapport de la trousse ; confirme ou corrige chaque fait.
2. **Grille** : passe les 14 axes.
3. **Constats** : un identifiant `GAP-xx` par écart, avec preuve, gravité (bloquant, majeur, mineur), correction exacte, agent responsable et vérification binaire de la correction.
4. **Faire avancer** : backlog de lots courts (un changement autonome chacun), ordonnés par gravité puis dépendances. Pour chaque lot : ébauche de spécification (but, critères d'acceptation binaires), agent, chemins touchés (pour repérer ceux qui peuvent tourner en parallèle), vérification binaire, niveau d'autonomie (1 à 4), exigences citées.
5. **Solutions robustes** : pour chaque constat majeur dont la correction n'est pas évidente, une fiche de banc d'essai (question, au moins deux options, critères éliminatoires binaires dont les décisions du propriétaire, essai prévu, grille non fonctionnelle). Tu ne lances pas l'essai.
6. **Leçons candidates** : chaque erreur récurrente constatée devient une leçon candidate au format du gabarit, avec sa preuve. Elles restent dans le rapport ; tu n'écris pas dans `docs/learnings/`.
7. **Questions pour Moussa** : 5 au plus, chacune avec une réponse par défaut.

## 6. Rapport

`docs/audit/AUDIT_<AAAA-MM-JJ>.md`, dans cet ordre : verdict en 5 lignes (prêt ou pas prêt, trois risques principaux) ; faits confirmés ou corrigés ; grille ; constats `GAP-xx` ; backlog de lots ; bancs d'essai proposés ; leçons candidates ; questions ; sources ouvertes, datées.

Puis arrête-toi et attends la validation de Moussa. Les tâches retenues iront dans le fichier Obsidian des tâches (ligne a_faire de l'état Jaraaf, reportée par jaraaf.ps1).
