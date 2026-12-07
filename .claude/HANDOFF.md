# HANDOFF samm (dossier d'origine), 06/12/2026 : session cadrage et Bëkk-néeg

## Fait
- M0 : `docs/cadrage/` et `docs/adr/` (commit 5305502).
- Bëkk-néeg : 12 propositions tranchées par Jaraaf (A, sauf « modèle imposé selon la classe » : B). Réponses dans `jaraaf\samm\reponses\`. « Terminal de secours » non envoyé (déjà couvert).
- M1a codé par une autre session (7fa1aad, 55219e9), en pause sur coupe-circuit.

## Reprise de M1a
- Lire d'abord `.scratch\worktrees\m1a-serveur-lecture\.claude\HANDOFF-m1a-serveur-lecture.md` (il fait foi).
- Ne pas relancer la porte avant que les commandes de vérification soient renseignées (tickets T-20261206-2045, 2100, 2101 en inbox).

## Décisions
- Aucune machine nommée dans Sàmm (« Geekom IT15 » est un PC à acheter) ; l'hôte vient de `samm.config.json`.
- Noms périmés : samm-cockpit, samm-collecteur, POST /exec. La sonde est Natt, `etat-circuit.json`.

## Pièges
- `REVIEW.md` dit « aucun chemin C » alors que serveur/**, gardien/**, actions/** sont C.
- K28a et K28c non livrés (bloquent M5, M5b).

## Reboot
1. Jaraaf répond aux tickets 2045, 2100, 2101.
2. Session neuve dans le worktree M1a : `claude --permission-mode auto`.
3. Suivre la section « Reprise » du HANDOFF du lot.

## Prochaine action
Moussa ou Jaraaf : renseigner les commandes de vérification.

Valeurs proposées pour les vérifications : `.scratch\quarantine\config-verifications.md`. Reprise prévue le 07/12.

Skills chargés : mozaic-dev-method, scratch-methode, bekneeg.
