# Leçons : prevol

```yaml
id: "L-prevol-001"
declencheur: ""
regle: "Voyant global sur champs facultatifs : rouge d'abord, puis un champ n/d compte ambre ; sinon un relevé absent laisse le global au vert."
preuve: "tests/prevol.test.mjs : « un champ absent : son voyant n/d ; global ambre, sauf voyant rouge »"
verification: ""
type: "regle"
tags: []
chemins: ["web/prevol.mjs"]
symptome: ""
valable_pour: ""
statut: "candidate"
couche: "guidee"
spec: "docs/specs/b21a-prevol.md"
cree_le: "2026-12-09"
revue_le: "2027-03-09"
utilisations: 0
```

```yaml
id: "L-prevol-003"
declencheur: "affichage d'une mesure comparée à un seuil strict"
regle: "Au-delà d'un seuil strict, arrondir l'affichage vers le haut : une troncature écrit « 15 s : au-delà de 15 s »."
preuve: "tests/coupure.test.mjs : « reprise du lot 1 » (60,05 -> 60,1 s) et « battement à 15,1 s » (depuis 16 s)"
verification: "node --test tests/coupure.test.mjs"
type: "regle"
tags: []
chemins: ["web/prevol.mjs", "web/coupure.mjs"]
symptome: "message qui contredit sa couleur"
valable_pour: ""
statut: "candidate"
couche: "guidee"
spec: "docs/specs/b21b-coupures.md"
cree_le: "2026-12-10"
revue_le: "2027-03-10"
utilisations: 0
```

```yaml
id: "L-prevol-004"
declencheur: "critère de spécification qui cite le nom du fichier de secrets ou un test protégé dans une commande"
regle: "Les crochets refusent une commande sur son texte : nom du fichier de secrets (règle env) ou chemin protégé cité même en lecture ; écrire ce critère en test, ou le faire lancer sur le poste de Moussa."
preuve: "session b21b, 10/12 : git grep du critère 9 refusé (règle env) ; heredoc de relecture citant un test existant bloqué ; critère 9 en écart dans .scratch/revues/b21b-coupures.md"
verification: ""
type: "regle"
tags: []
chemins: []
symptome: "commande refusée, elle touche le noyau inviolable (règle env)"
valable_pour: ""
statut: "candidate"
couche: "guidee"
spec: "docs/specs/b21b-coupures.md"
cree_le: "2026-12-10"
revue_le: "2027-03-10"
utilisations: 0
```

```yaml
id: "L-prevol-002"
declencheur: ""
regle: "Conteneur Linux : un script .mjs n'importe pas le Playwright préinstallé (ESM ignore NODE_PATH) ; createRequire(import.meta.url)('playwright') avec NODE_PATH=$(npm root -g)."
preuve: "capture docs/captures/b21a-prevol.png : ERR_MODULE_NOT_FOUND puis rendu, 0 erreur de console"
verification: ""
type: "regle"
tags: []
chemins: []
symptome: "ERR_MODULE_NOT_FOUND playwright"
valable_pour: ""
statut: "candidate"
couche: "guidee"
spec: ""
cree_le: "2026-12-09"
revue_le: "2027-03-09"
utilisations: 0
```
