# Guide d'adaptation de scratch à un projet (méthode 2.1, trousse 0.3, 22/11/2026)

La méthode ne change pas d'un projet à l'autre ; seul le **profil du projet** change. Ce guide dit comment le remplir, pour les projets en cours et à venir. Le profil vit dans `.scratch/host-profile.md` (gabarit fourni) et alimente `scratch.config.json`.

## 1. Les six questions du profil

1. **Criticité** : que coûte une erreur qui passe ? (section 2)
2. **Piles** : quels langages, quelles bases, quelles interfaces ? (section 3)
3. **Vérifications** : quelle commande rapide pour la boucle interne, quelles commandes complètes pour la porte ? Chacune doit rendre PASS ou FAIL.
4. **Chemins protégés** : tests officiels, scripts de vérification, migrations déjà appliquées, configuration, secrets.
5. **Invariants métier** : les propriétés qui ne doivent jamais être fausses (section 4).
6. **Décisions du propriétaire** : ce qui ne se rediscute pas.

Une question sans réponse reste ouverte dans le profil ; on ne l'invente pas.

## 2. Criticité et ce qu'elle règle

| Niveau | Signes | Exemples (à confirmer projet par projet) |
| --- | --- | --- |
| 1, prototype | Jetable, aucune donnée réelle, aucun utilisateur | Maquette, essai de bibliothèque |
| 2, produit standard | Utilisateurs réels, pas d'argent ni de données sensibles | Outil interne, Mozaic Scheduler en local |
| 3, système critique | Argent, paie, fiscalité, données personnelles, droits d'accès, multi-locataire, déploiement en ligne | SOMA-RH et Salya (paie), comptabilité, REPLIKA si le service gère des données clients |

L'IA propose le niveau avec ses preuves ; Moussa valide ; l'IA peut le relever, jamais l'abaisser.

| Réglage | Niveau 1 | Niveau 2 | Niveau 3 |
| --- | --- | --- | --- |
| Spécification validée par Moussa | non | si invariant métier touché | oui |
| Bac à sable | worktree | worktree et conteneur | worktree, conteneur et base clonée |
| Confirmations avant validation d'une leçon | 1 | 2 | 2, et promotion par Moussa |
| Revue à contexte vierge | facultative | au-delà du seuil de taille | toujours |
| Traçabilité des commits | non | non | exigence et rapport de test cités |
| ADR | non | choix structurants | systématique |
| Modèle de l'exécutant (configuration) | intermédiaire | intermédiaire | fort |

Le socle reste identique à tous les niveaux : preuve des leçons, séparation des pouvoirs, aucun secret en mémoire, décisions du propriétaire, promotion par Moussa, coupe-circuit, aucun push.

## 3. Adaptateurs par pile

| Pile | Vérification rapide (boucle interne) | Vérifications complètes (porte) | Chemins protégés typiques |
| --- | --- | --- | --- |
| TypeScript, Next.js, React | `tsc --noEmit` ciblé, tests du module touché | typage, lint, build, tests unitaires, Playwright ou capture d'écran | `**/*.test.ts`, `e2e/`, configuration de build |
| Node, API | tests du module | tests, lint, tests de contrat | `tests/` |
| PostgreSQL, Supabase | pgTAP du fichier touché sur base éphémère | migrations rejouées depuis la baseline, pgTAP complet, tests RLS par rôle et locataire | `supabase/tests/`, `db/tests/`, migrations déjà appliquées |
| Python | `pytest` ciblé | `pytest`, typage (`mypy` ou équivalent), lint | `tests/` |
| PowerShell | Pester ciblé ou `Invoke-ScriptAnalyzer` | Pester complet, analyse statique | `tests/`, scripts de vérification |
| Modèle financier, tableur | recalcul et contrôles d'équilibre | contrôles de bouclage (bilan, trésorerie), écarts par rapport à la référence | onglet de référence, hypothèses validées |
| Documents, sites statiques | vérification des liens, orthographe | rendu, liens, accessibilité | gabarits validés |

Pour toutes les piles : scanner de secrets au commit et à la porte (Betterleaks ou Gitleaks, choisi par banc d'essai).

**Projet sans vérification déterministe possible** (texte libre, design, stratégie) : scratch n'apprend pas seul. Il enregistre seulement les corrections de Moussa comme leçons candidates, et propose d'abord d'écrire un critère de réussite vérifiable.

## 4. Catalogue d'invariants métier (à tester par propriétés)

- **Paie** : net = brut − retenues ; net jamais négatif (D-30) ; plafonds et taux lus dans une table sourcée, jamais codés en dur ; arrondi conforme à la règle sourcée ; calcul idempotent ; période clôturée immuable ; prorata d'entrée et de sortie (D-56).
- **Comptabilité** : débit = crédit pour chaque écriture ; balance équilibrée ; exercice clôturé immuable ; numérotation continue des pièces ; lettrage cohérent.
- **Multi-locataire** : aucun locataire ne lit ni n'écrit les données d'un autre, pour chaque rôle et chaque table.
- **Droits** : chaque action protégée est refusée au rôle non autorisé.
- **Argent et paiement** : montants en entiers ou décimaux exacts, jamais en flottants ; aucune double exécution d'un paiement.
- **Modèle financier** : sources = emplois ; trésorerie de clôture = ouverture + flux.

Chaque invariant retenu devient un test de propriété (couche imposée), pas une phrase dans `CLAUDE.md`.

## 5. Deux parcours

**Nouveau projet**
0. La commande d'abord (Moussa, 0.20) : `pwsh -File C:\IT-Mozaic\scratch-kit\outils\nouveau-projet.ps1 -Nom <nom> -Chemin <dossier> -Criticality <1|2|3> [-Finalite "<texte>"] [-Alias <nom court>] [-CheminsC <motif>,<motif>] [-Setup "npm ci"]`. Elle fait les points 2 à 3 ci-dessous (dépôt, `init`, `maj-depot.ps1`), déclare le projet à Jaraaf et affiche les commandes de démarrage. Les étapes manuelles suivent, pour comprendre ou reprendre après un échec.
1. Profil et criticité.
2. Squelette vérifiable d'abord : dépôt, commande rapide, commande complète, scanner de secrets, un test qui passe. Aucune fonctionnalité avant que la porte fonctionne.
3. `scratch.ps1 init`, puis `validate`.
4. Premières spécifications courtes, puis lots.

**Projet existant**
1. `scratch.ps1 audit` puis `PROMPT_AUDIT_SCRATCH.md` : faits, grille, constats GAP-xx, backlog.
2. Profil à partir de l'audit ; benchmark figé à partir des tests existants (les tests instables vont en quarantaine).
3. `init`, `validate`.
4. Lots tirés du backlog, du plus grave au moins grave, un par session.

## 6. Déploiement en une commande

```powershell
pwsh -File C:\IT-Mozaic\scratch-kit\scratch.ps1 init -HostRepo <dépôt> -Mode single -Criticality <1|2|3>
```

Puis : fusionner `.claude/settings.scratch.json` dans `.claude/settings.json`, compléter `.scratch/host-profile.md`, remplir les `{{...}}` restants, faire valider la criticité par Moussa, `seal`, `validate`.

## 7. Projets du Groupe : point de départ proposé

| Projet | Criticité proposée | Parcours | Remarque |
| --- | --- | --- | --- |
| SOMA-RH, Salya (paie) | 3 | existant | pilote ; base simulée à 200 salariés |
| Comptabilité (`salya-compta`) | 3 | nouveau | squelette vérifiable avant tout écran ; profil `profiles/salya-compta.json` (déployé sur une copie le 22/11 : `init -HostProfile salya-compta`, aucune commande de vérification tant que le squelette n'existe pas, donc porte rouge volontaire) |
| REPLIKA | 2 ou 3 | à auditer | 3 dès qu'il porte des données clients ou des paiements |
| MOZAIS, KAPITAL | à classer | à auditer | aucune information technique ici |
| Mozaic Scheduler | 2 | existant | local, sans authentification : écoute sur 127.0.0.1 seulement |
| Modèles financiers et business plans | 2 | piste tableur | contrôles de bouclage comme vérifications |

Ces niveaux sont des propositions : chaque audit de phase 0 les confirme ou les corrige.

## Natt (0.21)

- `etat-circuit.json` est écrit après chaque passe de Jaraaf : un par projet (`jaraaf\<projet>\`) et un résumé amont (`jaraaf\`). Rien n'est écrit dans les dépôts.
- À la demande : `tabax.ps1 natt -HostRepo <dépôt déclaré>` ou `tabax.ps1 natt -Scope amont` ; côté Jaraaf : `jaraaf.ps1 natt`.
- Il ne porte que des identifiants, des statuts, des chemins relatifs et des textes de tickets masqués. Une page l'affiche sans rien recalculer.
- Une case d'étape est vraie seulement si sa preuve existe (`jaraaf\radar-etapes.json`). Au-delà de `heures_etat`, le projet est marqué périmé.
