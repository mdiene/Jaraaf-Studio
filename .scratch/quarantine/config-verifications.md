# Proposition : vérifications de la porte (.scratch/scratch.config.json, protégé)

Aujourd'hui les quatre vérifications valent `{{...}}` : la porte rend FAIL sur tout lot.

- `evaluator.fast_checks[fast].command` et `harness.fast_check_command` : `node --test tests/*.test.mjs`
- `evaluator.checks[unit_and_integration_tests].command` : `node --test tests/*.test.mjs`
- `evaluator.checks[secret_scan].command` : `pwsh -NoProfile -Command "git grep -qIE 'sk-[A-Za-z0-9]{20}|eyJ[A-Za-z0-9_-]{30}|BEGIN [A-Z ]*PRIVATE KEY' -- . ':!.scratch'; if ($LASTEXITCODE -eq 1) { exit 0 } else { exit 1 }"`
- `evaluator.checks` : retirer `linter_and_typecheck` et `domain_verification` (ni linter ni règle métier ; la porte refuse aussi une entrée `required: false` non renseignée).

Puis rescellage (`scratch.ps1 seal`) et commit sur main. Commandes non essayées dans la porte.
