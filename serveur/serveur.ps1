#requires -Version 7
# Serveur de lecture de Sàmm. Seule écriture : le journal des accès. Aucun client HTTP.

function Read-Config([string]$Chemin) {
    $complet = (Resolve-Path $Chemin).Path
    $c = Get-Content $complet -Raw | ConvertFrom-Json -AsHashtable
    # web : dossier servi (r3), par défaut web/ de ce dépôt ; la clé n'existe que pour les tests
    if (-not $c.web) { $c.web = Join-Path $PSScriptRoot '..' 'web' }
    foreach ($cle in 'etat', 'journal', 'web') { $c[$cle] = [IO.Path]::GetFullPath($c[$cle], (Split-Path $complet)) }
    $c.web = $c.web.TrimEnd('\', '/')
    $c.ecoute = @()
    $c
}

# 127.0.0.1 ou 100.64.0.0/10 (Tailscale), en notation à quatre nombres seulement
function Test-Adresse([string]$Adresse) {
    $a = $Adresse -replace '^::ffff:'
    if ($a -eq '127.0.0.1') { return $true }
    $ip = $null
    if ($a -notmatch '^100(\.\d{1,3}){3}$' -or -not [Net.IPAddress]::TryParse($a, [ref]$ip)) { return $false }
    $o = $ip.GetAddressBytes()[1]
    $o -ge 64 -and $o -le 127
}

function Get-AdressesTailscale {
    [Net.NetworkInformation.NetworkInterface]::GetAllNetworkInterfaces() |
        Where-Object Name -match 'Tailscale' |
        ForEach-Object { $_.GetIPProperties().UnicastAddresses } | ForEach-Object { "$($_.Address)" }
}

# « tailscale » dans la config désigne l'adresse de l'interface Tailscale du poste
function Get-AdressesEcoute([string[]]$Demandees, [string[]]$Tailscale) {
    $Demandees | ForEach-Object { if ($_ -eq 'tailscale') { $Tailscale } else { $_ } } |
        Where-Object { Test-Adresse $_ } | Select-Object -Unique
}

function Start-Ecoute([string[]]$Adresses, [int]$Port) {
    $ecoute = [Net.HttpListener]::new()
    foreach ($a in $Adresses) { $ecoute.Prefixes.Add("http://${a}:$Port/") }
    try { $ecoute.Start() }
    catch {
        # 5 = accès refusé ; port pris ou autre erreur : le repli la masquerait
        if ($_.Exception.GetBaseException().ErrorCode -ne 5 -or -not ($Adresses -ne '127.0.0.1')) { throw }
        Write-Warning ("Écoute refusée sur $($Adresses -join ', ') ($($_.Exception.Message)). Repli sur 127.0.0.1 seul. " +
            "Droit à accorder une fois, par adresse : netsh http add urlacl url=http://<adresse>:$Port/ user=`"$env:USERDOMAIN\$env:USERNAME`"")
        return Start-Ecoute '127.0.0.1' $Port
    }
    $ecoute
}

function Read-Etat([string]$Chemin) {
    try {
        $texte = Get-Content $Chemin -Raw -ErrorAction Stop
        if (Test-Json -Json $texte -ErrorAction Stop) { $texte }
    }   # absent ou illisible : l'appelant affiche « aucun état » ; la cause d'un fichier présent va à la console
    catch { if (Test-Path $Chemin) { Write-Warning "État illisible ($Chemin) : $_" } }
}

# Fichier demandé (ADR-003) : sans ?projet=, l'amont ; sinon <dossier de l'amont>/<nom>/etat-circuit.json,
# seulement si <nom> est exactement un nom de la liste amont. $null : 404. \z et non $ : $ accepte un saut de ligne final.
function Get-FichierEtat($Config, [string]$Requete) {
    $nom = [Web.HttpUtility]::ParseQueryString($Requete).GetValues('projet')
    if ($null -eq $nom) { return $Config.etat }
    if ($nom.Count -ne 1 -or $nom[0] -cnotmatch '^[a-z0-9][a-z0-9-]{0,63}\z') { return }
    $amont = Read-Etat $Config.etat
    if (-not $amont) { return }
    $noms = @(($amont | ConvertFrom-Json -AsHashtable).projets | ForEach-Object { if ($_ -is [hashtable]) { $_.nom } })
    if ($noms -ccontains $nom[0]) { Join-Path (Split-Path $Config.etat) $nom[0] 'etat-circuit.json' }
}

# Types servis (docs/INTEGRATION_SAMM.md §1) ; toute autre extension vaut 404
$script:TypesWeb = @{ html = 'text/html'; mjs = 'text/javascript'; css = 'text/css'; json = 'application/json' }

# Fichier de web/ pour une route (r3). Forme stricte d'abord : pas de %, \, :, ~, //, ni segment qui commence par un point ;
# puis chemin complet sous web/ et aucun point d'analyse (jonction, lien) entre web/ et le fichier. $null : 404.
function Get-FichierWeb($Config, [string]$Route) {
    if ($Route -ceq '/') { $Route = '/index.html' }
    if ($Route -cnotmatch '^(/[A-Za-z0-9_-]+)*/[A-Za-z0-9_-]+(\.[A-Za-z0-9_-]+)*\.(html|mjs|css|json)\z') { return }
    $chemin = [IO.Path]::GetFullPath($Config.web + $Route)
    if (-not $chemin.StartsWith($Config.web + [IO.Path]::DirectorySeparatorChar, [StringComparison]::OrdinalIgnoreCase)) { return }
    if (-not [IO.File]::Exists($chemin)) { return }
    for ($p = $chemin; $p.Length -gt $Config.web.Length; $p = Split-Path $p) {
        if ([IO.File]::GetAttributes($p).HasFlag([IO.FileAttributes]::ReparsePoint)) { return }
    }
    $chemin
}

# Décide la réponse et journalise. Chemin = URL brute : /a/../etat n'est pas normalisé, il vaut 404.
function Invoke-Requete($Config, [string]$Methode, [string]$Chemin, [string]$Client, [string]$Local, [string]$Hote = $Local) {
    $route, $requete = $Chemin -split '\?', 2
    $r = @{ Code = 200; Type = 'text/plain'; Corps = '' }
    # Arrivée et en-tête Host (contre le DNS rebinding : http.sys accepte tout Host) doivent être des adresses écoutées.
    if (-not (Test-Adresse $Client) -or $Config.ecoute -notcontains ($Local -replace '^::ffff:') -or $Config.ecoute -notcontains ($Hote -replace ':\d+$')) { $r.Code = 403 }
    elseif ($Methode -cne 'GET') { $r.Code = 405 }
    elseif ($route -ceq '/etat') {
        if (-not ($fichier = Get-FichierEtat $Config $requete)) { $r.Code = 404 }
        else {
            $etat = Read-Etat $fichier
            $r.Type = 'application/json'
            $r.Corps = $etat ? $etat : '{"bandeau":"aucun état"}'
        }
    }
    elseif (-not ($fichier = Get-FichierWeb $Config $route)) { $r.Code = 404 }
    else {
        try {
            $r.Corps = [IO.File]::ReadAllBytes($fichier)   # octets tels quels : pas de réencodage
            $r.Type = $script:TypesWeb[[IO.Path]::GetExtension($fichier).Substring(1)]
        } catch { $r.Code = 404; $r.Corps = ''; Write-Warning "Fichier illisible ($fichier) : $_" }
    }
    try {
        if (-not (Test-Path (Join-Path $Config.journal '.gitignore'))) {
            $null = New-Item -ItemType Directory -Force $Config.journal
            Set-Content (Join-Path $Config.journal '.gitignore') '*'
        }
        # champs du client tronqués ; ponytail: pas de rotation du fichier, à ajouter avec l'audit (M4)
        [ordered]@{ date = (Get-Date -Format o); client = $Client; methode = $Methode -replace '(?s)(?<=^.{16}).+'; chemin = $route -replace '(?s)(?<=^.{200}).+'; code = $r.Code } |
            ConvertTo-Json -Compress | Add-Content (Join-Path $Config.journal 'acces.jsonl')
    } catch { Write-Warning "Journal non écrit : $_" }
    $r
}

# ponytail: une requête à la fois (un seul utilisateur) ; passer en tâches parallèles si un client lent gêne
function Start-Samm($Config) {
    $voulues = @(Get-AdressesEcoute $Config.adresses @(Get-AdressesTailscale))
    if (-not $voulues) { throw "Aucune adresse d'écoute permise dans la configuration." }
    if ($Config.adresses -contains 'tailscale' -and -not ($voulues -like '100.*')) { Write-Warning 'Interface Tailscale introuvable.' }
    $ecoute = Start-Ecoute $voulues $Config.port
    $Config.ecoute = @($ecoute.Prefixes | ForEach-Object { ([uri]$_).Host })
    Write-Host "Sàmm en lecture seule : $($ecoute.Prefixes -join '  ') (Ctrl+C pour arrêter)"
    try {
        while ($true) {
            $ctx = $null
            try {
                $attente = $ecoute.GetContextAsync()
                while (-not $attente.Wait(500)) { }   # rend la main à Ctrl+C
                $ctx = $attente.Result
                $q = $ctx.Request
                $r = Invoke-Requete $Config $q.HttpMethod $q.RawUrl $q.RemoteEndPoint.Address $q.LocalEndPoint.Address $q.UserHostName
                $s = $ctx.Response
                $s.StatusCode = $r.Code
                $s.ContentType = "$($r.Type); charset=utf-8"
                $s.Headers['Cache-Control'] = 'no-store'
                $s.Headers['X-Content-Type-Options'] = 'nosniff'
                if ($r.Code -eq 405) { $s.Headers['Allow'] = 'GET' }
                $octets = $r.Corps -is [byte[]] ? $r.Corps : [Text.Encoding]::UTF8.GetBytes($r.Corps)
                if ($q.HttpMethod -ne 'HEAD') {
                    $s.ContentLength64 = $octets.Length
                    $s.OutputStream.Write($octets, 0, $octets.Length)
                }
            }
            catch { if (-not $ecoute.IsListening) { throw }; Write-Warning "Requête abandonnée : $_"; Start-Sleep -Milliseconds 200 }
            finally { if ($ctx) { try { $ctx.Response.Close() } catch { } } }
        }
    }
    finally { $ecoute.Close() }
}
