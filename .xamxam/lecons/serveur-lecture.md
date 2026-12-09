# Leçons : serveur-lecture

```yaml
id: "L-serveur-lecture-001"
declencheur: ""
regle: "HttpListener avec préfixe IP littérale refuse les autres adresses de boucle (127.0.0.2, ::1) ; les chemins /../ se testent en TCP brut sur RawUrl, les clients HTTP les réécrivent."
preuve: "tests/run.ps1 (requêtes brutes) ; essai du 06/12 sur le poste"
verification: ""
type: "regle"
tags: []
chemins: []
symptome: ""
valable_pour: ""
statut: "candidate"
couche: "guidee"
spec: ""
cree_le: "2026-12-06"
revue_le: "2027-03-06"
utilisations: 0
```

```yaml
id: "L-serveur-lecture-002"
declencheur: ""
regle: "HttpListener : replier sur 127.0.0.1 seulement si ErrorCode 5 (accès refusé) ; un port pris donne un autre code et doit arrêter le démarrage."
preuve: "tests/relecture.ps1 (port pris)"
verification: ""
type: "regle"
tags: []
chemins: []
symptome: ""
valable_pour: ""
statut: "candidate"
couche: "guidee"
spec: ""
cree_le: "2026-12-08"
revue_le: "2027-03-08"
utilisations: 0
```

```yaml
id: "L-serveur-lecture-003"
declencheur: ""
regle: "PowerShell/.NET : $ accepte un saut de ligne final ; ancrer avec \z pour valider un nom venu d'une requête."
preuve: "serveur/tests/projet.ps1 : mutant \z vers $ attrapé (soma-rh-main%0a)"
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
