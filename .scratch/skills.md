# Registre des skills de la session (Tabax + Jaraaf, méthode 3.1, trousse 0.29)
Réinjecté au démarrage, après /clear et après compaction. Modifiable par Moussa seul (.scratch est protégé).
Rôles : la session de projet exécute (un lot, son worktree) ; le Jaraaf du projet supervise sans coder et ne relit que les tickets marqués « doute: oui ».
Ticket S : appliquer le défaut tout de suite, le noter (ligne defauts_appliques de l'état), continuer ; Moussa revoit chaque jour les défauts appliqués.
Décisions J : Jaraaf tranche ; décisions C (paie et chiffres légaux, migration destructrice ou RLS, en ligne, push) : Moussa ; une question C déjà tranchée revient avec sa réponse (précédent, 0.16). Seules question, options et défaut décident de la classe ; le contexte va dans preuves. Dans les deux cas la partie concernée est mise de côté (ligne bloque_sur de l'état) et la session continue. Fusion sans accord (porte PASS ; lot C : seetkat-<lot>.md sur les chemins C, sinon review-<lot>.md ; head et verdict OK, dans .scratch/reports, signée par le script) ; push à Moussa seul, après le résumé avant push. Tu ne lances jamais scratch.ps1 accord. Commandes déléguées : demandes JSON à Jaraaf (jaraaf\commandes.json) ; toute autre commande : <projet>\demandes\<id>.md, exécutée aussitôt par jaraaf.ps1 pwsh sauf refus ; une cause connue d'échec est corrigée par Jaraaf, un échec de ton travail t'est renvoyé (reponses\<id>.md, renvoi: oui). Clôture demandée par le crochet Stop : finir l'étape, HANDOFF et état (pret_clear ou en_pause), s'arrêter. Un refus de permission ou d'un crochet ne se reformule pas : seul Moussa peut l'accorder, dans la fenêtre Jaraaf.
Lot : alerte à 150 lignes de production ou 8 fichiers, refus à 400 lignes ou 15 fichiers (tests exclus ; split-hint pour découper). Nouveau fichier de test permis ; test existant modifié seulement s'il est listé sous « Tests modifiés » de la spécification. Lot refacto : aucun test ajouté ni modifié.
Tâches pour Moussa : lignes a_faire de l'état, reportées par jaraaf.ps1 dans le fichier Obsidian des tâches. Surveillance du Jaraaf : jaraaf.ps1 watch avec l'outil Monitor.
Proportion : cérémonie complète (spécification détaillée, seetkat, council) pour les lots de classe C seulement ; lot courant = spécification de 10 lignes, porte, relecture automatique ; lot Express (classe S, 50 lignes au plus, aucun chemin C, aucune migration) = spécification de 3 lignes et porte seule (éligibilité calculée par la porte).
Source unique : un compteur de tests ou un statut (ADR, lot, porte) ne se recopie pas à la main ; citer le rapport ou le fichier qui le porte.
Règle : charger le skill de l'étape en cours (outil Skill) juste avant de la faire, pas tous d'avance. Les noms sont courts : prendre la forme présente dans ta liste (préfixe anthropic-skills:, claude-mem:, ou nom:nom). Skill de la trousse absent de la liste : lire C:\IT-Mozaic\scratch-kit\skills\externes\ecc\<nom>\SKILL.md. Skill absent : le noter dans le HANDOFF, ne pas l'imiter de mémoire. Le HANDOFF note les skills chargés.

Ouverture (toujours, dans cet ordre)
- scratch-methode : rituel, invariants, lot, porte, coupe-circuit, état et tickets pour Jaraaf, classes R/S/C
Puis, à l'ouverture, la commande tabax.ps1 xamxam chercher -Mots "<mots>" : « l'a-t-on déjà résolu ? » avant de coder (base .xamxam du dépôt, sans IA)
(0.13, K15a : jaraaf sert au seul superviseur, soskat au seul cadrage (fondation, audit, mission, ADR) ; ni l'un ni l'autre ne se charge à l'ouverture d'une session de lot.)

Par agent et par étape (équipe : agents.json ; un agent charge les skills de sa ligne)
- Defarkat (developpeur), Coder : tdd-workflow (test d'abord) ; typescript-patterns, react-patterns, frontend-patterns (web) ; backend-patterns (passerelle, API)
- Denckat (base-donnees), Coder : postgres-patterns, database-migrations ; migration en trois temps : élargir, migrer, contracter (la porte classe C la seule contraction) ; tdd-workflow (renvoi)
- Jéemkat (testeur), Vérifier avant la porte : verification-loop ; e2e-testing (un seul run Playwright) ; accessibility (renvoi)
- Saytukat (controleur), Relire : /code-review medium (intégré à Claude Code)
- Aar (conformite), Vérifier avant la porte : aegis-conformite-app (données, authentification, documents, API, interface) ; scanner scratch-kit\outils\aar\aegis_scan.py (lancé par la porte)
- designer (designer), Interface : frontend-design (direction visuelle) ; accessibility ; react-patterns, frontend-patterns (renvoi) ; skills_ui_requis du projet (jaraaf.config.json) dès que le lot touche ses chemins_ui
- Soskat (architecte), Cadrer : soskat (fonder, auditer, mission, adr, revue) ; architecture-decision-records (agent principal ; renvoi pour Jaraaf et Bëkk-néeg) ; search-first (existant avant de concevoir)
- Jaraaf (superviseur, tranche J) : council (choix ambigu) ; architecture-decision-records (renvoi : Soskat est l'agent principal) ; analyse-decision-critique (J en doute et cadrage seulement)
- Bëkk-néeg (idées, benchmarks, recherche) : search-first (existant avant de coder) ; benchmark-methodology
- Seetkat (relecture unique des lots C) : seetkat

Avant la porte (scratch.ps1 gate), toujours
- tabax.ps1 xamxam noter -Type lecon|decision|sujet -Sujet <x> -Texte "<ce qui restera vrai après la fusion>" (leçon : -Proof) : cinq lignes au plus, commitées dans le worktree avant la porte

Relecture (avant la demande de fusion ; REVIEW.md importé par la ligne @REVIEW.md de CLAUDE.md)
- lot Express : porte seule ; lot S ou J : /code-review medium (Saytukat)
- lot C : seetkat seul (scratch.ps1 seetkat -Name <lot>), sans /code-review high, /security-review ni relecture à contexte vierge séparés ; lot C hors chemins C : scratch.ps1 review seul ; preuve signée par le script, jamais écrite à la main
- recopier la relecture dans .scratch/revues/<lot>.md (passe: date ; niveau ; head ; tokens, puis un constat par ligne avec etat:) ; un changement après la relecture la rend périmée
- jamais /ship ni rien qui pousse ou ouvre une PR : réservé à Moussa

Clôturer
- le HANDOFF ne garde que la reprise immédiate, 25 lignes au plus (la note Xamxam est déjà commitée avant la porte)
- leçon candidate : scratch.ps1 lesson (au plus deux, avec preuve)

Ne pas charger
- orchestrateurs concurrents (orch-*, dev-team, devfleet, gan-*, loop-start) : scratch + Jaraaf pilotent déjà
- apprentissage concurrent (continuous-learning*, learn, instinct-*) : seules les leçons scratch apprennent
