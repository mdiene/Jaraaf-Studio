#Requires -Version 7.0
<#
.SYNOPSIS
  Vérification « zéro régression » de scratch : compare une commande à une référence figée.
  Utile quand le projet est rouge au départ : la porte refuse toute régression sans exiger un état vert.
.DESCRIPTION
  Mode contrôle (défaut) : lance -Command, compare à .scratch/benchmarks/reference_suite.json[-Id].
    - code 0                                   : PASS
    - référence avec liste « ok » (lignes OK <nom>) : PASS si aucun test de la liste n'a cessé d'être OK
    - -CountRegex (nombre capturé)            : PASS si le nombre ne dépasse pas la référence
    - sinon                                    : PASS si le code de sortie est celui de la référence (rouge connu)
  Mode -Capture : lance -Command -Runs fois (3 par défaut), ne retient que ce qui est stable ;
    ce qui n'est pas stable va dans « flaky » et ne bloque pas.
  Ce script et la référence sont des chemins protégés : un agent exécutant ne les modifie pas.
#>
param(
    [Parameter(Mandatory = $true)][string]$Id,
    [Parameter(Mandatory = $true)][string]$Command,
    [string]$Repo = (Get-Location).Path,
    [string]$CountRegex = '',
    [switch]$Capture,
    [int]$Runs = 3
)
$ErrorActionPreference = 'Stop'
$refPath = Join-Path $Repo '.scratch/benchmarks/reference_suite.json'

function Invoke-Once {
    Push-Location $Repo
    try {
        $out = & pwsh -NoProfile -Command $Command 2>&1 | ForEach-Object { [string]$_ }
        $code = $LASTEXITCODE
    }
    finally { Pop-Location }
    $text = $out -join "`n"
    $ok = @([regex]::Matches($text, '(?m)^OK\s+(\S+)') | ForEach-Object { $_.Groups[1].Value } | Sort-Object -Unique)
    $count = $null
    if ($CountRegex) { $m = [regex]::Match($text, $CountRegex); if ($m.Success) { $count = [int]$m.Groups[1].Value } }
    [pscustomobject]@{ Code = $code; Ok = $ok; Count = $count; Tail = (($out | Select-Object -Last 8) -join "`n") }
}

function Read-Reference {
    if (Test-Path -LiteralPath $refPath) { return (Get-Content -LiteralPath $refPath -Raw | ConvertFrom-Json -AsHashtable) }
    return @{}
}

if ($Capture) {
    $results = 1..$Runs | ForEach-Object { Invoke-Once }
    $codes = @($results | ForEach-Object { $_.Code } | Sort-Object -Unique)
    $stable = $results[0].Ok
    foreach ($r in $results) { $stable = @($stable | Where-Object { $r.Ok -contains $_ }) }
    $union = @($results | ForEach-Object { $_.Ok } | Sort-Object -Unique)
    $counts = @($results | ForEach-Object { $_.Count } | Where-Object { $null -ne $_ })
    $entry = [ordered]@{
        exit_code    = $(if ($codes.Count -eq 1) { $codes[0] } else { -1 })
        ok           = $stable
        flaky        = @($union | Where-Object { $stable -notcontains $_ })
        count        = $(if ($counts.Count -gt 0) { ($counts | Measure-Object -Maximum).Maximum } else { $null })
        runs         = $Runs
        captured_utc = (Get-Date).ToUniversalTime().ToString('yyyy-MM-ddTHH:mm:ssZ')
        command      = $Command
    }
    $ref = Read-Reference
    $ref[$Id] = $entry
    New-Item -ItemType Directory -Force -Path (Split-Path $refPath) | Out-Null
    [System.IO.File]::WriteAllText($refPath, (($ref | ConvertTo-Json -Depth 10) + "`n"), (New-Object System.Text.UTF8Encoding($false)))
    Write-Host ("[capture {0}] code={1} ok={2} instables={3} compte={4} ({5} exécutions)" -f $Id, $entry.exit_code, $stable.Count, $entry.flaky.Count, $entry.count, $Runs)
    exit 0
}

$ref = Read-Reference
if (-not $ref.ContainsKey($Id)) { Write-Host "[$Id] FAIL : aucune référence figée (lancer -Capture)"; exit 1 }
$base = $ref[$Id]
$now = Invoke-Once

if ($base.exit_code -eq 0 -and $now.Code -ne 0) { Write-Host "[$Id] FAIL : la référence était verte"; Write-Host $now.Tail; exit 1 }
if (@($base.ok).Count -gt 0) {
    # la liste des tests OK de la référence prime sur le code de sortie : un code 0 avec des tests en moins est une régression
    $lost = @($base.ok | Where-Object { $now.Ok -notcontains $_ })
    if ($lost.Count -gt 0) { Write-Host "[$Id] FAIL : régression sur $($lost.Count) test(s) : $($lost -join ', ')"; exit 1 }
    Write-Host "[$Id] PASS : $($now.Ok.Count) OK, aucune régression sur $(@($base.ok).Count) tests de référence (code $($now.Code))"; exit 0
}
if ($now.Code -eq 0) { Write-Host "[$Id] PASS : code 0$(if ($base.exit_code -ne 0) { ' (amélioration par rapport à la référence rouge)' })"; exit 0 }
if ($CountRegex) {
    if ($null -eq $now.Count) { Write-Host "[$Id] FAIL : sortie illisible (compte absent)"; Write-Host $now.Tail; exit 1 }
    if ($now.Count -le [int]$base.count) { Write-Host "[$Id] PASS : $($now.Count) <= référence $($base.count) (rouge connu)"; exit 0 }
    Write-Host "[$Id] FAIL : $($now.Count) > référence $($base.count)"; exit 1
}
if (@($base.ok).Count -gt 0) {
    $lost = @($base.ok | Where-Object { $now.Ok -notcontains $_ })
    if ($lost.Count -eq 0) { Write-Host "[$Id] PASS : $($now.Ok.Count) OK, aucune régression sur $(@($base.ok).Count) tests de référence (rouge connu)"; exit 0 }
    Write-Host "[$Id] FAIL : régression sur $($lost.Count) test(s) : $($lost -join ', ')"; exit 1
}
if ($now.Code -eq [int]$base.exit_code) { Write-Host "[$Id] PASS : code $($now.Code) identique à la référence (rouge connu)"; exit 0 }
Write-Host "[$Id] FAIL : code $($now.Code), référence $($base.exit_code)"; Write-Host $now.Tail; exit 1
