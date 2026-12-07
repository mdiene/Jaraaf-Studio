# Décisions : registre unique
Une ligne par décision (D-xx, ADR, choix C de Moussa) avec un lien vers la source : « - AAAA-MM-JJ | sujet | décision, lien ».
- 2026-12-07 | cadrage | Studio : HTML/JS natifs sans build ; lit etat-circuit/1, n'écrit rien ; seul chemin C : web/actions/** (docs/adr).
- 2026-12-07 | web | B1 : web/etat.mjs lit et contrôle etat-circuit/1, web/vue.mjs rend par textContent ; sans Google Fonts (repli système) ; essai : python -m http.server à la racine puis /web/index.html?src=fixture&f=<nom>.
- 2026-12-07 | web | Thème : web/theme (jetons + habillage importé par style.css, hors de sa couche « socle »), guide docs/design/THEME.md ; captures avant/après par scripts/captures.ps1.
- 2026-12-07 | web | Maquettes de référence : scratch-kit\_essais\studio\html, capturées en ref-* par scripts/captures.ps1 ; écarts par vue dans docs/design/THEME.md.
- 2026-12-07 | web | B10b : état d'un agent lu dans branches[].agent et statut_lot ; equipe[] (id, fonction, skills, perimetre, etat) facultatif, pas encore écrit par la trousse.
- 2026-12-07 | web | B9 : docs/INTEGRATION_SAMM.md dit ce que Sàmm sert (web/ à la racine, GET /etat, .mjs en text/javascript) ; /serveurs et /action pas encore appelés par la page.
