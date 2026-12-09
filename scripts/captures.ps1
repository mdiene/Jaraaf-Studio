#Requires -Version 7
<# Captures des vues sur les fixtures, navigateur sans tête, serveur sur 127.0.0.1 seulement.
   Rien n'est modifié dans le dépôt : web/ et fixtures/ sont copiés dans un dossier temporaire.
   Exemple : pwsh -File scripts\captures.ps1 -Commentaire "pilules et halos" #>
param(
  [string]$Racine = (Split-Path $PSScriptRoot),   # worktree dont on montre web/ (lecture seule)
  [string]$Lot = 'design-ref',
  [string]$Commentaire = '',
  [string]$Sortie,
  # Maquettes de référence (lecture seule), capturées à chaque série sous le préfixe ref-.
  [string]$References = 'C:\IT-Mozaic\scratch-kit\_essais\studio\html',
  [string]$Taille,        # « 1440,900 » : même fenêtre pour toutes les vues
  [string[]]$Seulement    # motifs -like des vues à capturer (ex. coque-*)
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
  $vues = [ordered]@{}
  foreach ($f in Get-ChildItem (Join-Path $tmp 'fixtures') -Filter *.json) { $vues[$f.BaseName] = "web/index.html?src=fixture&f=$($f.BaseName)" }
  if (Test-Path $References) {
    Copy-Item $References (Join-Path $tmp 'ref') -Recurse
    foreach ($f in Get-ChildItem (Join-Path $tmp 'ref') -Filter *.html) { $vues["ref-$($f.BaseName)"] = "ref/$($f.Name)" }
  }
  else { Write-Warning "Références absentes : $References" }
  # Vue avec un clic : seulement si l'interaction (B3b) est présente.
  if (Test-Path (Join-Path $tmp 'web\panneaux.mjs')) {
    Set-Content (Join-Path $tmp 'web\clic.js') @'
const lot = new URLSearchParams(location.search).has('lot');
const cible = new URLSearchParams(location.search).get('clic');
const mode = new URLSearchParams(location.search).get('mode');
const essai = setInterval(() => {
  const t = new URLSearchParams(location.search).has('paquet') && document.querySelector('#plan .paquet.urgent');
  if (t) { clearInterval(essai); t.click(); }
  const m = mode && [...document.querySelectorAll('#plan .modes button')].find(b => b.textContent === mode);
  if (m) { clearInterval(essai); m.click(); }
  const li = lot && document.querySelector('#lots li');
  if (li) { clearInterval(essai); li.click(); }
  const n = cible && document.querySelector(`.noeud[data-id="${cible}"]`);
  if (n) { clearInterval(essai); n.dispatchEvent(new MouseEvent('click', { bubbles: true })); }
  if (n && new URLSearchParams(location.search).has('carte')) document.querySelector('#zoom li')?.click();
}, 100);
'@
    (Get-Content $page -Raw).Replace('</head>', '<script src="clic.js" defer></script></head>') | Set-Content $page
    $vues['depot-alpha-focus-porte'] = 'web/index.html?src=fixture&f=depot-alpha&clic=g'
    $vues['depot-ticket-c-focus-jaraaf'] = 'web/index.html?src=fixture&f=depot-ticket-c&clic=j'
    $vues['depot-alpha-zoom-equipe'] = 'web/index.html?src=fixture&f=depot-alpha&clic=a'
    $vues['depot-equipe-zoom-inspecteur'] = 'web/index.html?src=fixture&f=depot-equipe&clic=a&carte=1'
    # Modes du plan (B12), large puis sous 900 px.
    foreach ($m in 'Paquets', 'Carte') {
      $vues["depot-plan-$($m.ToLower())"] = "web/index.html?src=fixture&f=depot-plan&mode=$m"
      $vues["depot-plan-$($m.ToLower())-etroit"] = "web/index.html?src=fixture&f=depot-plan&mode=$m"
    }
    # Panneau du paquet (B12-2).
    $vues['depot-plan-panneau'] = 'web/index.html?src=fixture&f=depot-plan&paquet=1'
    $vues['depot-plan-panneau-etroit'] = 'web/index.html?src=fixture&f=depot-plan&paquet=1'
    # Tiroir du lot (B6), large puis sous 900 px (suffixe -etroit).
    $vues['depot-beta-tiroir-lot'] = 'web/index.html?src=fixture&f=depot-beta&lot=1'
    $vues['depot-beta-tiroir-lot-etroit'] = 'web/index.html?src=fixture&f=depot-beta&lot=1'
  }

  # Plan du projet (B12) aussi sous 900 px.
  $vues['depot-plan-etroit'] = 'web/index.html?src=fixture&f=depot-plan'
  # Coque (B15) : chaque vue par son adresse ; sur l'ancienne page, l'adresse est sans effet (série avant).
  foreach ($v in 'accueil', 'circuit', 'plan', 'lots', 'equipe', 'journal') { $vues["coque-depot-$v"] = "web/index.html?src=fixture&f=depot-sessions#/$v" }
  $vues['coque-alpha-accueil'] = 'web/index.html?src=fixture&f=depot-alpha#/accueil'
  $vues['coque-amont-accueil'] = 'web/index.html?src=fixture&f=amont#/accueil'
  if ($Seulement) { foreach ($k in @($vues.Keys)) { if (-not ($Seulement | Where-Object { $k -like $_ })) { $vues.Remove($k) } } }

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
    $nom = if ($vue -like 'ref-*') { "ref-$date-$($vue.Substring(4)).png" } else { "$date-$vue.png" }
    $image = Join-Path $Sortie $nom
    Remove-Item $image -ErrorAction Ignore   # une image de la même minute ne vaut pas preuve
    $taille = if ($Taille) { $Taille } elseif ($vue -like '*plan*-etroit') { '800,3200' } elseif ($vue -like '*-etroit') { '800,1200' } elseif ($vue -like '*plan*') { '1440,2400' } else { '1440,1200' }
    Start-Process $nav -Wait -ArgumentList '--headless', '--disable-gpu', '--hide-scrollbars', "--user-data-dir=`"$tmp\profil`"",
      "--window-size=$taille", '--virtual-time-budget=3000', '--host-resolver-rules="MAP * ~NOTFOUND, EXCLUDE 127.0.0.1"',
      "--screenshot=`"$image`"", "`"http://127.0.0.1:$Port/$($vues[$vue])`""
    if (-not (Test-Path $image)) { throw "Capture absente : $vue" }
    Add-Content $index "| $date | $nom | $vue | $Lot | $($Commentaire -replace '\|', '/') |"
    $image
  }
}
finally {
  if ($serveur -and -not $serveur.HasExited) { Stop-Process $serveur.Id -Force }
  if (Test-Path $tmp) { Remove-Item $tmp -Recurse -Force -ErrorAction SilentlyContinue }
}
