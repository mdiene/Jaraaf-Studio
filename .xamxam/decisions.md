# Décisions : registre unique
Une ligne par décision (D-xx, ADR, choix C de Moussa) avec un lien vers la source : « - AAAA-MM-JJ | sujet | décision, lien ».
- 2026-12-07 | cadrage | Studio : HTML/JS natifs sans build ; lit etat-circuit/1, n'écrit rien ; seul chemin C : web/actions/** (docs/adr).
- 2026-12-07 | web | B1 : web/etat.mjs lit et contrôle etat-circuit/1, web/vue.mjs rend par textContent ; sans Google Fonts (repli système) ; essai : python -m http.server à la racine puis /web/index.html?src=fixture&f=<nom>.
- 2026-12-07 | web | Thème : web/theme (jetons + habillage importé par style.css, hors de sa couche « socle »), guide docs/design/THEME.md ; captures avant/après par scripts/captures.ps1.
- 2026-12-07 | web | Maquettes de référence : scratch-kit\_essais\studio\html, capturées en ref-* par scripts/captures.ps1 ; écarts par vue dans docs/design/THEME.md.
- 2026-12-07 | web | B10b : état d'un agent lu dans branches[].agent et statut_lot ; equipe[] (id, fonction, skills, perimetre, etat) facultatif, pas encore écrit par la trousse.
- 2026-12-07 | web | B9 : docs/INTEGRATION_SAMM.md dit ce que Sàmm sert (web/ à la racine, GET /etat, .mjs en text/javascript) ; /serveurs et /action pas encore appelés par la page.
- 2026-12-09 | samm | ADR-S01 : Sàmm en PowerShell 7 + HttpListener, un fichier HTML, sans npm ni build (docs/samm/ADR-S01-pile-powershell-html.md).
- 2026-12-09 | samm | ADR-S02 : serveurs remote-control en --spawn same-dir, Tabax garde ses worktrees (docs/samm/ADR-S02-spawn-same-dir.md).
- 2026-12-09 | samm | Décisions SPEC_SAMM §7 reprises : Sàmm lit etat-circuit.json sans recalcul (Natt reste dans la trousse) ; actions à distance en liste fermée avec OUI tapé pour les C ; porte à distance seulement sans activité de session depuis 15 min ; sessions de lot en mode auto (docs/samm/SPEC_SAMM.md).
- 2026-12-09 | regroupement | r1 : Sàmm entre dans jaraaf-studio (serveur/, samm.ps1, docs/samm/), historique gardé par merge -s ours ; serveur/** est un chemin C ; l'ancien M1b (page propre de Sàmm) est retiré au profit de web/ (benchmark §8).
- 2026-12-09 | serveur | r2 (ADR-003) : GET /etat?projet=<nom> sert <dossier amont>/<nom>/etat-circuit.json si nom de forme ^[a-z0-9][a-z0-9-]{0,63}\z et dans projets[].nom de l'amont, 404 sinon ; page : urlSource lit ?projet=, cartes amont liées.
- 2026-12-09 | servir-web | r3 : Sàmm sert web/ à la racine (Get-FichierWeb, serveur/serveur.ps1) ; html, mjs, css, json seulement ; forme stricte puis préfixe web/ puis aucune jonction ; la page propre de Sàmm (M1b) est retirée.
- 2026-12-09 | journal | b14b : web/journal.mjs filtre les événements {date, projet, lot, agent, nature, texte} ; source serveur = route GET /journal (option A, T-20261209-1745-b14b-source-journal), dans un lot C séparé ; fixture hors fixtures/ car le contrôle de forme y impose le schéma etat-circuit.
- 2026-12-09 | prevol | b21a : seuils du pré-vol validés par Moussa posés dans web/seuils.mjs (Natt <30 vert, 30-60 ambre, >60 rouge ; RAM >=6 Go vert ; Git propre/modifie/conflit) ; champ absent n/d, global ambre « état de pré-vol non relevé », un rouge reste rouge ; écart à ADR-002 (aucun seuil recalculé) à acter.
