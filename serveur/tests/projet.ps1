#requires -Version 7
# Tests de r2 (ADR-003) : GET /etat?projet=<nom>. pwsh -NoProfile -File serveur/tests/projet.ps1 (code 0 = tout passe)
$ErrorActionPreference = 'Stop'
$racine = Split-Path (Split-Path $PSScriptRoot)
$script:echecs = 0
function Assert($Condition, [string]$Nom) {
    if ($Condition) { "ok    $Nom" } else { $script:echecs++; "ECHEC $Nom" }
}

$tmp = Join-Path ([IO.Path]::GetTempPath()) "samm-projet-$PID"
$null = New-Item -ItemType Directory -Force $tmp
$serveur = $null
try {
    . (Join-Path $racine 'serveur/serveur.ps1')
    $s = [Net.Sockets.TcpListener]::new([Net.IPAddress]::Loopback, 0); $s.Start()
    $port = $s.LocalEndpoint.Port; $s.Stop()
    $fichier = Join-Path $tmp 'samm.config.json'
    @{ port = $port; adresses = @('127.0.0.1'); etat = 'etat-circuit.json'; journal = 'journal' } |
        ConvertTo-Json | Set-Content $fichier
    $config = Read-Config $fichier
    $config.ecoute = @('127.0.0.1')

    # Disposition de Jaraaf : l'amont, et un dossier par projet à côté de lui (noms synthétiques)
    $noms = 'soma-rh-main', 'jaraaf-studio'
    $amont = @{ schema = 'etat-circuit/1'; portee = 'amont'; projets = @($noms | ForEach-Object { @{ nom = $_; perime = $false } }) } | ConvertTo-Json -Depth 5
    Set-Content $config.etat $amont
    foreach ($n in $noms + 'cache') {
        $null = New-Item -ItemType Directory -Force (Join-Path $tmp $n)
        @{ schema = 'etat-circuit/1'; portee = 'depot'; projet = @{ nom = $n; perime = $false } } | ConvertTo-Json -Depth 5 |
            Set-Content (Join-Path $tmp $n 'etat-circuit.json')
    }
    $get = { param($c) Invoke-Requete $config GET $c '127.0.0.1' '127.0.0.1' }

    foreach ($n in $noms) {
        $r = & $get "/etat?projet=$n"
        Assert ($r.Code -eq 200 -and ($r.Corps | ConvertFrom-Json).projet.nom -ceq $n) "$n 200"
    }
    Assert ((& $get '/etat?x=1&projet=jaraaf-studio').Code -eq 200) 'autre paramètre ignoré'
    $r = & $get '/etat'
    Assert ($r.Code -eq 200 -and ($r.Corps | ConvertFrom-Json).portee -eq 'amont') 'sans paramètre : amont'
    Assert ((& $get '/etat?projet').Code -eq 200) "'projet' sans valeur : amont"
    Assert ((& $get '/etat?projet=cache').Code -eq 404) 'inconnu 404 (dossier présent mais hors liste)'
    Assert ((& $get '/etat?projet=mozaic-crm').Code -eq 404) 'inconnu 404'

    $long = 'a' * 65
    $pieges = '../etat-circuit.json', '..', '%2e%2e%2fsoma-rh-main', '..%2Fsoma-rh-main', 'soma-rh-main%00', 'soma-rh-main%0a',
        "soma-rh-main%0d%0a", 'soma-rh-main/', 'Soma-RH-main', 'SOMA-RH-MAIN', '', '%20soma-rh-main', 'soma-rh-main&projet=jaraaf-studio',
        'C:%5Cx', '%5C%5Cserveur%5Cpartage', $long, 'soma-rh-main%E2%80%8B'
    foreach ($p in $pieges) { Assert ((& $get "/etat?projet=$p").Code -eq 404) "piégé '$p' 404" }
    # Un nom piégé dans la liste amont elle-même n'atteint pas le disque
    Set-Content $config.etat (@{ portee = 'amont'; projets = @(@{ nom = '..' }, @{ nom = 'a/../soma-rh-main' }, @{ nom = "soma-rh-main`n" }, 'x', $null) } | ConvertTo-Json -Depth 5)
    foreach ($p in '..', 'a/../soma-rh-main', 'soma-rh-main%0a', 'x') { Assert ((& $get "/etat?projet=$p").Code -eq 404) "nom piégé dans l'amont '$p' 404" }
    foreach ($contenu in '{ cassé', '[]', '{"portee":"depot"}') {
        Set-Content $config.etat $contenu
        Assert ((& $get '/etat?projet=soma-rh-main').Code -eq 404) "amont illisible 404 ('$contenu')"
    }
    Remove-Item $config.etat
    Assert ((& $get '/etat?projet=soma-rh-main').Code -eq 404) 'amont illisible 404 (absent)'
    Set-Content $config.etat $amont
    Remove-Item (Join-Path $tmp 'jaraaf-studio/etat-circuit.json')
    $r = & $get '/etat?projet=jaraaf-studio'
    Assert ($r.Code -eq 200 -and $r.Corps -match 'aucun état') 'projet sans état : bandeau'
    @{ schema = 'etat-circuit/1'; portee = 'depot'; projet = @{ nom = 'jaraaf-studio'; perime = $false } } | ConvertTo-Json -Depth 5 |
        Set-Content (Join-Path $tmp 'jaraaf-studio/etat-circuit.json')
    Assert (-not ((Get-Content (Join-Path $tmp 'journal/acces.jsonl') -Raw) -match 'projet=')) 'paramètres absents du journal'

    # De bout en bout : vrai processus ; la page demande soma-rh-main puis jaraaf-studio
    $serveur = Start-Process pwsh -PassThru -WindowStyle Hidden -ArgumentList '-NoProfile', '-File', "`"$racine/samm.ps1`"", '-Config', "`"$fichier`""
    $base = "http://127.0.0.1:$port"
    $pret = $false
    foreach ($i in 1..50) {
        try { $null = Invoke-WebRequest "$base/" -TimeoutSec 2; $pret = $true; break } catch { Start-Sleep -Milliseconds 200 }
    }
    Assert $pret 'le serveur démarre'
    foreach ($n in $noms) {
        $r = Invoke-WebRequest "$base/etat?projet=$n" -TimeoutSec 5 -SkipHttpErrorCheck
        Assert ($r.StatusCode -eq 200 -and ($r.Content | ConvertFrom-Json).projet.nom -ceq $n) "HTTP $n 200, projet.nom"
    }
    # Requête brute : les clients HTTP réécrivent ou refusent ces formes
    foreach ($c in '/etat?projet=../soma-rh-main', '/etat?projet=%2e%2e%2fsoma-rh-main', '/etat?projet=soma-rh-main%00', '/etat?projet=inconnu', "/etat?projet=$long") {
        $tcp = [Net.Sockets.TcpClient]::new('127.0.0.1', $port)
        $flux = $tcp.GetStream(); $flux.ReadTimeout = 5000
        $octets = [Text.Encoding]::ASCII.GetBytes("GET $c HTTP/1.1`r`nHost: 127.0.0.1:$port`r`nConnection: close`r`n`r`n")
        $flux.Write($octets, 0, $octets.Length)
        $statut = [IO.StreamReader]::new($flux).ReadLine(); $tcp.Close()
        Assert ($statut -match ' 404 ') "HTTP brut piégé $c : 404 ($statut)"
    }
    Assert (-not $serveur.HasExited) 'le serveur tient toujours'
}
catch { $script:echecs++; "ECHEC exception : $_" }
finally {
    if ($serveur -and -not $serveur.HasExited) { $serveur.Kill() }
    Remove-Item -Recurse -Force $tmp -ErrorAction SilentlyContinue
}
"`n$script:echecs échec(s)"
exit [int]($script:echecs -gt 0)
