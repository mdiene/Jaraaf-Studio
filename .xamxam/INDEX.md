# Xamxam : index (généré par xamxam ranger : ne pas modifier)
## Carte (carte.md)
Modules, chemins, scripts, environnements. Pointer vers la source, ne rien recopier. 80 lignes au plus ; les 10 premières entrent dans l'INDEX.
- (à remplir)
## Sujets (13)
- [accueil](sujets/accueil.md)
- [actions](sujets/actions.md)
- [arbitrages](sujets/arbitrages.md)
- [contexte](sujets/contexte.md)
- [graphe](sujets/graphe.md)
- [lots](sujets/lots.md)
- [metriques](sujets/metriques.md)
- [nouveau-projet](sujets/nouveau-projet.md)
- [plan](sujets/plan.md)
- [projets](sujets/projets.md)
- … 3 autre(s) dans sujets/
## Dernières décisions (decisions.md)
- 2026-12-07 | web | Maquettes de référence : scratch-kit\_essais\studio\html, capturées en ref-* par scripts/captures.ps1 ; écarts par vue dans docs/design/...
- 2026-12-07 | web | B10b : état d'un agent lu dans branches[].agent et statut_lot ; equipe[] (id, fonction, skills, perimetre, etat) facultatif, pas encore ...
- 2026-12-07 | web | B9 : docs/INTEGRATION_SAMM.md dit ce que Sàmm sert (web/ à la racine, GET /etat, .mjs en text/javascript) ; /serveurs et /action pas enc...
- 2026-12-09 | samm | ADR-S01 : Sàmm en PowerShell 7 + HttpListener, un fichier HTML, sans npm ni build (docs/samm/ADR-S01-pile-powershell-html.md).
- 2026-12-09 | samm | ADR-S02 : serveurs remote-control en --spawn same-dir, Tabax garde ses worktrees (docs/samm/ADR-S02-spawn-same-dir.md).
- 2026-12-09 | samm | Décisions SPEC_SAMM §7 reprises : Sàmm lit etat-circuit.json sans recalcul (Natt reste dans la trousse) ; actions à distance en liste f...
- 2026-12-09 | regroupement | r1 : Sàmm entre dans jaraaf-studio (serveur/, samm.ps1, docs/samm/), historique gardé par merge -s ours ; serveur/** est un che...
- 2026-12-09 | serveur | r2 (ADR-003) : GET /etat?projet=<nom> sert <dossier amont>/<nom>/etat-circuit.json si nom de forme ^[a-z0-9][a-z0-9-]{0,63}\z et dan...
- 2026-12-09 | servir-web | r3 : Sàmm sert web/ à la racine (Get-FichierWeb, serveur/serveur.ps1) ; html, mjs, css, json seulement ; forme stricte puis préfi...
- 2026-12-09 | journal | b14b : web/journal.mjs filtre les événements {date, projet, lot, agent, nature, texte} ; source serveur = route GET /journal (option...
## Derniers lots (journal/)
- 2026-12-09 lot b14a-vue-lot (e70f0f48)
- 2026-12-09 lot b14b-journal (4fc1f0ff)
- 2026-12-09 lot b15b-accueil (5e98dce7)
- 2026-12-09 lot r2-vue-par-projet (7b2ee1e7)
- 2026-12-09 lot r3-servir-web (bf9fcf94)
## Leçons actives (15, lecons/)
- L-apercu-001 (candidate) : L'aperçu studio-fixtures sert le dossier d'origine : voir un worktree par /.scratch/worktrees/<lot>/web/index.html.
- L-apercu-002 (candidate) : Le navigateur intégré est en prefers-reduced-motion : tester l'animation en appelant les modules à la main.
- L-apercu-003 (candidate) : Voir un état sans modifier le dépôt : copier web/ et fixtures/ en dossier temporaire, y injecter, servir et capturer Edge sans t...
- L-apercu-004 (candidate) : Le navigateur intégré fige les transitions : les contrôler par document.getAnimations() (durées, délais) puis finish().
- L-apercu-005 (candidate) : scripts/captures.ps1 peut dépasser 5 min (14 vues) : le lancer en arrière-plan.
- L-bouton-muet-001 (candidate) : Un lot du plan sans branche dans l etat lu doit afficher non releve ; un bouton qui ne fait rien est un defaut
- L-halo-circuit-001 (candidate) : Le halo va sur le premier blocage dans l ordre du circuit : echec, puis decision attendue, puis question
- L-porte-001 (candidate) : Après nouveau-projet, commiter l'installation sur main avant lot-new et renseigner evaluator.checks, sinon la porte échoue.
- L-porte-002 (candidate) : Un nouveau fichier de test est protégé dès sa création : le relire entièrement avant de l'écrire.
- L-porte-003 (candidate) : Un test pwsh hors evaluator.checks entre dans la porte par un test node qui le lance (spawnSync pwsh), sans toucher scratch.confi...
- L-serveur-lecture-001 (candidate) : HttpListener avec préfixe IP littérale refuse les autres adresses de boucle (127.0.0.2, ::1) ; les chemins /../ se test...
- L-serveur-lecture-002 (candidate) : HttpListener : replier sur 127.0.0.1 seulement si ErrorCode 5 (accès refusé) ; un port pris donne un autre code et doit...
- L-serveur-lecture-003 (candidate) : PowerShell/.NET : $ accepte un saut de ligne final ; ancrer avec \z pour valider un nom venu d'une requête.
- L-serveur-lecture-004 (candidate) : Servir un dossier : vérifier forme, préfixe et absence de point d analyse (jonction) du fichier jusqu à la racine servi...
- L-serveur-lecture-005 (candidate) : http.sys répond lui-même 403 aux chemins bruts au-dessus de la racine (/../x) : un test de refus en TCP brut accepte 40...
