# Proposition : commandes de vérification de samm (.scratch/scratch.config.json, protégé et scellé)

| Clé | Valeur proposée |
|---|---|
| harness.fast_check_command, fast_checks[fast] | `pwsh -NoProfile -File tests/run.ps1` |
| checks[unit_and_integration_tests] | `pwsh -NoProfile -File tests/run.ps1` |
| checks[linter_and_typecheck] | `pwsh -NoProfile -File tests/lint.ps1` (analyse syntaxique des .ps1 par le parseur PowerShell) |
| checks[domain_verification] | `pwsh -NoProfile -File tests/run.ps1` (les refus 403, 405, 404 sont les invariants du projet) |
| checks[secret_scan] | `betterleaks git . --log-opts="$env:SCRATCH_BASE..HEAD" --redact=100 --no-banner` |

`tests/run.ps1` et `tests/lint.ps1` sont livrés par le lot M1a, sans dépendance. betterleaks est déjà installé.
À confirmer aussi : criticité 2 (`validated_by_human`) et chemins C `serveur/**`, `gardien/**`, `actions/**` (SPEC section 7).
