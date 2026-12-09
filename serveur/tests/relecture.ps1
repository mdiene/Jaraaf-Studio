#requires -Version 7
# Constats des relectures de M1a : Host, détection Tailscale, journal, réponses de http.sys. Code 0 = tout passe.
$ErrorActionPreference = 'Stop'
$racine = Split-Path (Split-Path $PSScriptRoot)
$script:echecs = 0
function Assert($Condition, [string]$Nom) {
    if ($Condition) { "ok    $Nom" } else { $script:echecs++; "ECHEC $Nom" }
}

$tmp = Join-Path ([IO.Path]::GetTempPath()) "samm-relecture-$PID"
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
    $ts = '100.101.102.103'
    $config.ecoute = @('127.0.0.1', $ts)

    # Un dossier journal déjà là reçoit quand même son .gitignore
    $null = New-Item -ItemType Directory $config.journal

    # En-tête Host : seulement une adresse écoutée (contre le DNS rebinding)
    foreach ($h in 'evil.example', "evil.example:$port", "monposte:$port", '', "192.168.1.10:$port") {
        Assert ((Invoke-Requete $config GET '/etat' '127.0.0.1' '127.0.0.1' $h).Code -eq 403) "Host '$h' : 403"
    }
    Assert ((Invoke-Requete $config GET '/etat' '100.64.0.1' $ts "${ts}:$port").Code -eq 200) 'Host Tailscale : 200'
    Assert (Test-Path (Join-Path $config.journal '.gitignore')) 'journal ignoré par Git'

    # Champs venus du client : tronqués au journal
    $null = Invoke-Requete $config ('M' * 300) ('/' + 'a' * 5000) '127.0.0.1' '127.0.0.1'
    $ligne = Get-Content (Join-Path $config.journal 'acces.jsonl') -Tail 1 | ConvertFrom-Json
    Assert ($ligne.methode.Length -eq 16 -and $ligne.chemin.Length -eq 200) 'journal : champs tronqués'

    # Vraie détection de l'interface : des adresses, jamais « System.Object[] »
    $detectees = @(Get-AdressesTailscale)
    Assert (-not ($detectees | Where-Object { -not [Net.IPAddress]::TryParse($_, [ref]$null) })) "interface Tailscale : adresses lisibles ($($detectees.Count))"
    $interfaces = [Net.NetworkInformation.NetworkInterface]::GetAllNetworkInterfaces() | Where-Object Name -match 'Tailscale'
    if (@($interfaces.OperationalStatus) -contains 'Up') {
        Assert (@(Get-AdressesEcoute 'tailscale' $detectees).Count -ge 1) 'Tailscale actif : une adresse écoutable'
    }

    # Port déjà pris : erreur franche, pas un repli annoncé comme un droit refusé
    $occupant = Start-Ecoute '127.0.0.1' $port
    $erreur = $null; $avis = [Collections.Generic.List[object]]::new()
    # « localhost » ne demande aucun droit : le conflit de port est la seule erreur possible (l'ordre des préfixes est aléatoire)
    try { Start-Ecoute @('127.0.0.1', 'localhost') $port 3>&1 | ForEach-Object { $avis.Add($_) } } catch { $erreur = $_ }
    $occupant.Close()
    Assert ($erreur -and $avis.Count -eq 0) 'port pris : erreur, sans repli'

    $serveur = Start-Process pwsh -PassThru -WindowStyle Hidden -ArgumentList '-NoProfile', '-File', "`"$racine/samm.ps1`"", '-Config', "`"$fichier`""
    foreach ($i in 1..50) {
        try { $null = Invoke-WebRequest "http://127.0.0.1:$port/" -TimeoutSec 2; break } catch { Start-Sleep -Milliseconds 200 }
    }
    # /../ au-dessus de la racine (403) et POST sans longueur (411) : http.sys répond avant le script
    $bon = "127.0.0.1:$port"
    foreach ($cas in @('GET', '/etat', $bon, 200), @('GET', '/etat', "evil.example:$port", 403),
        @('GET', '/../etat', $bon, 403), @('POST', '/etat', $bon, 411)) {
        $m, $c, $h, $attendu = $cas
        $tcp = [Net.Sockets.TcpClient]::new('127.0.0.1', $port)
        $flux = $tcp.GetStream(); $flux.ReadTimeout = 5000
        $octets = [Text.Encoding]::ASCII.GetBytes("$m $c HTTP/1.1`r`nHost: $h`r`nConnection: close`r`n`r`n")
        $flux.Write($octets, 0, $octets.Length)
        $statut = [IO.StreamReader]::new($flux).ReadLine(); $tcp.Close()
        Assert ($statut -match " $attendu ") "HTTP brut $m $c Host=$h : $attendu ($statut)"
    }
}
catch { $script:echecs++; "ECHEC exception : $_" }
finally {
    if ($serveur -and -not $serveur.HasExited) { $serveur.Kill() }
    Remove-Item -Recurse -Force $tmp -ErrorAction SilentlyContinue
}
"`n$script:echecs échec(s)"
exit [int]($script:echecs -gt 0)
