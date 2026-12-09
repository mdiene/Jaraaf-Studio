# Leçons : porte

```yaml
id: "L-porte-001"
declencheur: ""
regle: "Après nouveau-projet, commiter l'installation sur main avant lot-new et renseigner evaluator.checks, sinon la porte échoue."
preuve: ".scratch/quarantine/config-verifications.md"
verification: ""
type: "regle"
tags: []
chemins: []
symptome: ""
valable_pour: ""
statut: "candidate"
couche: "guidee"
spec: ""
cree_le: "2026-12-07"
revue_le: "2027-03-07"
utilisations: 0
```

```yaml
id: "L-porte-002"
declencheur: ""
regle: "Un nouveau fichier de test est protégé dès sa création : le relire entièrement avant de l'écrire."
preuve: "crochet scratch sur tests/actions.test.mjs, 2026-12-07, ticket T-20261207-1530"
verification: ""
type: "regle"
tags: []
chemins: []
symptome: ""
valable_pour: ""
statut: "candidate"
couche: "guidee"
spec: ""
cree_le: "2026-12-07"
revue_le: "2027-03-07"
utilisations: 0
```

```yaml
id: "L-porte-003"
declencheur: ""
regle: "Un test pwsh hors evaluator.checks entre dans la porte par un test node qui le lance (spawnSync pwsh), sans toucher scratch.config.json."
preuve: "tests/serveur-projet.test.mjs"
verification: ""
type: "regle"
tags: []
chemins: []
symptome: ""
valable_pour: ""
statut: "candidate"
couche: "guidee"
spec: ""
cree_le: "2026-12-09"
revue_le: "2027-03-09"
utilisations: 0
```
