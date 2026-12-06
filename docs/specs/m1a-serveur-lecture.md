# SPEC m1a-serveur-lecture : serveur de lecture

- Classe du lot : C (écoute réseau) ; niveau d'autonomie : 3 ; criticité du projet : 2
- Type : fonctionnel
- Exigences citées : SPEC_SAMM sections 3 et 5 (M1) ; constitution du brief, règles 1, 3, 4, 5, 6
- Validée par : à valider par Moussa

## But
Servir en lecture seule l'état du circuit au poste et au réseau Tailscale, et à personne d'autre.

## Entrées et sorties
- Entrée : GET `/` et `/etat` ; `samm.config.json` (port, adresses, chemin de `etat-circuit.json`, journal).
- Sortie : page minimale, JSON d'état ; une ligne JSONL par accès dans `journal\`.

## Invariants
- Aucune écriture hors `journal\` ; aucun client HTTP sortant ; aucune commande reçue ; port et chemins lus dans la config.

## Cas limites
- `etat-circuit.json` absent ou illisible : bandeau « aucun état », pas de plantage.
- Droit d'écoute refusé sur l'adresse Tailscale : écoute sur 127.0.0.1 seul, avec message.

## Critères d'acceptation (binaires) : `pwsh -NoProfile -File tests/run.ps1`, code 0
- [ ] GET `/` et `/etat` depuis 127.0.0.1 et 100.64.0.0/10 : 200
- [ ] toute autre méthode : 405
- [ ] adresse cliente hors de ces plages (injectée, bornes 100.63.255.255 et 100.128.0.0 comprises) : 403 journalisé
- [ ] chemin inconnu ou traversée (`/../`) : 404
- [ ] état absent : 200 avec bandeau « aucun état »

## Chemins prévus
- `samm.ps1`, `samm.config.json`, `serveur/**`, `tests/**`

## Hors périmètre
- Page animée (M1b), `/serveurs` (M2), `/action` et jeton (M4).
