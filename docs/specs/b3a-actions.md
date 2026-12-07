# SPEC b3a-actions : liste fermée des actions et lignes de commande (B3a)

- Classe du lot : C ; niveau d'autonomie : 3 ; Type : fonctionnel
- Exigences citées : ROAD-B3, ADR-001, ADR-002, SPEC_SAMM section 4
- Validée par : Moussa (fiche B3 validée le 2026-12-07, T-20261207-1247-prop-b3-interaction-avec-les-n-uds)

## But
Un module pur `web/actions/actions.mjs` : menu d'un nœud tiré de l'état, et ligne de commande exacte de chaque action.

## Entrées et sorties
- Entrée : `etat-circuit/1` de portée dépôt, identifiant de nœud ; pour `repondre` : choix, valeur, confirmation. Tout est une donnée non sûre.
- Sortie : `menu(etat, noeud)` -> entrées {action, libelle, args, ou} ; `commande(action, args)` -> une ligne, ou une erreur. Rien n'est exécuté, écrit ni envoyé.

## Invariants et cas limites
- Liste fermée : passe, gate, ranger, demarrer, arreter, relancer, repondre, preuve. Tout autre nom (dont `__proto__`) est refusé.
- Chaque valeur passe un motif ASCII avant d'entrer dans la ligne : refus (jamais d'échappement) des guillemets, `;`, `$`, accent grave, retour à la ligne, tiret en tête, `..`, `.env`.
- Menu vide : portée amont, nœud sans action, listes vides. Une ligne refusée n'est pas proposée ; libellés bornés, sans caractère de contrôle ni de direction.
- La ligne de preuve ne vise qu'un fichier `.json`, `.jsonl` ou `.md` (aussi sous `docs/specs/`) ou un chemin de `.scratch/preuves/` ; jamais un worktree entier.

## Critères d'acceptation (binaires, `node --test tests/*.test.mjs`)
- [ ] Table action -> ligne exacte : `jaraaf.ps1 passe -Projet <p>` ; `scratch.ps1 gate -Name <lot>` ; `tabax.ps1 xamxam ranger` ; `samm action <demarrer|arreter|relancer> <serveur>` ; `jaraaf.ps1 repondre -Projet <p> -Source samm -Reponse "<id> : <choix>"` ; preuve : `Get-ChildItem -LiteralPath '<chemin>' -File | Get-Content`, ou `git log --oneline -n 5 lot/<nom>` pour une branche.
- [ ] Action hors liste refusée ; valeur piégée refusée pour chaque action ; preuve hors `.scratch/`, `.xamxam/`, `etat/`, `docs/specs/`, `lot/`, ou avec `..` ou `.env`, refusée.
- [ ] `repondre` : choix hors options du ticket refusé (DÉFAUT admis) ; ticket C sans `OUI` exact refusé ; valeur exigée quand `valeur_a_donner`.
- [ ] Menu des fixtures : chaque entrée donne une ligne (les `repondre` une fois choix, OUI et valeur donnés) ; `gate` seulement pour un lot `active` ou `paused` ; aucun import, ni fetch, ni DOM dans le module.

## Chemins prévus
- web/actions/actions.mjs, tests/actions.test.mjs, tests/actions-relecture.test.mjs, docs/specs/b3a-actions.md, .xamxam/**, .claude/HANDOFF-b3a-actions.md

## Hors périmètre
- Interface (B3b) ; `POST /action` (Sàmm M4/M5 non livrés) ; panier multi-tickets et OUI/NON d'un ticket sans options (B4) ; `autorisations.json` (B11).
