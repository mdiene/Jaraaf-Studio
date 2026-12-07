# ADR-001 : HTML, CSS et JavaScript natifs, sans build

- Date : 2026-12-07
- Statut : proposé (pile fixée par le brief de Moussa, section 1)

## Question
Quelle pile pour la page de Jaraaf Studio ?

## Décision
HTML, CSS et JavaScript natif en modules ES, dans `web/`. Aucun build, aucune dépendance au runtime. Sàmm sert `web/` (lot Sàmm M1b) ; en attendant, un serveur statique local suffit sur les fixtures.
Polices Inter et JetBrains Mono (Google Fonts) avec repli système. Tests : `node --test` sur les modules purs ; contrôle de rendu Playwright seulement s'il est déjà sur le poste.

## Écarté
- Framework avec bundle : outillage et dépendances sans besoin.
- Passerelle Node ou FastAPI : le serveur est Sàmm (décision du 07/12).

## Conséquences
- Les modules purs (lecture, contrôle de forme, commandes) restent séparés du DOM pour être testés par Node.
- Toute dépendance nouvelle relève de Moussa (CLAUDE.md du projet).
- À préciser au lot B1 : « aucune requête hors même origine » (B6) contre les Google Fonts ; défaut proposé : repli système seul, sans appel externe.
