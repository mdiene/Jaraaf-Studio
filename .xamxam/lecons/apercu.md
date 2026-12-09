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

```yaml
id: "L-apercu-006"
declencheur: ""
regle: "pwsh -File script -Param @(a,b) ne lie que le premier élément : passer une chaîne à virgules ou un défaut dans le script."
preuve: "b15a-coque 09/12 : verif-vues.ps1 n'a relevé qu'une adresse sur dix avant correction"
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

```yaml
id: "L-apercu-007"
declencheur: ""
regle: "Mesurer console et décalages (CLS) : Edge sans tête --dump-dom, relevé injecté avant app.mjs ; ne pas mesurer dans le navigateur chrome-devtools, partagé entre sessions."
preuve: "b15a-coque 09/12 : adresse passée seule à la vue equipe et graphe zoomé sans clic de la session ; relevé Edge 20 sur 20 vues propres"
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
