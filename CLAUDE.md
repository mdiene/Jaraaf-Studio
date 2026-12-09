<!-- scratch:begin -->
## Méthode Tabax (bloc géré par scratch.ps1, alias tabax.ps1)

Les règles sans exception (chemins protégés, `.env`, push, coupe-circuit, porte du lot) sont imposées par les hooks et les scripts. Ce bloc rappelle la façon de travailler.

- Un lot = une spécification courte (`docs/specs/<lot>.md`), une session fraîche, un point de reprise, un changement autonome et petit, tests inclus.
- Vérification rapide : `node --test tests/*.test.mjs`. Porte du lot : `scratch.ps1 gate`. Montrer la commande lancée et sa sortie, pas seulement « ça passe ».
- Deux échecs de suite sur la même vérification ou le même fichier : arrêter, noter l'impasse (HANDOFF, ticket J « coupe-circuit »), reprendre dans une session neuve avec une spécification reformulée.
- À l'ouverture : skill `scratch-methode`, puis `tabax.ps1 xamxam chercher` (base `.xamxam`) ; skills ceux de chaque étape selon `.scratch/skills.md`.
- Tests : ajouter un nouveau fichier de test est permis ; un test existant ne se modifie ni ne se supprime, sauf s'il est listé sous « Tests modifiés » de la spécification (le diff part au résumé avant push). Scripts de vérification : ne pas les modifier ; proposer dans `.scratch/quarantine/`.
- Seuils d'un lot (tests exclus) : alerte à 150 lignes de production ou 8 fichiers, refus à 400 lignes ou 15 fichiers ; `scratch.ps1 split-hint` propose un découpage.
- Un refus de permission ou d'un crochet est définitif : ne reformule pas la commande.
- Aucun push : il reste à Moussa, seule porte humaine. Fusion sans accord (porte PASS ; lot C : cérémonie prouvée) ; tu ne lances jamais scratch.ps1 accord. Une commande que tu ne peux pas lancer : demande JSON à Jaraaf (liste fermée) ; toute autre commande PowerShell : demande `<projet>\demandes\<id>.md` (but, commande, dossier), que Jaraaf exécute aussitôt par `jaraaf.ps1 pwsh` sauf refus (noyau, liste destructive) ; un refus est définitif. Tickets J : Jaraaf tranche ; tickets C (paie et chiffres légaux, migration destructrice ou RLS, en ligne, push) : Moussa.
- Une décision C ne t'arrête pas : mets la partie de côté (ligne `bloque_sur` de ton état) et continue sur une autre partie ou un autre lot.
- Aucune valeur légale ou métier codée en dur : la lire dans sa table sourcée. Aucun secret dans le code ni dans les leçons.
- Les décisions du propriétaire ne se rediscutent pas ; paie, fiscalité, migration destructrice et RLS relèvent de Moussa ; une nouvelle dépendance relève de Jaraaf (J), de Moussa seulement si elle touche la paie, la base ou une action en ligne.
- En fin de lot : compte rendu, ce qui reste vrai par `tabax.ps1 xamxam noter`, commité avant la porte (cinq lignes au plus, dont deux leçons candidates avec preuve), commit local qui cite l'exigence.
- Après une compaction : relire ce bloc et la spécification du lot.
<!-- scratch:end -->

@REVIEW.md

## graphify

This project has a knowledge graph at graphify-out/ with god nodes, community structure, and cross-file relationships.

Rules:
- For codebase questions, first run `graphify query "<question>"` when graphify-out/graph.json exists. Use `graphify path "<A>" "<B>"` for relationships and `graphify explain "<concept>"` for focused concepts. These return a scoped subgraph, usually much smaller than GRAPH_REPORT.md or raw grep output.
- If graphify-out/wiki/index.md exists, use it for broad navigation instead of raw source browsing.
- Read graphify-out/GRAPH_REPORT.md only for broad architecture review or when query/path/explain do not surface enough context.
- After modifying code, run `graphify update .` to keep the graph current (AST-only, no API cost).
