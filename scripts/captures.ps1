#Requires -Version 7
<# Captures des vues sur les fixtures, navigateur sans tête, serveur sur 127.0.0.1 seulement.
   Rien n'est modifié dans le dépôt : web/ et fixtures/ sont copiés dans un dossier temporaire,
   où le thème (web/theme de ce worktree) est injecté avec -Theme.
   Exemple : pwsh -File scripts\captures.ps1 -Theme -Commentaire "pilules et halos" #>
param(
  [switch]$Theme,
  [string]$Racine = (Split-Path $PSScriptRoot),   # worktree dont on montre web/ (lecture seule)
  [string]$Lot = 'design-theme',
  [string]$Commentaire = '',
  [string]$Sortie
)
$ErrorActionPreference = 'Stop'
$ici = Split-Path $PSScriptRoot
if (-not $Sortie) {
  # Dépôt d'origine : les images survivent à la suppression du worktree.
  $commun = git -C $ici rev-parse --path-format=absolute --git-common-dir
  $Sortie = Join-Path (Split-Path $commun) '.scratch\reports\captures'
}
$nav = @("${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe",
  "$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe",
  "$env:ProgramFiles\Google\Chrome\Application\chrome.exe") | Where-Object { Test-Path $_ } | Select-Object -First 1
if (-not $nav) { throw 'Ni Edge ni Chrome trouvé' }

$tmp = Join-Path ([IO.Path]::GetTempPath()) "captures-$PID"
$serveur = $null
try {
  New-Item -ItemType Directory -Force $tmp, $Sortie | Out-Null
  Copy-Item (Join-Path $Racine 'web'), (Join-Path $Racine 'fixtures') $tmp -Recurse
  $page = Join-Path $tmp 'web\index.html'
  $ajout = ''
  if ($Theme) {
    New-Item -ItemType Directory -Force (Join-Path $tmp 'web\theme') | Out-Null
    Copy-Item (Join-Path $ici 'web\theme\*') (Join-Path $tmp 'web\theme') -Recurse -Force
    $ajout += '<link rel="stylesheet" href="theme/theme.css">'
  }
  $vues = [ordered]@{}
  foreach ($f in Get-ChildItem (Join-Path $tmp 'fixtures') -Filter *.json) { $vues[$f.BaseName] = "f=$($f.BaseName)" }
  # Vue avec un clic : seulement si l'interaction (B3b) est présente.
  if (Test-Path (Join-Path $tmp 'web\panneaux.mjs')) {
    Set-Content (Join-Path $tmp 'web\clic.js') @'
const cible = new URLSearchParams(location.search).get('clic');
const essai = setInterval(() => {
  const n = cible && document.querySelector(`.noeud[data-id="${cible}"]`);
  if (n) { clearInterval(essai); n.dispatchEvent(new MouseEvent('click', { bubbles: true })); }
}, 100);
'@
    $ajout += '<script src="clic.js" defer></script>'
    $vues['depot-alpha-focus-porte'] = 'f=depot-alpha&clic=g'
  }
  if ($ajout) { (Get-Content $page -Raw).Replace('</head>', "$ajout</head>") | Set-Content $page }

  # Port libre demandé au système, puis marque propre à ce lancement : jamais le serveur d'un autre.
  $libre = [Net.Sockets.TcpListener]::new([Net.IPAddress]::Loopback, 0)
  $libre.Start(); $Port = $libre.LocalEndpoint.Port; $libre.Stop()
  $marque = [guid]::NewGuid().ToString('N')
  Set-Content (Join-Path $tmp 'marque.txt') $marque -NoNewline
  $serveur = Start-Process python -PassThru -WindowStyle Hidden -ArgumentList '-m', 'http.server', $Port, '--bind', '127.0.0.1', '--directory', "`"$tmp`""
  $pret = $false
  foreach ($i in 1..50) {
    try { $pret = (Invoke-RestMethod "http://127.0.0.1:$Port/marque.txt" -TimeoutSec 1) -eq $marque; break } catch { Start-Sleep -Milliseconds 100 }
  }
  if (-not $pret -or $serveur.HasExited) { throw "Serveur local absent sur le port $Port" }

  $date = Get-Date -Format 'yyyyMMdd-HHmm'
  $index = Join-Path $Sortie 'INDEX.md'
  if (-not (Test-Path $index)) { Set-Content $index "# Captures`n`n| date | image | vue | lot | commentaire |`n|---|---|---|---|---|" }
  foreach ($vue in $vues.Keys) {
    $nom = "$date-$vue$(if ($Theme) { '-theme' }).png"
    $image = Join-Path $Sortie $nom
    Remove-Item $image -ErrorAction Ignore   # une image de la même minute ne vaut pas preuve
    Start-Process $nav -Wait -ArgumentList '--headless', '--disable-gpu', '--hide-scrollbars', "--user-data-dir=`"$tmp\profil`"",
      '--window-size=1440,1200', '--virtual-time-budget=3000', "--screenshot=`"$image`"", "`"http://127.0.0.1:$Port/web/index.html?src=fixture&$($vues[$vue])`""
    if (-not (Test-Path $image)) { throw "Capture absente : $vue" }
    Add-Content $index "| $date | $nom | $vue$(if ($Theme) { ' (thème)' }) | $Lot | $($Commentaire -replace '\|', '/') |"
    $image
  }
}
finally {
  if ($serveur -and -not $serveur.HasExited) { Stop-Process $serveur.Id -Force }
  if (Test-Path $tmp) { Remove-Item $tmp -Recurse -Force -ErrorAction SilentlyContinue }
}
