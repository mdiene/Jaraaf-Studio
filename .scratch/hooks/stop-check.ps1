#Requires -Version 7.0
# Hook Stop de scratch (0.8) : clôture demandée par Jaraaf, puis vérification rapide quand des fichiers ont changé.
# Code 2 = Claude reprend le travail avec la sortie (stderr) ; Claude Code lève le blocage après huit refus de suite.
# La suite complète et le jeton signé restent à la porte (scratch.ps1 gate), pas ici.

$root = $(if ($env:CLAUDE_PROJECT_DIR) { $env:CLAUDE_PROJECT_DIR } else { (Get-Location).Path })

# Clôture demandée par Jaraaf (jaraaf.ps1 cloturer, trousse 0.8) : <JARAAF_DIR>\<projet>\cloture.flag, projet trouvé par son dépôt
# dans jaraaf.config.json. Une seule relance (stop_hook_active) : l'agent finit l'étape, met à jour HANDOFF et état, puis s'arrête.
$entree = $null
if ([Console]::IsInputRedirected) { try { $entree = [Console]::In.ReadToEnd() | ConvertFrom-Json } catch { } }
$dejaRelance = ($entree -and $entree.PSObject.Properties['stop_hook_active'] -and $entree.stop_hook_active -eq $true)
$jDir = $(if ($env:JARAAF_DIR) { $env:JARAAF_DIR } else { 'C:\IT-Mozaic\jaraaf' })
$jCfg = Join-Path $jDir 'jaraaf.config.json'
# 0.28 (K29g) : une fin de tour de plus dans le battement de la session (hors relance du crochet) ; jamais bloquant
if (-not $dejaRelance -and $entree -and $entree.PSObject.Properties['session_id'] -and $entree.session_id -and (Test-Path -LiteralPath $jCfg)) {
    try {
        $common0 = [string](& git -C $root rev-parse --path-format=absolute --git-common-dir 2>$null)
        $main0 = $(if ($common0) { Split-Path -Parent ([System.IO.Path]::GetFullPath($common0)) } else { $root })
        $n0 = { param($p) ([System.IO.Path]::GetFullPath($p) -replace '\\', '/').TrimEnd('/').ToLowerInvariant() }
        foreach ($d0 in (Get-Content -LiteralPath $jCfg -Raw | ConvertFrom-Json).depots.PSObject.Properties) {
            if ((& $n0 ([string]$d0.Value)) -ne (& $n0 $main0)) { continue }
            $bf = Join-Path $jDir "$($d0.Name)/battements/$(([string]$entree.session_id) -replace '[^\w.-]', '_').json"
            if (Test-Path -LiteralPath $bf) { $b0 = Get-Content -LiteralPath $bf -Raw | ConvertFrom-Json; $b0.tours = [int]$b0.tours + 1; $b0.sous_agent = ''; $b0.ts = (Get-Date).ToUniversalTime().ToString('yyyy-MM-ddTHH:mm:ssZ'); [System.IO.File]::WriteAllText("$bf.tmp", ($b0 | ConvertTo-Json -Compress) + "`
"); Move-Item -LiteralPath "$bf.tmp" -Destination $bf -Force }
        }
    }
    catch { }
}
if (-not $dejaRelance -and (Test-Path -LiteralPath $jCfg)) {
    try {
        $common = [string](& git -C $root rev-parse --path-format=absolute --git-common-dir 2>$null)
        $main = $(if ($common) { Split-Path -Parent ([System.IO.Path]::GetFullPath($common)) } else { $root })
        $norm = { param($p) ([System.IO.Path]::GetFullPath($p) -replace '\\', '/').TrimEnd('/').ToLowerInvariant() }
        foreach ($d in (Get-Content -LiteralPath $jCfg -Raw | ConvertFrom-Json).depots.PSObject.Properties) {
            $flag = Join-Path (Join-Path $jDir $d.Name) 'cloture.flag'
            if ((& $norm ([string]$d.Value)) -eq (& $norm $main) -and (Test-Path -LiteralPath $flag)) {
                [Console]::Error.WriteLine("Jaraaf : clôture demandée ($((Get-Content -LiteralPath $flag -Raw).Trim())). Termine l'étape en cours sans en commencer une autre, mets à jour ton HANDOFF et ton état Jaraaf (statut pret_clear, ou en_pause si le lot reste ouvert), puis arrête-toi.")
                exit 2
            }
        }
    }
    catch { }
}
# 0.13 (K15c) : coupe-circuit déclenché par la porte (.scratch/coupe-circuit-<lot>.md, deux échecs de suite) : une relance, avec la consigne.
if (-not $dejaRelance) {
    $cb = @(Get-ChildItem -LiteralPath (Join-Path $root '.scratch') -Filter 'coupe-circuit-*.md' -File -ErrorAction SilentlyContinue | Select-Object -First 1)
    if ($cb.Count) {
        [Console]::Error.WriteLine("scratch : coupe-circuit déclenché ($($cb[0].Name)). Arrête ce lot : état Jaraaf en_pause, ticket C « coupe-circuit », HANDOFF avec l'impasse ; reprise dans une session neuve avec une spécification reformulée. Ne relance pas la même vérification.")
        exit 2
    }
}
$cfgPath = Join-Path $root '.scratch/scratch.config.json'
if (-not (Test-Path -LiteralPath $cfgPath)) { exit 0 }

try { $cfg = Get-Content -LiteralPath $cfgPath -Raw | ConvertFrom-Json } catch { exit 0 }
if ($cfg.harness.stop_hook_enabled -ne $true) { exit 0 }
$cmd = [string]$cfg.harness.fast_check_command
if ([string]::IsNullOrWhiteSpace($cmd) -or $cmd -match '\{\{') { exit 0 }

Push-Location $root
try {
    $changed = @(git status --porcelain 2>$null)
    if ($changed.Count -eq 0) { exit 0 }
    $out = & pwsh -NoProfile -Command $cmd 2>&1
    if ($LASTEXITCODE -ne 0) {
        $tail = (($out | Out-String) -split "`r?`n" | Select-Object -Last 40) -join "`n"
        [Console]::Error.WriteLine("scratch : la vérification rapide échoue ($cmd). Corrige avant de terminer.`n$tail")
        exit 2
    }
}
finally { Pop-Location }
exit 0
