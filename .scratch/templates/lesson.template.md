# Gabarit de leçon scratch

Une leçon = un bloc yaml dans `docs/learnings/<agent>.md`. 30 leçons actives au plus par agent.

```yaml
id: "L-<agent>-<NNN>"
declencheur: "situation où la règle s'applique"
regle: "phrase d'action courte, générale, vérifiable, sans identifiant spécifique"
preuve: "test, commit ou correction de Moussa qui la justifie (l'identifiant spécifique va ici)"
verification: "test ou contrôle déterministe qui verrouille la règle (si la règle est testable)"
type: "regle"            # regle | impasse | efficience
tags: ["global"]         # étiquettes du chargement sélectif
chemins: ["glob"]        # dossiers ou fichiers concernés
symptome: ""             # impasses seulement : symptôme exact
valable_pour: ""         # impasses seulement : version, contexte
statut: "candidate"      # candidate | validee | promue | verrouillee | dormante | retiree
couche: "guidee"         # guidee (règle chargée par chemin) | imposee (devenue test, porte ou hook)
spec: ""                 # lot d'origine (docs/specs/<lot>.md)
cree_le: "AAAA-MM-JJ"
revue_le: "AAAA-MM-JJ"   # +90 jours par défaut
utilisations: 0          # mesuré par la vérification, pas déclaré par l'agent
```

Règles d'écriture :
- Jamais de secret, de mot de passe, de donnée personnelle ni de valeur légale : la leçon dit où lire la donnée.
- Une leçon qui contredit une décision du propriétaire n'est pas écrite ; elle devient une question pour Moussa.
- `validee` exige une seconde confirmation constatée par la vérification, ou l'accord de Moussa ; `promue` exige Moussa et le benchmark.
- Une leçon n'est jamais retirée parce qu'elle n'est pas citée ; sans déclenchement après 10 lots de son domaine, elle devient `dormante`.
