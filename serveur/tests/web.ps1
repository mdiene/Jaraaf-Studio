#requires -Version 7
# Tests de r3 : le serveur sert web/ à la racine. pwsh -NoProfile -File serveur/tests/web.ps1 (code 0 = tout passe)
$ErrorActionPreference = 'Stop'
$racine = Split-Path (Split-Path $PSScriptRoot)
$script:echecs = 0
function Assert($Condition, [string]$Nom) {
    if ($Condition) { "ok    $Nom" } else { $script:echecs++; "ECHEC $Nom" }
}
function Get-Brut([int]$Port, [string]$Methode, [string]$Chemin) {
    $tcp = [Net.Sockets.TcpClient]::new('127.0.0.1', $Port)
    $flux = $tcp.GetStream(); $flux.ReadTimeout = 5000
    $octets = [Text.Encoding]::UTF8.GetBytes("$Methode $Chemin HTTP/1.1`r`nHost: 127.0.0.1:$Port`r`nConnection: close`r`n`r`n")
    $flux.Write($octets, 0, $octets.Length)
    $statut = [IO.StreamReader]::new($flux).ReadLine(); $tcp.Close()
    $statut
}

$tmp = Join-Path ([IO.Path]::GetTempPath()) "samm-web-$PID"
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
    $web = Join-Path $racine 'web'
    Assert ($config.web -eq (Resolve-Path $web).Path) "dossier servi par défaut : web/ du dépôt"
    $get = { param($c, $m = 'GET') Invoke-Requete $config $m $c '127.0.0.1' '127.0.0.1' }

    # Types MIME de docs/INTEGRATION_SAMM.md §1, octets du fichier tels quels
    foreach ($cas in @('/', 'index.html', 'text/html'), @('/app.mjs', 'app.mjs', 'text/javascript'), @('/style.css', 'style.css', 'text/css'),
        @('/theme/theme.css', 'theme/theme.css', 'text/css'), @('/actions/autorisations.json', 'actions/autorisations.json', 'application/json'),
        @('/app.mjs?v=1', 'app.mjs', 'text/javascript')) {
        $c, $f, $type = $cas
        $r = & $get $c
        $attendu = [IO.File]::ReadAllBytes((Join-Path $web $f))
        Assert ($r.Code -eq 200 -and $r.Type -ceq $type -and $r.Corps -is [byte[]] -and [Linq.Enumerable]::SequenceEqual($r.Corps, $attendu)) "GET $c : $f, $type"
    }

    # Piégés : forme refusée avant le disque
    $pieges = '/../samm.config.json', '/..%2fsamm.config.json', '/%2e%2e/samm.config.json', '/%2E%2E%2Fsamm.config.json', '/a/../app.mjs',
        '/./app.mjs', '//app.mjs', '/C:/Windows/win.ini', '/C:%5CWindows%5Cwin.ini', '/C:\Windows\win.ini', '/\\serveur\partage\x.mjs',
        '/%5C%5Cserveur%5Cpartage%5Cx.mjs', '/app.mjs::$DATA', '/app.mjs:flux', '/APP~1.MJS', '/INDEX~1.HTM', '/app.mjs.', '/app.mjs%20',
        '/app.mjs ', '/app.mjs%00', '/app.mjs%0a', "/app.mjs`n", '/%61pp.mjs', '/app.MJS', '/app.mjs/', '/app', '/index.htm', '/actions',
        '/actions/', '/inexistant.mjs', '/.cache.json', '/.xamxam/decisions.json', '/fixtures/amont.json', '/../fixtures/amont.json',
        '/../tests/serveur-web.test.mjs', '/../samm.ps1', '/../.git/config', '/serveur.ps1', ('/' + 'a' * 300 + '.mjs'), '/web.config',
        'app.mjs', '', '/etat/x.json', '/actions\autorisations.json'
    foreach ($p in $pieges) { Assert ((& $get $p).Code -eq 404) "piégé '$p' 404" }
    Assert ((Get-FichierWeb $config '/x/../../samm.config.json') -eq $null) 'Get-FichierWeb : remontée $null'

    # Sortie de web/ : voisins du dossier, et jonction sous un dossier servi de test
    foreach ($v in '/samm.config.json', '/README.md', '/package.json') { Assert ((& $get $v).Code -eq 404) "voisin de web/ 404 ($v)" }
    $web2 = Join-Path $tmp 'web'; $dehors = Join-Path $tmp 'dehors'
    $null = New-Item -ItemType Directory -Force $web2, $dehors
    Set-Content (Join-Path $web2 'index.html') '<!doctype html><title>t</title>'
    Set-Content (Join-Path $dehors 'secret.mjs') 'export const s = 1;'
    Set-Content (Join-Path $tmp 'voisin.json') '{}'
    $null = New-Item -ItemType Junction -Path (Join-Path $web2 'lien') -Target $dehors
    $null = New-Item -ItemType Directory -Force (Join-Path $web2 'sous')
    $null = New-Item -ItemType Junction -Path (Join-Path $web2 'sous/lien') -Target $dehors
    $config2 = $config.Clone(); $config2.web = $web2
    Assert ((Invoke-Requete $config2 GET '/' '127.0.0.1' '127.0.0.1').Code -eq 200) 'dossier de test : / 200'
    foreach ($c in '/lien/secret.mjs', '/sous/lien/secret.mjs', '/../voisin.json', '/../dehors/secret.mjs') {
        Assert ((Invoke-Requete $config2 GET $c '127.0.0.1' '127.0.0.1').Code -eq 404) "jonction 404 ($c)"
    }

    # 405 sur toute méthode autre que GET ; 403 avant tout
    foreach ($m in 'POST', 'PUT', 'DELETE', 'PATCH', 'HEAD', 'OPTIONS', 'TRACE', 'get') {
        foreach ($c in '/', '/app.mjs') { Assert ((& $get $c $m).Code -eq 405) "$m $c : 405" }
    }
    Assert ((Invoke-Requete $config GET '/app.mjs' '192.168.1.10' '127.0.0.1').Code -eq 403) 'client hors Tailscale : 403 sur /app.mjs'
    Assert ((Invoke-Requete $config GET '/app.mjs' '127.0.0.1' '127.0.0.1' 'evil.example').Code -eq 403) 'Host étranger : 403 sur /app.mjs'

    # De bout en bout : vrai processus
    $serveur = Start-Process pwsh -PassThru -WindowStyle Hidden -ArgumentList '-NoProfile', '-File', "`"$racine/samm.ps1`"", '-Config', "`"$fichier`""
    $base = "http://127.0.0.1:$port"
    $pret = $false
    foreach ($i in 1..50) {
        try { $null = Invoke-WebRequest "$base/etat" -TimeoutSec 2; $pret = $true; break } catch { Start-Sleep -Milliseconds 200 }
    }
    Assert $pret 'le serveur démarre'
    foreach ($cas in @('/', 'text/html; charset=utf-8'), @('/app.mjs', 'text/javascript; charset=utf-8')) {
        $c, $type = $cas
        $r = Invoke-WebRequest "$base$c" -TimeoutSec 5 -SkipHttpErrorCheck
        Assert ($r.StatusCode -eq 200 -and "$($r.Headers['Content-Type'])" -ceq $type -and "$($r.Headers['X-Content-Type-Options'])" -eq 'nosniff') "HTTP GET $c : $type"
    }
    foreach ($m in 'Post', 'Put', 'Delete', 'Head', 'Options') {
        Assert ((Invoke-WebRequest "$base/app.mjs" -Method $m -TimeoutSec 5 -SkipHttpErrorCheck).StatusCode -eq 405) "HTTP $m /app.mjs : 405"
    }

    # Page complète : liens de index.html, @import des feuilles, import et new URL des modules ; tout en 200, même origine, bon type
    $types = @{ '.html' = 'text/html'; '.mjs' = 'text/javascript'; '.css' = 'text/css'; '.json' = 'application/json' }
    $vus = @{}; $file = [Collections.Generic.Queue[uri]]::new(); $file.Enqueue([uri]"$base/")
    $hors = 0; $fautes = 0
    while ($file.Count) {
        $u = $file.Dequeue()
        if ($vus[$u.AbsolutePath]) { continue }
        $vus[$u.AbsolutePath] = $true
        if ($u.Authority -ne ([uri]$base).Authority) { $hors++; continue }
        $r = Invoke-WebRequest $u -TimeoutSec 5 -SkipHttpErrorCheck
        $ext = $u.AbsolutePath -eq '/' ? '.html' : [IO.Path]::GetExtension($u.AbsolutePath)
        if ($r.StatusCode -ne 200 -or "$($r.Headers['Content-Type'])" -cne "$($types[$ext]); charset=utf-8") { $fautes++; "      faute $u ($($r.StatusCode), $($r.Headers['Content-Type']))" }
        $texte = [Text.Encoding]::UTF8.GetString($r.RawContentStream.ToArray())
        $motif = switch ($ext) {
            '.html' { '(?:href|src)="(?!data:)([^"]+)"' }
            '.css' { '@import\s+url\("([^"]+)"\)' }
            '.mjs' { "(?:from\s+|import\s*\(?\s*|new URL\(\s*|fetch\(\s*)'([^']+\.(?:mjs|css|json))'" }
        }
        if ($motif) { foreach ($m in [regex]::Matches($texte, $motif)) { $file.Enqueue([uri]::new($u, $m.Groups[1].Value)) } }
    }
    $nbMjs = @($vus.Keys -like '*.mjs').Count
    Assert ($fautes -eq 0 -and $hors -eq 0 -and $nbMjs -ge 20 -and $vus['/actions/autorisations.json']) "page complète ($($vus.Count) fichiers dont $nbMjs modules, $fautes faute(s), $hors hors origine)"

    # Requête brute : les clients HTTP réécrivent ou refusent ces formes ; http.sys répond 403 ou 400 au-dessus de la racine
    foreach ($c in '/../samm.config.json', '/a/../../samm.config.json', '/..%2fsamm.config.json', '/%2e%2e/samm.config.json', '/C:/Windows/win.ini',
        '/app.mjs::$DATA', '/%5C..%5Csamm.config.json', '/APP~1.MJS', '/lien/../../samm.ps1', '/fixtures/amont.json') {
        $statut = Get-Brut $port GET $c
        Assert ($statut -match '^HTTP/1\.1 (400|403|404) ') "HTTP brut piégé $c : refusé ($statut)"
    }
    Assert ((Get-Brut $port GET '/app.mjs') -match ' 200 ') 'HTTP brut /app.mjs : 200'
    Assert (-not $serveur.HasExited) 'le serveur tient toujours'
}
catch { $script:echecs++; "ECHEC exception : $_" }
finally {
    if ($serveur -and -not $serveur.HasExited) { $serveur.Kill() }
    Remove-Item -Recurse -Force $tmp -ErrorAction SilentlyContinue
}
"`n$script:echecs échec(s)"
exit [int]($script:echecs -gt 0)
