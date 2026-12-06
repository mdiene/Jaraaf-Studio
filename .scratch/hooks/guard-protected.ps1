#Requires -Version 7.0
# scratch-guard 0.7 : hook PreToolUse de scratch (Write, Edit, MultiEdit, NotebookEdit, Bash, PowerShell).
# - Bloque (code 2) l'écriture d'un chemin protégé. La racine est celle du dépôt ou du worktree qui contient le fichier visé
#   (git rev-parse --show-toplevel) ; la liste du dépôt commun (git rev-parse --git-common-dir) fait foi.
# - Nouveau fichier de test : permis ; test existant : bloqué, sauf s'il est listé sous « Tests modifiés » de la spécification du lot.
# - Bloque toujours « scratch.ps1 accord » : l'accord est réservé à Moussa, même avec la dérogation.
# Pour Bash et PowerShell, l'inspection est heuristique : le verrou complet reste la porte du lot (scratch.ps1 gate).
# À déclarer avec "onFailure": "block". Dérogation : SCRATCH_ALLOW_PROTECTED=1, posée par Moussa au lancement.

# 0.13 (K15g) : fermé en cas de panne, même si Claude Code ignore onFailure : toute erreur non prévue = refus (code 2).
trap { [Console]::Error.WriteLine("scratch : crochet du noyau en erreur ($($_.Exception.Message)), action bloquée par prudence."); exit 2 }
$raw = [Console]::In.ReadToEnd()
try { $evt = $raw | ConvertFrom-Json } catch {
    [Console]::Error.WriteLine('scratch : entrée du hook illisible, action bloquée par prudence.')
    exit 2
}
$tool = [string]$evt.tool_name
$inp = $evt.tool_input

if ($tool -in @('Bash', 'PowerShell') -and [string]$inp.command -match '(?i)(scratch|tabax)\.ps1["'']?\s+accord\b') {   # 0.14 (K16) : alias tabax.ps1
    [Console]::Error.WriteLine('Tabax : scratch.ps1 accord (ou tabax.ps1 accord) est réservé à Moussa. Demande-lui de le lancer dans son terminal ; ne reformule pas la commande.')
    exit 2
}
# 0.8 : la liste fermée des commandes de Jaraaf (scratch-kit\jaraaf\commandes.json) est interdite en écriture aux agents, même avec la dérogation.
$catRe = '(?i)jaraaf[\\/]+(commandes|jaraaf\.config|noyau)\.json'   # 0.10 : jaraaf.config.json porte les chemins C ; 0.11 : noyau inviolable
$catPath = $null; foreach ($k in @('file_path', 'notebook_path', 'path')) { if ($inp -and $inp.PSObject.Properties[$k]) { $catPath = [string]$inp.$k; break } }
$catCmd = [string]$(if ($inp -and $inp.PSObject.Properties['command']) { $inp.command } else { '' })
if (($tool -in @('Write', 'Edit', 'MultiEdit', 'NotebookEdit') -and $catPath -match $catRe) -or
    ($tool -in @('Bash', 'PowerShell') -and $catCmd -match $catRe -and $catCmd -match '(?i)(>|\btee\b|sed\s+-i|perl\s+-pi|Set-Content|Add-Content|Out-File|Copy-Item|Move-Item|Remove-Item|New-Item|\bcp\b|\bmv\b|\brm\b|WriteAll)')) {
    [Console]::Error.WriteLine('scratch : jaraaf\commandes.json (liste fermée des commandes, rescellée par jaraaf.ps1 sceller-commandes) et jaraaf.config.json (chemins C, réglages des projets) sont réservés à Moussa. Ne reformule pas la commande.')
    exit 2
}
# 0.12 (K12a) : noyau inviolable appliqué aux agents, même avec la dérogation. Fichiers internes de Git, ~/.gitconfig et clés locales
# de scratch jamais écrits ; commandes du noyau (copie .scratch/hooks/noyau.json posée par refresh ; absente = contrôle sauté).
if ($tool -in @('Write', 'Edit', 'MultiEdit', 'NotebookEdit') -and $catPath -match '(?i)(^|[\\/])\.git[\\/]+(config$|hooks([\\/]|$))|(^|[\\/])\.(gitconfig|git-credentials)$|[\\/]AppData[\\/]+Local[\\/]+scratch[\\/]|\.gatekey$') {
    [Console]::Error.WriteLine("scratch : écriture refusée ($catPath) : fichiers internes de Git et clés de scratch réservés à Moussa. Ne reformule pas la commande.")
    exit 2
}
# 0.15 (K19b) : l'accord de Moussa (jaraaf.ps1 autoriser) se donne dans la fenêtre Jaraaf, jamais depuis une session qui code
if ($tool -in @('Bash', 'PowerShell') -and $catCmd -match '(?i)jaraaf\.ps1[\x22'']?\s+autoriser\b') {
    [Console]::Error.WriteLine("scratch : jaraaf.ps1 autoriser se lance seulement dans la fenêtre Jaraaf, avec l'accord de Moussa. Ne reformule pas la commande.")
    exit 2
}
$noyauFile = Join-Path $PSScriptRoot 'noyau.json'
if ($tool -in @('Bash', 'PowerShell') -and $catCmd -and (Test-Path -LiteralPath $noyauFile)) {
    try { $regles = @((Get-Content -LiteralPath $noyauFile -Raw | ConvertFrom-Json).commandes) } catch { [Console]::Error.WriteLine('scratch : noyau.json illisible, commande bloquée par prudence.'); exit 2 }
    foreach ($r in $regles) {
        if ([regex]::IsMatch($catCmd, [string]$r.re)) {
            [Console]::Error.WriteLine("scratch : commande refusée, elle touche le noyau inviolable (règle $($r.id)). Le push reste à Moussa (scratch.ps1 pousser). Ne reformule pas la commande.")
            exit 2
        }
    }
}
if ($env:SCRATCH_ALLOW_PROTECTED -eq '1') { exit 0 }

$projectDir = $(if ($env:CLAUDE_PROJECT_DIR) { $env:CLAUDE_PROJECT_DIR } else { (Get-Location).Path })
$cwd = $(if ($evt.PSObject.Properties['cwd'] -and $evt.cwd) { [string]$evt.cwd } else { $projectDir })
$cache = @{}

function Get-RepoInfo([string]$Dir) {
    # Racine du dépôt (ou du worktree) contenant $Dir, dépôt commun, liste protégée, configuration.
    $d = $Dir
    while ($d -and -not (Test-Path -LiteralPath $d -PathType Container)) { $d = Split-Path -Parent $d }
    if (-not $d) { $d = $projectDir }
    if ($cache.ContainsKey($d)) { return $cache[$d] }
    $top = [string](& git -C $d rev-parse --show-toplevel 2>$null)
    $common = [string](& git -C $d rev-parse --path-format=absolute --git-common-dir 2>$null)
    if (-not $top) { $top = $projectDir; $common = '' }
    $top = ([System.IO.Path]::GetFullPath($top) -replace '\\', '/').TrimEnd('/')
    $main = $top
    if ($common) { $c = ([System.IO.Path]::GetFullPath($common) -replace '\\', '/').TrimEnd('/'); $main = $(if ($c -match '/\.git$') { $c.Substring(0, $c.Length - 5) } else { $c }) }
    $list = @("$main/.scratch/protected-paths.txt", "$top/.scratch/protected-paths.txt") | Where-Object { Test-Path -LiteralPath $_ } | Select-Object -First 1
    $patterns = @($(if ($list) { Get-Content -LiteralPath $list | ForEach-Object { $_.Trim() } | Where-Object { $_ -and -not $_.StartsWith('#') } }))
    $cfgFile = @("$top/.scratch/scratch.config.json", "$main/.scratch/scratch.config.json") | Where-Object { Test-Path -LiteralPath $_ } | Select-Object -First 1
    $cfg = $null
    if ($cfgFile) { try { $cfg = Get-Content -LiteralPath $cfgFile -Raw | ConvertFrom-Json } catch { } }
    $info = [pscustomobject]@{ Top = $top; Patterns = $patterns; Cfg = $cfg; Listed = $null }
    $cache[$d] = $info
    return $info
}

function ConvertTo-GlobRegex([string]$Glob) {
    $g = ($Glob -replace '\\', '/').Trim(); $sb = New-Object System.Text.StringBuilder('^')
    for ($i = 0; $i -lt $g.Length; $i++) {
        $ch = $g[$i]
        if ($ch -eq '*' -and $i + 1 -lt $g.Length -and $g[$i + 1] -eq '*') { if ($i + 2 -lt $g.Length -and $g[$i + 2] -eq '/') { [void]$sb.Append('(.*/)?'); $i += 2 } else { [void]$sb.Append('.*'); $i++ } }
        elseif ($ch -eq '*') { [void]$sb.Append('[^/]*') } elseif ($ch -eq '?') { [void]$sb.Append('[^/]') } else { [void]$sb.Append([regex]::Escape([string]$ch)) }
    }
    return $sb.Append('$').ToString()
}

function Test-IsTest([string]$Rel, $Info) {
    if ($Rel -match '^\.(scratch|claude)/') { return $false }
    $globs = @($(if ($Info.Cfg -and $Info.Cfg.lot -and $Info.Cfg.lot.tests_globs) { $Info.Cfg.lot.tests_globs } else { @('**/test/**', '**/tests/**', '**/__tests__/**', '**/e2e/**', '**/*.test.*', '**/*.spec.*', '**/*_test.*', '**/test_*.py', '**/scripts/test-*') }))
    foreach ($g in $globs) { if ($Rel -match (ConvertTo-GlobRegex ([string]$g))) { return $true } }
    return $false
}

function Get-ListedTests($Info) {
    # « ## Tests modifiés » de la spécification du lot courant (branche lot/<lot>).
    if ($null -ne $Info.Listed) { return $Info.Listed }
    $items = @()
    $branch = [string](& git -C $Info.Top branch --show-current 2>$null)
    if ($branch -match '^lot/(.+)$') {
        $specDir = $(if ($Info.Cfg -and $Info.Cfg.lot -and $Info.Cfg.lot.spec_dir) { [string]$Info.Cfg.lot.spec_dir } else { 'docs/specs' })
        $spec = "$($Info.Top)/$specDir/$($Matches[1]).md"
        if (Test-Path -LiteralPath $spec) {
            $in = $false
            foreach ($line in Get-Content -LiteralPath $spec) {
                if ($line -match '^##\s+') { $in = ($line -match '(?i)tests\s+modifi'); continue }
                if ($in -and $line -match '^\s*[-*]\s+(.+)$') { $v = ($Matches[1].Trim() -split '\s+[:(—-]\s|\s+\(')[0].Trim().Trim('`').Trim(); if ($v) { $items += ($v -replace '\\', '/') } }
            }
        }
    }
    $Info.Listed = $items
    return $items
}

function Test-Protected([string]$p) {
    $n = ($p -replace '\\', '/').Trim('"', "'")
    if (-not $n) { return $false }
    try { $abs = ([System.IO.Path]::GetFullPath($(if ([System.IO.Path]::IsPathRooted($n)) { $n } else { Join-Path $cwd $n })) -replace '\\', '/') } catch { return $false }
    $info = Get-RepoInfo (Split-Path -Parent $abs)
    if (-not $abs.StartsWith($info.Top + '/', [System.StringComparison]::OrdinalIgnoreCase)) { return $false }
    $rel = $abs.Substring($info.Top.Length + 1)
    if ($rel -match '(^|/)\.scratch/quarantine/') { return $false }
    $hit = $false
    foreach ($pat in $info.Patterns) { if ($rel -match $pat) { $hit = $true; break } }
    if (-not $hit) { return $false }
    if (Test-IsTest $rel $info) {
        if (-not (Test-Path -LiteralPath $abs)) { return $false }          # nouveau fichier de test : permis (décision du 24/11/2026)
        if ((Get-ListedTests $info) -contains $rel) { return $false }     # test existant listé sous « Tests modifiés »
    }
    return $true
}

if ($tool -in @('Write', 'Edit', 'MultiEdit', 'NotebookEdit')) {
    $path = $null
    foreach ($k in @('file_path', 'notebook_path', 'path')) {
        if ($inp -and $inp.PSObject.Properties[$k]) { $path = [string]$inp.$k; break }
    }
    if ($path -and (Test-Protected $path)) {
        [Console]::Error.WriteLine("scratch : écriture bloquée sur un chemin protégé ($path). Un nouveau fichier de test est permis ; pour un test existant ou une vérification, proposer dans .scratch/quarantine/ ou demander à Moussa.")
        exit 2
    }
    exit 0
}

if ($tool -eq 'Bash' -or $tool -eq 'PowerShell') {
    $cmd = [string]$inp.command
    if ([string]::IsNullOrWhiteSpace($cmd)) { exit 0 }
    # Cibles d'écriture probables : après une redirection, ou argument d'une commande d'écriture.
    $targets = @()
    foreach ($m in [regex]::Matches($cmd, '(?:>>?|\|\s*tee(?:\s+-a)?)\s*("[^"]+"|''[^'']+''|\S+)')) { $targets += $m.Groups[1].Value }
    $writers = '(?i)\b(sed\s+-i|perl\s+-pi|rm|del|mv|cp|move|copy|Set-Content|Add-Content|Out-File|Remove-Item|Move-Item|Copy-Item|New-Item|git\s+(checkout|restore|rm|mv))\b'
    if ($cmd -match $writers) {
        foreach ($tok in [regex]::Split($cmd, '\s+')) { if ($tok -match '[/\\.]') { $targets += $tok } }
    }
    foreach ($t in $targets) {
        if (Test-Protected $t) {
            [Console]::Error.WriteLine("scratch : commande bloquée, elle semble modifier un chemin protégé ($t). Proposer dans .scratch/quarantine/ ou demander à Moussa.")
            exit 2
        }
    }
}
exit 0
