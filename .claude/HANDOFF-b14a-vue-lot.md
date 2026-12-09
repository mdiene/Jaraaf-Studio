# HANDOFF b14a-vue-lot (09/12)
Ouvert depuis main d091e1a (b15b fusionné et poussé). Fiche : C:\IT-Mozaic\jaraaf\jaraaf-studio\bekneeg\idees\I-20261209-1022-b14-vue-du-lot-circuit-tickets-h.md (texte de Moussa, découpage, tests). Maquette : C:\IT-Mozaic\scratch-kit\_essais\studio\maquette-lot.dc.html.

## Périmètre retenu (lot courant, rien sous web/actions/**)
- web/vue-lot.mjs : un écran par lot, ouvert par « Vue du lot » du panneau de paquet (web/plan-panneau.mjs).
- Bandeau : classe, étape courante, verdict de porte, relecture périmée, décisions en attente du lot.
- Circuit : les 7 étapes de `branches[].etapes` (schéma 0 à 6) mises sur les 8 de la méthode ; halo sur l'étape en question ou en échec ; mouvement coupé si prefers-reduced-motion ou case Mouvement.
- Tableau des tickets du lot (`tickets[].lot`) : id, question, classe, pour ; clic vers l'étape.
- Onglets : HANDOFF (bloc `sessions` de web/sessions.mjs, texte posé par textContent ; absent : « non relevé ») ; Porte (cases et preuves de l'étape 3).
- Commandes à copier seulement, identiques à une table d'attendus.
- Réutiliser : web/lots.mjs (liste, texte, ETATS), web/sessions.mjs, web/tiroir.mjs (ne pas créer un second tiroir).
- Hors lot : journal filtrable W4 (b14b, source events.jsonl à exposer côté serveur : chemin C) ; rail (B15).

## Reprise
1. `pwsh -File C:\IT-Mozaic\scratch-kit\scratch.ps1 validate`, puis `spec -Name b14a-vue-lot` ; découper si le lot dépasse 150 lignes de production (b15b : 169).
2. Fixture (lot C bloqué à la décision, une clé par ligne) et test avec table d'attendus avant le code.
3. Coder, `node --test tests/*.test.mjs`, contrôle Edge sans tête, porte, citer, review, queue.
- Piège : chaque gate ou citer ajoute une ligne « [auto] » à ce HANDOFF ; review et citer exigent un arbre propre.
