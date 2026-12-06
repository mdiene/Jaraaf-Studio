#requires -Version 7
# Analyse syntaxique et BOM de tous les .ps1 du projet (hors .scratch)
$racine = Split-Path $PSScriptRoot
$fautes = 0
foreach ($f in Get-ChildItem $racine -Recurse -Filter *.ps1 | Where-Object { [IO.Path]::GetRelativePath($racine, $_.FullName) -notmatch '^\.' }) {
    $erreurs = $null
    $null = [Management.Automation.Language.Parser]::ParseFile($f.FullName, [ref]$null, [ref]$erreurs)
    foreach ($e in $erreurs) { $fautes++; "$($f.FullName):$($e.Extent.StartLineNumber) : $($e.Message)" }
    $tete = [IO.File]::ReadAllBytes($f.FullName)
    if ($tete.Length -lt 3 -or $tete[0] -ne 0xEF -or $tete[1] -ne 0xBB -or $tete[2] -ne 0xBF) { $fautes++; "$($f.FullName) : BOM UTF-8 manquant" }
}
"$fautes faute(s)"
exit [int]($fautes -gt 0)
