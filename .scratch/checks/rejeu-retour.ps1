#Requires -Version 7.0
<#
.SYNOPSIS
  rejeu-retour.ps1 (trousse 0.12, K4) : rejoue le retour arrière des migrations ajoutées par le lot sur une base jetable.
.DESCRIPTION
  Migrations ajoutées entre SCRATCH_BASE et HEAD (lot.migrations_globs de .scratch/scratch.config.json), fichiers *down.sql exclus.
  1. -Preparer (facultatif) amène la base jetable au niveau du lot, par exemple : bash scripts/replay-migrations.sh --keep
  2. retours arrière appliqués de la migration la plus récente à la plus ancienne (lot.rollback_patterns) ;
  3. migrations appliquées de nouveau, de la plus ancienne à la plus récente : le retour arrière est complet et la migration rejouable ;
  4. -Nettoyer (facultatif) supprime la base jetable, même en cas d'échec.
  -Psql est une commande qui lit le SQL sur l'entrée standard et s'arrête à la première erreur, sans shell, par exemple :
  docker exec -i soma-pg-replay psql -q -U soma -d soma_rh -v ON_ERROR_STOP=1
  Code 0 : rejeu correct ou aucune migration ajoutée ; 1 : échec ; 2 : base du lot inconnue. Jamais la base persistante.
  Ce script est un chemin protégé (.scratch/checks/) : un agent exécutant ne le modifie pas.
#>
param(
    [Parameter(Mandatory = $true)][string]$Psql,
    [string]$Preparer = '',
    [string]$Nettoyer = '',
    [string]$Base = $env:SCRATCH_BASE,
    [string]$Repo = (Get-Location).Path,
    [int]$DelaiSec = 600
)
$ErrorActionPreference = 'Stop'
function Split-Argv([string]$c) { return @([regex]::Matches($c, '"([^"]*)"|''([^'']*)''|(\S+)') | ForEach-Object { if ($_.Groups[1].Success) { $_.Groups[1].Value } elseif ($_.Groups[2].Success) { $_.Groups[2].Value } else { $_.Groups[3].Value } }) }
function ConvertTo-GlobRegex([string]$Glob) {
    $g = ($Glob -replace '\\', '/').Trim(); $sb = New-Object System.Text.StringBuilder('^')
    for ($i = 0; $i -lt $g.Length; $i++) {
        $ch = $g[$i]
        if ($ch -eq '*' -and $i + 1 -lt $g.Length -and $g[$i + 1] -eq '*') { if ($i + 2 -lt $g.Length -and $g[$i + 2] -eq '/') { [void]$sb.Append('(.*/)?'); $i += 2 } else { [void]$sb.Append('.*'); $i++ } }
        elseif ($ch -eq '*') { [void]$sb.Append('[^/]*') } elseif ($ch -eq '?') { [void]$sb.Append('[^/]') } else { [void]$sb.Append([regex]::Escape([string]$ch)) }
    }
    return $sb.Append('$').ToString()
}
function Invoke-Sql([string]$File) {
    # SQL du fichier envoyé sur l'entrée standard de -Psql (programme et arguments, sans shell)
    $argv = @(Split-Argv $Psql)
    $psi = [System.Diagnostics.ProcessStartInfo]::new($argv[0])
    foreach ($a in @($argv | Select-Object -Skip 1)) { $psi.ArgumentList.Add($a) }
    $psi.UseShellExecute = $false; $psi.RedirectStandardInput = $true; $psi.RedirectStandardOutput = $true; $psi.RedirectStandardError = $true; $psi.WorkingDirectory = $Repo
    $p = [System.Diagnostics.Process]::Start($psi)
    $o = $p.StandardOutput.ReadToEndAsync(); $e = $p.StandardError.ReadToEndAsync()
    $p.StandardInput.Write([System.IO.File]::ReadAllText((Join-Path $Repo $File))); $p.StandardInput.Close()
    if (-not $p.WaitForExit($DelaiSec * 1000)) { try { $p.Kill($true) } catch { }; return [pscustomobject]@{ Code = -1; Err = "délai dépassé ($DelaiSec s)" } }
    $p.WaitForExit()
    return [pscustomobject]@{ Code = $p.ExitCode; Err = ((@($e.Result, $o.Result) -join "`n").Trim() -split "`r?`n" | Select-Object -Last 5) -join ' / ' }
}
function Invoke-Commande([string]$Cmd) { Push-Location -LiteralPath $Repo; try { & pwsh -NoProfile -Command $Cmd | Out-Host; return $LASTEXITCODE } finally { Pop-Location } }

if (-not $Base) { Write-Host 'rejeu-retour : base du lot inconnue (SCRATCH_BASE, posée par scratch.ps1 gate)'; exit 2 }
$cfg = $null; $cf = Join-Path $Repo '.scratch/scratch.config.json'
if (Test-Path -LiteralPath $cf) { $cfg = Get-Content -LiteralPath $cf -Raw | ConvertFrom-Json }
$mg = @($(if ($cfg -and $cfg.lot.PSObject.Properties['migrations_globs']) { @($cfg.lot.migrations_globs) }) | Where-Object { $_ }); if ($mg.Count -eq 0) { $mg = @('db/migrations/*.sql', 'supabase/migrations/*.sql', '**/migrations/*.sql') }
$rp = @($(if ($cfg -and $cfg.lot.PSObject.Properties['rollback_patterns']) { @($cfg.lot.rollback_patterns) }) | Where-Object { $_ }); if ($rp.Count -eq 0) { $rp = @('db/rollback/{nom}_down.sql', '{dossier}/{nom}.down.sql', '{dossier}/{nom}_down.sql') }
$ajouts = @(& git -C $Repo diff --name-only --diff-filter=A --no-renames "$Base..HEAD" 2>$null | ForEach-Object { ([string]$_) -replace '\\', '/' } | Where-Object { $_ -and $_ -notmatch '(?i)[._-]down\.sql$' } | Where-Object { $pp = $_; @($mg | Where-Object { $pp -match (ConvertTo-GlobRegex $_) }).Count -gt 0 } | Sort-Object)
if ($ajouts.Count -eq 0) { Write-Host 'rejeu-retour : aucune migration ajoutée par le lot'; exit 0 }
$paires = @(foreach ($m in $ajouts) {
        $nom = [System.IO.Path]::GetFileNameWithoutExtension($m); $dos = (Split-Path -Parent $m) -replace '\\', '/'
        $down = @($rp | ForEach-Object { ([string]$_).Replace('{nom}', $nom).Replace('{dossier}', $dos) } | Where-Object { Test-Path -LiteralPath (Join-Path $Repo $_) -PathType Leaf } | Select-Object -First 1)
        [pscustomobject]@{ up = $m; down = $(if ($down.Count) { $down[0] } else { '' }) }
    })
$sans = @($paires | Where-Object { -not $_.down })
if ($sans.Count) { Write-Host ("rejeu-retour : ECHEC, retour arrière absent : " + (($sans | ForEach-Object { $_.up }) -join ', ')); exit 1 }
function Invoke-Rejeu {
    if ($Preparer) { $pc = Invoke-Commande $Preparer; if ($pc -ne 0) { Write-Host "rejeu-retour : ECHEC, préparation de la base jetable (code $pc)"; return 1 } }
    foreach ($x in @($paires | Sort-Object up -Descending)) {
        $r = Invoke-Sql $x.down
        if ($r.Code -ne 0) { Write-Host "rejeu-retour : ECHEC, retour arrière $($x.down) (code $($r.Code)) : $($r.Err)"; return 1 }
        Write-Host "retour arrière appliqué : $($x.down)"
    }
    foreach ($x in $paires) {
        $r = Invoke-Sql $x.up
        if ($r.Code -ne 0) { Write-Host "rejeu-retour : ECHEC, migration rejouée après retour $($x.up) (code $($r.Code)) : $($r.Err)"; return 1 }
        Write-Host "migration rejouée : $($x.up)"
    }
    Write-Host "rejeu-retour : OK, $($paires.Count) migration(s) : retour arrière puis migration rejoués"
    return 0
}
$code = 1
try { $code = [int](Invoke-Rejeu | Select-Object -Last 1) }
finally { if ($Nettoyer) { $null = Invoke-Commande $Nettoyer } }
exit $code
