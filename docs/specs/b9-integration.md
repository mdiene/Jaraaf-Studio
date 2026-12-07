# SPEC b9-integration : intégration Sàmm (B9)

- Classe du lot : courant ; Type : fonctionnel ; Exigences citées : ROAD-B9, ADR-001, ADR-002
- Fiche : I-20261207-1244-b9-integration-doc-docs-integrat

## But
Dire à Sàmm (lot M1b) ce qu'il doit servir, et constater que la page marche servie en statique.

## Critères d'acceptation (binaires)
- [ ] `docs/INTEGRATION_SAMM.md` décrit : dossier `web/` à servir, `GET /etat`, puis `GET /serveurs` et `POST /action`, contrat `etat-circuit/1` ; ce que la page appelle déjà et ce qu'elle n'appelle pas encore y est distingué.
- [ ] Page servie par un serveur statique sur 127.0.0.1 : chaque fixture s'affiche, console sans erreur ; `pwsh -File scripts\captures.ps1 -Lot b9-integration` produit les images.
- [ ] `node --test tests/*.test.mjs` vert ; aucun fichier de code modifié, rien écrit hors du dépôt par le lot.

## Chemins prévus
- docs/INTEGRATION_SAMM.md, docs/specs/b9-integration.md, .xamxam/**, .claude/HANDOFF-b9-integration.md

## Hors périmètre
- Code Sàmm, correction de défauts de `web/` (ticket), lots B4b, B6, B7, B8 non fusionnés.
