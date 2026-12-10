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
