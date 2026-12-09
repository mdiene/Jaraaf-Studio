#Requires -Version 7.0
# scratch-hook 0.5 : SessionStart (startup, resume, clear, compact).
# Réinjecte le registre des skills (.scratch/skills.md) et le HANDOFF de la session ; après compaction, aussi le bloc d'invariants de CLAUDE.md.
# La réinjection n'est pas garantie : les invariants critiques restent imposés par scratch.ps1 validate et gate.

[Console]::OutputEncoding = [System.Text.UTF8Encoding]::new($false)
$root = $(if ($env:CLAUDE_PROJECT_DIR) { $env:CLAUDE_PROJECT_DIR } else { (Get-Location).Path })
$source = 'startup'
if ([Console]::IsInputRedirected) {
    try {
        $raw = [Console]::In.ReadToEnd()
        if ($raw) { $j = $raw | ConvertFrom-Json -ErrorAction Stop; if ($j.source) { $source = [string]$j.source } }
    }
    catch { }
}

$skills = Join-Path $root '.scratch/skills.md'
if (Test-Path -LiteralPath $skills) {
    Write-Output "[scratch] Session ($source) : appliquer ce registre de skills."
    Write-Output (Get-Content -LiteralPath $skills -Raw).Trim()
}

# HANDOFF : celui du lot (branche lot/<lot>), sinon .claude/HANDOFF.md
$branch = ''
try { $branch = [string](& git -C $root branch --show-current 2>$null) } catch { }
$cands = @()
if ($branch -match '^lot/(.+)$') { $cands += (Join-Path $root ".claude/HANDOFF-$($Matches[1]).md") }
$cands += (Join-Path $root '.claude/HANDOFF.md')
$h = $cands | Where-Object { Test-Path -LiteralPath $_ } | Select-Object -First 1
if ($h) {
    Write-Output ''
    Write-Output "[scratch] HANDOFF de reprise ($([System.IO.Path]::GetFileName($h))) : reprendre à « Prochaine action exacte », ne pas refaire les impasses."
    Write-Output ((Get-Content -LiteralPath $h -TotalCount 30) -join "`n")
}

# 0.19 (K24) : index Xamxam du dépôt, seul fichier de savoir chargé au démarrage
$index = Join-Path $root '.xamxam/INDEX.md'
if (Test-Path -LiteralPath $index) {
    Write-Output ''
    Write-Output '[scratch] Xamxam (.xamxam/INDEX.md) : avant de coder, tabax.ps1 xamxam chercher -Mots "<mots>".'
    Write-Output ((Get-Content -LiteralPath $index -TotalCount 60) -join "`n")
}

if ($source -eq 'compact') {
    $file = Join-Path $root 'CLAUDE.md'
    if (Test-Path -LiteralPath $file) {
        $text = Get-Content -LiteralPath $file -Raw
        if ($text -match '(?s)<!-- scratch:begin -->(.*?)<!-- scratch:end -->') {
            Write-Output ''
            Write-Output '[scratch] Rappel après compaction : relire ces invariants, la spécification du lot et chercher dans Xamxam (tabax.ps1 xamxam chercher) avant d''agir.'
            Write-Output $Matches[1].Trim()
        }
    }
}
exit 0
