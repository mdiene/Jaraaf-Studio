#requires -Version 7
# Tests de M1a, sans dépendance : pwsh -NoProfile -File serveur/tests/run.ps1 (code 0 = tout passe)
$ErrorActionPreference = 'Stop'
$racine = Split-Path (Split-Path $PSScriptRoot)
$script:echecs = 0
function Assert($Condition, [string]$Nom) {
    if ($Condition) { "ok    $Nom" } else { $script:echecs++; "ECHEC $Nom" }
}

$tmp = Join-Path ([IO.Path]::GetTempPath()) "samm-test-$PID"
$null = New-Item -ItemType Directory -Force $tmp
$serveur = $null
try {
    . (Join-Path $racine 'serveur/serveur.ps1')

    $s = [Net.Sockets.TcpListener]::new([Net.IPAddress]::Loopback, 0); $s.Start()
    $port = $s.LocalEndpoint.Port; $s.Stop()
    $fichier = Join-Path $tmp 'samm.config.json'
    @{ port = $port; adresses = @('127.0.0.1'); etat = 'etat-circuit.json'; journal = 'journal' } |
        ConvertTo-Json | Set-Content $fichier
    $etat = Join-Path $tmp 'etat-circuit.json'
    $config = Read-Config $fichier
    $ts = '100.101.102.103'
    $config.ecoute = @('127.0.0.1', $ts)

    # Adresses clientes (injectées), bornes comprises
    foreach ($a in '127.0.0.1', '100.64.0.0', '100.127.255.255', '::ffff:100.64.0.1') {
        Assert (Test-Adresse $a) "adresse acceptée $a"
    }
    foreach ($a in '100.63.255.255', '100.128.0.0', '192.168.1.10', '10.0.0.1', '127.0.0.2', '::1', '0.0.0.0', '*', '+', '100.64', '', $null) {
        Assert (-not (Test-Adresse $a)) "adresse refusée '$a'"
    }

    foreach ($chemin in '/', '/etat') {
        Assert ((Invoke-Requete $config GET $chemin '127.0.0.1' '127.0.0.1').Code -eq 200) "GET $chemin local 200"
        Assert ((Invoke-Requete $config GET $chemin '100.64.0.1' $ts).Code -eq 200) "GET $chemin Tailscale 200"
        Assert ((Invoke-Requete $config GET $chemin '100.63.255.255' $ts).Code -eq 403) "GET $chemin 100.63.255.255 403"
        Assert ((Invoke-Requete $config GET $chemin '100.128.0.0' $ts).Code -eq 403) "GET $chemin 100.128.0.0 403"
    }
    Assert ((Invoke-Requete $config GET '/' '100.64.0.1' '192.168.1.10').Code -eq 403) 'arrivée par une adresse non écoutée 403'
    Assert ((Invoke-Requete $config POST '/' '192.168.1.10' $ts).Code -eq 403) '403 avant 405'
    $lignes = Get-Content (Join-Path $tmp 'journal/acces.jsonl') | ConvertFrom-Json
    Assert ($lignes | Where-Object { $_.code -eq 403 -and $_.client -eq '100.128.0.0' }) '403 journalisé'

    foreach ($m in 'POST', 'PUT', 'DELETE', 'PATCH', 'HEAD', 'OPTIONS', 'get') {
        Assert ((Invoke-Requete $config $m '/etat' '127.0.0.1' '127.0.0.1').Code -eq 405) "$m : 405"
    }
    foreach ($c in '/x', '/etat/', '/ETAT', '/../', '/../etat', '/a/../etat', '/%2e%2e/etat', '/..%2fsamm.config.json') {
        Assert ((Invoke-Requete $config GET $c '127.0.0.1' '127.0.0.1').Code -eq 404) "$c : 404"
    }
    $null = Invoke-Requete $config GET '/etat?jeton=abc' '127.0.0.1' '127.0.0.1'
    Assert (-not ((Get-Content (Join-Path $tmp 'journal/acces.jsonl') -Raw) -match 'jeton=abc')) 'requête absente du journal'

    # État absent, illisible, présent
    foreach ($contenu in $null, '{ cassé', '') {
        if ($null -ne $contenu) { Set-Content $etat $contenu }
        foreach ($c in '/', '/etat') {
            $r = Invoke-Requete $config GET $c '127.0.0.1' '127.0.0.1'
            Assert ($r.Code -eq 200 -and $r.Corps -match 'aucun état') "$c sans état lisible ('$contenu') : bandeau"
        }
    }
    Set-Content $etat '{"version":1}'
    Assert ((Invoke-Requete $config GET '/etat' '127.0.0.1' '127.0.0.1').Corps.Trim() -eq '{"version":1}') '/etat rend le fichier tel quel'
    Assert ((Invoke-Requete $config GET '/' '127.0.0.1' '127.0.0.1').Corps -notmatch 'aucun état') '/ sans bandeau si état lisible'
    Remove-Item $etat

    # Adresses d'écoute : jamais autre chose que locale ou Tailscale
    $demandees = '127.0.0.1', '0.0.0.0', '*', '+', '192.168.1.10', 'tailscale'
    $obtenues = @(Get-AdressesEcoute $demandees @($ts, '192.168.1.11'))
    Assert (($obtenues -join ',') -eq "127.0.0.1,$ts") "écoute filtrée ($($obtenues -join ','))"

    # Droit d'écoute refusé : repli sur 127.0.0.1 (en administrateur, les deux passent)
    $admin = ([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)
    $ecoute = Start-Ecoute @('127.0.0.1', '100.101.102.103') $port 3>$null
    Assert ($ecoute.IsListening -and ($admin -or @($ecoute.Prefixes).Count -eq 1)) 'repli sur 127.0.0.1'
    $ecoute.Close()

    # De bout en bout : vrai processus, vraies requêtes
    $serveur = Start-Process pwsh -PassThru -WindowStyle Hidden -ArgumentList '-NoProfile', '-File', "`"$racine/samm.ps1`"", '-Config', "`"$fichier`""
    $base = "http://127.0.0.1:$port"
    $pret = $false
    foreach ($i in 1..50) {
        try { $null = Invoke-WebRequest "$base/" -TimeoutSec 2; $pret = $true; break } catch { Start-Sleep -Milliseconds 200 }
    }
    Assert $pret 'le serveur démarre'
    foreach ($c in '/', '/etat') {
        $r = Invoke-WebRequest "$base$c" -TimeoutSec 5 -SkipHttpErrorCheck
        Assert ($r.StatusCode -eq 200 -and $r.Content -match 'aucun état') "HTTP GET $c 200, bandeau"
    }
    foreach ($m in 'Post', 'Delete', 'Head') {
        Assert ((Invoke-WebRequest "$base/etat" -Method $m -TimeoutSec 5 -SkipHttpErrorCheck).StatusCode -eq 405) "HTTP $m 405"
    }
    # Requête brute : les clients HTTP réécrivent /../ avant l'envoi
    foreach ($c in '/inconnu', '/a/../etat') {
        $tcp = [Net.Sockets.TcpClient]::new('127.0.0.1', $port)
        $flux = $tcp.GetStream(); $flux.ReadTimeout = 5000
        $octets = [Text.Encoding]::ASCII.GetBytes("GET $c HTTP/1.1`r`nHost: 127.0.0.1:$port`r`nConnection: close`r`n`r`n")
        $flux.Write($octets, 0, $octets.Length)
        $statut = [IO.StreamReader]::new($flux).ReadLine(); $tcp.Close()
        Assert ($statut -match ' 404 ') "HTTP brut $c : 404 ($statut)"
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
