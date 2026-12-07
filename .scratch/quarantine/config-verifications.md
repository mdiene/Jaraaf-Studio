# Proposition : vérifications de la porte (.scratch/scratch.config.json, protégé)

Appliquée sur main le 07/12 (7d954bb, 3f23c20). Avant : les quatre vérifications valaient `{{...}}`.

- `evaluator.fast_checks[fast].command` et `harness.fast_check_command` : `node --test tests/*.test.mjs`
- `evaluator.checks[unit_and_integration_tests].command` : `node --test tests/*.test.mjs`
- `evaluator.checks[secret_scan].command` (corrigée : aucun `$`, que le shell de la porte expansait ; essayée hors porte, 0 sur dépôt propre, 1 sur motif présent) :
  `node -e "process.exit(require('child_process').spawnSync('git',['grep','-qIE','sk-[A-Za-z0-9]{20}|eyJ[A-Za-z0-9_-]{30}|BEGIN [A-Z ]*PRIVATE KEY','--','.',':!.scratch']).status===1?0:1)"`
- `evaluator.checks` : retirer `linter_and_typecheck` et `domain_verification` (ni linter ni règle métier ; la porte refuse aussi une entrée `required: false` non renseignée).

Puis rescellage (`scratch.ps1 seal`) et commit sur main. Commandes non essayées dans la porte.
