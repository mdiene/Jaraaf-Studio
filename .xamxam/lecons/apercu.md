# Leçons : apercu

```yaml
id: "L-apercu-001"
declencheur: ""
regle: "L'aperçu studio-fixtures sert le dossier d'origine : voir un worktree par /.scratch/worktrees/<lot>/web/index.html."
preuve: "fetch /web/graphe.mjs : 404 depuis le worktree b2a-graphe"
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
id: "L-apercu-002"
declencheur: ""
regle: "Le navigateur intégré est en prefers-reduced-motion : tester l'animation en appelant les modules à la main."
preuve: "matchMedia reduce = true le 07/12, lot b2b-paquets"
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
id: "L-apercu-003"
declencheur: ""
regle: "Voir un état sans modifier le dépôt : copier web/ et fixtures/ en dossier temporaire, y injecter, servir et capturer Edge sans tête."
preuve: "scripts/captures.ps1"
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
id: "L-apercu-004"
declencheur: ""
regle: "Le navigateur intégré fige les transitions : les contrôler par document.getAnimations() (durées, délais) puis finish()."
preuve: "b10a-zoom : transform resté à scale(.32) après 900 ms, 2.6 et 1 après finish()"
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
id: "L-apercu-005"
declencheur: ""
regle: "scripts/captures.ps1 peut dépasser 5 min (14 vues) : le lancer en arrière-plan."
preuve: "docs/INTEGRATION_SAMM.md"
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
