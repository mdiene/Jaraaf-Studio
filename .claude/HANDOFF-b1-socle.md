# HANDOFF b1-socle (2026-12-07)

- Fait : B1 (web/etat.mjs, vue.mjs, app.mjs, index.html, style.css ; tests/etat*.test.mjs). Porte et relecture : voir .scratch/reports.
- Défaut appliqué : pas de Google Fonts (repli système, ADR-001).
- Essai : `python -m http.server 8787 --bind 127.0.0.1` à la racine, puis /web/index.html?src=fixture&f=depot-perime.
- Fusion : demandée à Jaraaf ; après fusion, `jaraaf.ps1 prendre ... -Ticket I-20261207-1244-b1-socle-et-donnees-chargement-d -Statut fait`.
- Prochaine action : B2 (graphe et paquets), session neuve ; vue.mjs redessine tout à chaque lecture, à revoir pour le graphe.
- Skills chargés : scratch-methode, code-review.
