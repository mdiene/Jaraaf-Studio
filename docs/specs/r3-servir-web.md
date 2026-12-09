# SPEC r3-servir-web : le serveur sert web/ de Studio à la racine

- Classe du lot : C (serveur/**) ; niveau d'autonomie : 3 ; criticité du projet : 2 ; type : fonctionnel
- Exigences citées : fiche I-20261209-1029-ordre-de-la-file-r1-regroupement (validée T-20261209-1029-prop-r3-servir-web-le-serveur-sert) ; docs/INTEGRATION_SAMM.md §1 ; ADR-002 ; remplace l'ancien M1b
- Validée par : Moussa, le 2026-12-09 (fiche et critères de la consigne du lot)

## But
`GET /` rend `web/index.html` et `GET /<chemin>` un fichier de `web/` (sous-dossiers compris), avec les types MIME de INTEGRATION_SAMM §1 ; `/etat` inchangé ; la page propre de Sàmm disparaît.

## Entrées et sorties
- Entrée : URL brute (RawUrl) ; dossier servi : `web/` à côté de `serveur/` (clé `web` facultative de la configuration, pour les tests).
- Sortie : 200 et les octets du fichier ; `.html` text/html, `.mjs` text/javascript, `.css` text/css, `.json` application/json (tous `; charset=utf-8`) ; 404 sinon.

## Invariants
- Écoute, 403 et 405 avant tout : inchangés (127.0.0.1 et Tailscale seulement, GET seul). Aucune écriture hors journal.
- Un chemin n'atteint le disque qu'après la forme `^(/[A-Za-z0-9_-]+)*/[A-Za-z0-9_-]+(\.[A-Za-z0-9_-]+)*\.(html|mjs|css|json)\z` ; chemin complet sous `web/` ; aucun point de jonction ou lien entre `web/` et le fichier.

## Cas limites
- `../`, `%2e%2e`, `%2f`, `\`, `C:`, `//`, `/.cache`, `::$DATA`, `INDEX~1.HTM`, point ou espace final, extension hors liste : 404 ; jonction sous web/ vers l'extérieur : 404.

## Critères d'acceptation (binaires)
- [x] 1. `serveur/tests/web.ps1` « GET / : index.html, text/html » et « GET /app.mjs : app.mjs, text/javascript » (octets identiques), « HTTP GET /app.mjs : text/javascript; charset=utf-8 », plus .css et actions/autorisations.json.
- [x] 2. `../` et chemins absolus refusés : `web.ps1` « piégé … 404 » en appel direct ; « HTTP brut piégé … : refusé » (400, 403 ou 404, jamais 200 : http.sys répond 403 au-dessus de la racine).
- [x] 3. Sortie de web/ impossible : `web.ps1` « jonction 404 » et « voisin de web/ 404 » ; fixtures/, tests/, samm.ps1 parmi les piégés.
- [x] 4. 405 sur toute méthode autre que GET : `web.ps1` « <méthode> /app.mjs : 405 » ; run.ps1 (405 sur /etat) et relecture.ps1 à 0.
- [x] 5. Page complète servie : `web.ps1` « page complète » suit les liens de index.html, les @import et les `import`/`new URL`/`fetch` des modules : tout en 200 avec son type, même origine.
- [x] 6. Page sur les vrais états : relevé navigateur (h2, origine, console à zéro message) sur l'amont et `?projet=jaraaf-studio` dans « Preuves ».
- [x] 7. Porte : `tests/serveur-web.test.mjs` lance `web.ps1` sous `node --test` ; run.ps1, relecture.ps1, lint.ps1 à 0.

## Preuves
- `node --test tests/*.test.mjs` : 229 pass, 0 fail ; `web.ps1` : « page complète (39 fichiers dont 26 modules, 0 faute(s), 0 hors origine) », « 0 échec(s) », code 0 ; run.ps1, relecture.ps1, projet.ps1, lint.ps1 : code 0.
- Navigateur (09/12, Chrome par DevTools, contexte isolé) : Sàmm du worktree sur l'état réel de Jaraaf (lecture, port 7793), sans relais. `/` → h2 « amont », « soma-rh-main », « salya-compta-main »… ; `/?projet=jaraaf-studio` → h2 « jaraaf-studio », « Plan du projet », requête `/etat?projet=jaraaf-studio` ; une seule origine (http://127.0.0.1:7793), 39 ressources ; console : aucun message dans les deux cas.
- Contre-épreuve sur la boucle des points d'analyse : non faite (commande bloquée par le crochet des chemins protégés) ; le cas « jonction 404 (/lien/secret.mjs) » passe la forme et le préfixe, seule cette boucle le refuse.

## Chemins prévus
- serveur/serveur.ps1, serveur/tests/web.ps1, serveur/tests/run.ps1, tests/serveur-web.test.mjs, docs/specs/r3-servir-web.md, .xamxam/**

## Tests modifiés
- serveur/tests/run.ps1 : les assertions « / … bandeau » et « / sans bandeau » visaient la page propre de Sàmm (M1b), remplacée par web/index.html ; elles ne portent plus que sur /etat.

## Hors périmètre
- HTTPS, CSP en en-tête, /serveurs, /action ; samm.config.json et docs/INTEGRATION_SAMM.md inchangés.
