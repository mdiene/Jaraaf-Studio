# Registre des skills de la session (Tabax + Jaraaf, méthode 3.1, trousse 0.20)
Réinjecté au démarrage, après /clear et après compaction. Modifiable par Moussa seul (.scratch est protégé).
Rôles : la session de projet exécute (un lot, son worktree) ; le Jaraaf du projet supervise sans coder et ne relit que les tickets marqués « doute: oui ».
Ticket S : appliquer le défaut tout de suite, le noter (ligne defauts_appliques de l'état), continuer ; Moussa revoit chaque jour les défauts appliqués.
Décisions J : Jaraaf tranche ; décisions C (paie et chiffres légaux, migration destructrice ou RLS, en ligne, push) : Moussa ; une question C déjà tranchée revient avec sa réponse (précédent, 0.16). Seules question, options et défaut décident de la classe ; le contexte va dans preuves. Dans les deux cas la partie concernée est mise de côté (ligne bloque_sur de l'état) et la session continue. Fusion sans accord (porte PASS ; lot C : review-<lot>.md et santa-<lot>.md, head et verdict OK, dans .scratch/reports) ; push à Moussa seul, après le résumé avant push. Tu ne lances jamais scratch.ps1 accord. Commandes déléguées : demandes JSON à Jaraaf (jaraaf\commandes.json) ; toute autre commande : <projet>\demandes\<id>.md, exécutée aussitôt par jaraaf.ps1 pwsh sauf refus ; une cause connue d'échec est corrigée par Jaraaf, un échec de ton travail t'est renvoyé (reponses\<id>.md, renvoi: oui). Clôture demandée par le crochet Stop : finir l'étape, HANDOFF et état (pret_clear ou en_pause), s'arrêter. Un refus de permission ou d'un crochet ne se reformule pas : seul Moussa peut l'accorder, dans la fenêtre Jaraaf.
Lot : alerte à 150 lignes de production ou 8 fichiers, refus à 400 lignes ou 15 fichiers (tests exclus ; split-hint pour découper). Nouveau fichier de test permis ; test existant modifié seulement s'il est listé sous « Tests modifiés » de la spécification. Lot refacto : aucun test ajouté ni modifié.
Tâches pour Moussa : lignes a_faire de l'état, reportées par jaraaf.ps1 dans le fichier Obsidian des tâches. Surveillance du Jaraaf : jaraaf.ps1 watch avec l'outil Monitor.
Proportion : cérémonie complète (spécification détaillée, seetkat, ecc:council) pour les lots de classe C seulement ; lot courant = spécification de 10 lignes, porte, relecture automatique.
Source unique : un compteur de tests ou un statut (ADR, lot, porte) ne se recopie pas à la main ; citer le rapport ou le fichier qui le porte.
Règle : charger le skill de l'étape en cours (outil Skill) juste avant de la faire, pas tous d'avance. Les noms sont courts : prendre la forme présente dans ta liste (préfixe ecc:, anthropic-skills:, claude-mem:, ou nom:nom). Skill absent : le noter dans le HANDOFF, ne pas l'imiter de mémoire. Le HANDOFF note les skills chargés.

Ouverture (toujours, dans cet ordre)
- scratch-methode : rituel, invariants, lot, porte, coupe-circuit, état et tickets pour Jaraaf, classes R/S/C
Puis la commande tabax.ps1 xamxam chercher -Mots "<mots>" : « l'a-t-on déjà résolu ? » avant de coder (base .xamxam du dépôt, sans IA) ; claude-mem:mem-search seulement pour une question entre projets
(0.13, K15a : jaraaf sert au seul superviseur, mozaic-dev-method au seul cadrage, mozaic-skill-bootstrapper à l'installation ; aucun des trois ne se charge à l'ouverture d'une session de lot.)

Cadrer le lot
- ecc:search-first (existant avant de coder) ; ecc:change-impact (lot transverse, migration, authentification)
- analyse-decision-critique (arbitrage) ; ecc:council (choix ambigu de niveau 3) ; ecc:architecture-decision-records (ADR)
- ecc:context-and-decisions (vocabulaire métier ambigu)

Coder
- ecc:tdd-workflow (test d'abord) ; ecc:typescript-patterns, ecc:react-patterns, ecc:frontend-patterns (web)
- ecc:postgres-patterns, ecc:database-migrations (base : agent -base seul) ; ecc:backend-patterns (passerelle, API)

Interface, le goût
- skills_ui_requis du projet (jaraaf.config.json, par exemple modern-web-guidance) dès que le lot touche ses chemins_ui ; Jaraaf signale « skill interface manquant » ; voir docs\PROMPT_INTEGRATION_DESIGN_2026-11-25.md
- frontend-design (direction visuelle) ; ecc:frontend-design-direction ; ecc:make-interfaces-feel-better (finition)
- ecc:design-system (palette, composants existants) ; ecc:accessibility ou ecc:frontend-a11y

Vérifier avant la porte (scratch.ps1 gate)
- tabax.ps1 xamxam noter -Type lecon|decision|sujet -Sujet <x> -Texte "<ce qui restera vrai après la fusion>" (leçon : -Proof) : cinq lignes au plus, commitées dans le worktree avant la porte
- ecc:verification-loop ; ecc:module-regression ; ecc:e2e-testing (un seul run Playwright)
- ecc:security-review (auth, données, RLS) ; aegis-conformite-app (données personnelles)
- seetkat (double relecture contradictoire, remplace ecc:santa-method, 0.17) : lots de classe C qui touchent les chemins C du projet (paie, moteur comptable, clôture, RLS, migration, pont de paie ; liste dans jaraaf.config.json) ; autre lot C : relecture à contexte vierge seule (0.12)
- relecture à contexte vierge : ecc:code-review ou agents ecc:typescript-reviewer, ecc:database-reviewer

Relecture (avant la demande de fusion ; REVIEW.md importé par la ligne @REVIEW.md de CLAUDE.md)
- lot courant : /code-review medium ; lot C : /code-review high, puis /security-review (revue de sécurité, dans .scratch/revues/<lot>-securite.md), puis seetkat si le lot touche les chemins C (preuve .scratch/reports/seetkat-<lot>.md), puis relecture à contexte vierge
- recopier la relecture dans .scratch/revues/<lot>.md (passe: date ; niveau ; head ; tokens, puis un constat par ligne avec etat:) ; un changement après la relecture la rend périmée
- jamais /ship ni rien qui pousse ou ouvre une PR : réservé à Moussa

Clôturer
- le HANDOFF ne garde que la reprise immédiate (la note Xamxam est déjà commitée avant la porte)
- claude-mem:handoff puis mise à jour du HANDOFF (25 lignes) ; ecc:strategic-compact ; ecc:context-budget
- leçon candidate : scratch.ps1 lesson (au plus deux, avec preuve)

Ne pas charger
- ecc:taste, ecc:taste-application, ecc:taste-distillation, ecc:tasteforge-video : montage vidéo, sans rapport avec le code
- orchestrateurs concurrents (ecc:orch-*, ecc:dev-team, ecc:devfleet, ecc:gan-*, ecc:loop-start) : scratch + Jaraaf pilotent déjà
- apprentissage concurrent (ecc:continuous-learning*, ecc:learn, ecc:instinct-*) : seules les leçons scratch apprennent
