# SPEC b1-socle : socle et données (B1)

- Classe du lot : courant ; Type : fonctionnel ; Exigences citées : ROAD-B1, ADR-001, ADR-002
- Fiche : I-20261207-1244-b1-socle-et-donnees-chargement-d

## But
Charger `etat-circuit.json` (dépôt et amont), le contrôler, l'afficher avec son âge, sans rien écrire.

## Critères d'acceptation (binaires, `node --test tests/*.test.mjs`)
- [ ] Les fixtures passent le contrôle de forme et valident contre le schéma de la trousse (test de S0, `tests/fixtures.test.mjs`) ; autre `schema` ou clé attendue absente : refusé.
- [ ] Âge des données toujours calculé et affiché ; `perime` (dépôt ou un projet de l'amont) donne le bandeau rouge.
- [ ] Lecture ou contrôle en échec : dernier état gardé ; sans état : « Aucun état : lance jaraaf.ps1 passe ».
- [ ] Un `<script>` dans un texte lu est rendu comme texte (aucun `innerHTML`).
- [ ] `?src=fixture&f=<nom>` lit `fixtures/<nom>.json`, `?src=samm` (défaut) lit `/etat` ; aucune URL hors même origine (nom filtré, redirection refusée, CSP `default-src 'self'`).

## Chemins prévus
- web/** (hors web/actions/**), tests/etat*.test.mjs, .claude/launch.json, .xamxam/**, .claude/HANDOFF-b1-socle.md

## Hors périmètre
- Graphe, paquets, actions, kanban (B2 et suivants). Google Fonts : repli système seul (défaut ADR-001).
