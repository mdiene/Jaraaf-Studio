# SPEC m1a-serveur-lecture : serveur de lecture

- Classe du lot : C (écoute réseau) ; niveau d'autonomie : 3 ; criticité du projet : 2
- Type : fonctionnel
- Exigences citées : SPEC_SAMM sections 3 et 5 (M1) ; constitution du brief, règles 1, 3, 4, 5, 6 ; ADR-001
- Validée par : à valider par Moussa

## But
Servir en lecture seule l'état du circuit au poste et au réseau Tailscale, et à personne d'autre.

## Entrées et sorties
- Entrée : GET `/` et `/etat` ; `samm.config.json` (port, adresses, chemin de `etat-circuit.json`, journal). Sortie : page minimale, JSON d'état, une ligne JSONL par accès dans `journal\`.

## Invariants
- Aucune écriture hors `journal\` ; aucun client HTTP sortant ; aucune commande reçue ; port et chemins lus dans la config.
- En-tête Host : une adresse écoutée, sinon 403 (DNS rebinding) ; l'accès se fait par adresse, pas par nom MagicDNS.

## Cas limites
- `etat-circuit.json` absent ou illisible : bandeau « aucun état », pas de plantage.
- Droit d'écoute refusé (erreur 5) sur l'adresse Tailscale : écoute sur 127.0.0.1 seul, avec message ; toute autre erreur (port pris) arrête le démarrage.
- http.sys répond seul, sans ligne au journal (ticket T-20261206-2101, réponse A) : `/../` au-dessus de la racine = 403, POST ou PUT sans longueur = 411.

## Critères d'acceptation (binaires) : `tests/run.ps1` et `tests/relecture.ps1`, code 0
- [ ] GET `/` et `/etat` depuis 127.0.0.1 et 100.64.0.0/10 : 200
- [ ] toute autre méthode reçue par le script : 405 (sans longueur : 411 de http.sys)
- [ ] adresse cliente hors de ces plages (bornes 100.63.255.255 et 100.128.0.0 comprises) ou Host non écouté : 403 journalisé
- [ ] chemin inconnu ou traversée reçue par le script : 404 (`/../` au-dessus de la racine : 403 de http.sys)
- [ ] état absent : 200 avec bandeau « aucun état »

## Tests modifiés
- `tests/run.ps1` (rôle administrateur sur Windows français)
- `tests/relecture.ps1` (port pris : pas de repli)

## Chemins prévus
- `samm.ps1`, `samm.config.json`, `serveur/**`, `tests/**`

## Hors périmètre
- Page animée (M1b), `/serveurs` (M2), `/action` et jeton (M4) ; suivi d'un changement d'adresse Tailscale (M3).
