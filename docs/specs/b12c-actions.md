# SPEC b12c-actions : panneau du paquet et actions (B12-2)

- Classe du lot : C ; niveau d'autonomie : 3 ; Type : fonctionnel
- Exigences citées : ROAD-B12, ADR-001, ADR-002, noyau de la trousse (lecture seule)
- Validée par : Moussa (fiche I-20261207-1537-b12 validée le 2026-12-07, T-20261207-1537-prop-b12-plan-du-projet-damier-paqu)

## But
Clic sur une case, une carte ou une tuile : panneau du paquet et ses actions. Rien n'est exécuté, écrit ni envoyé.

## Entrées et sorties
- Entrée : état lu et saisie de la remarque, données non sûres ; table `web/actions/autorisations.json` (section `plan`), lue en même origine à l'ouverture.
- Sortie : `ligne(action, args, table)` -> {ligne, ou, niveau, libelle} à copier, ou un refus.

## Invariants et cas limites
- Projet et identifiant de paquet : motif ASCII strict, sinon refus. Texte libre (titre, remarque) : liste de caractères admis, le reste devient une espace ; jamais de guillemet, `$`, accent grave ni `.env`.
- `prioriser` seulement si `trousse.kit` atteint `plan.prioriser.depuis_kit` (table : K30b, kit 0.24) ; sinon repli `idee`. Plan non relevé : pas de mise en avant.
- Niveau absent de la table : refus. Table illisible : le panneau le dit, sans ligne. `POST /action` : hors lot (Sàmm ne l'expose pas).

## Critères d'acceptation (binaires, `node --test tests/*.test.mjs` et rendu réel)
- [ ] Table d'attendus : `prioriser` (-EnAvant, -Retirer) et repli `idee`, remarque et recherche identiques caractère pour caractère ; guillemets et variables neutralisés ; identifiant piégé refusé.
- [ ] Le niveau et son libellé viennent de la table ; les gabarits des lignes `terminal` ne tombent sous aucune règle de `noyau.json` (précisé après relecture, comme b11a : un titre ou une remarque qui nomme un hébergeur ou Git peut tomber sous une règle ; faux positif sans effet, rien n'est exécuté).
- [ ] Panneau : état, %, lots avec statut et agent, note de blocage, preuves, tickets liés ; ouvert depuis le damier, les paquets et la carte ; Échap ferme et rend le focus ; il suit la relecture.
- [ ] « Arbitrer » (ticket C seulement) mène à sa fiche d'arbitrage ; « Localiser » choisit le nœud du graphe (Moussa si ticket C, Porte si bloqué, Session sinon).
- [ ] Texte lu par `textContent` ; aucune requête hors même origine ; rendu sans erreur de console, y compris sous 900 px.

## Preuve du rendu (07/12)
Navigateur sur le worktree, `fixtures/depot-plan.json` : ligne `prioriser` et son libellé ; panneau et ligne gardés après une relecture ; « Arbitrer » rend le focus à la fiche du ticket C ; « Localiser » choisit le nœud `g` ; Échap rend le focus au titre ; 0 requête externe ; console vide. Captures 1440 et 800 px : `.scratch/reports/captures/*-depot-plan-panneau*.png`.
Rejoué après les corrections de relecture et l'intégration de b8c, onglet neuf : mêmes résultats, console vide (tous messages).

## Chemins prévus
- web/actions/plan.mjs, web/actions/autorisations.json, web/plan-panneau.mjs, web/plan-vue.mjs, web/plan-modes.mjs, web/plan.css, scripts/captures.ps1, tests/plan-actions.test.mjs, tests/plan-panneau.test.mjs, tests/plan-panneau-relecture.test.mjs, tests/plan-panneau-detail.test.mjs, docs/design/THEME.md, docs/specs/b12c-actions.md, .xamxam/sujets/plan.md, .claude/HANDOFF-b12c-actions.md

## Hors périmètre
- `web/actions/actions.mjs`, `vue.mjs`, `index.html` (réservés par b8c) ; sessions (B13) ; « Envoyer à Sàmm ».
