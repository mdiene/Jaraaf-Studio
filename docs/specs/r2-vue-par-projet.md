# SPEC r2-vue-par-projet : Studio demande un projet par ?projet=

- Classe du lot : C (serveur/**) ; niveau d'autonomie : 3 ; criticité du projet : 2
- Type : fonctionnel
- Exigences citées : fiche I-20261209-1029-ticket-1845-oui-mais-sous-cette ; réponse T-20261207-1845 (forme de Moussa, 09/12) ; ADR-002 complété par ADR-003
- Validée par : Moussa, le 2026-12-09 (forme du ticket 1845)

## But
`?projet=<nom>` dans l'adresse de Studio ; `GET /etat?projet=<nom>` rend l'état du dépôt de ce projet si le nom est dans la liste `projets` de l'état amont, 404 sinon ; sans paramètre, l'état amont comme avant.

## Entrées et sorties
- Entrée : état amont (`etat` de samm.config.json) ; état du projet : `<dossier de l'état amont>/<nom>/etat-circuit.json` (disposition de Jaraaf, ADR-003).
- Sortie : 200 et le fichier tel quel ; 404 pour un nom absent de la liste, piégé ou si l'amont est illisible ; état du projet illisible : 200 `{"bandeau":"aucun état"}` comme sans paramètre.

## Invariants
- Le nom n'atteint le disque qu'après égalité exacte avec un nom de la liste amont et la forme `^[a-z0-9][a-z0-9-]{0,63}$`.
- Serveur : GET seulement, aucune écriture hors journal ; la requête (paramètres) n'entre pas au journal. Page : n'écrit rien, même origine seulement, texte par textContent (ADR-002).

## Cas limites
- `../`, `%2e%2e%2f`, `%00`, `%0a`, nom de 65 caractères, majuscules, `projet=` vide, paramètre répété : 404. `?projet` sans `=` : pas de nom, donc l'amont.

## Critères d'acceptation (binaires)
- [x] 1. Nom connu : `serveur/tests/projet.ps1` « soma-rh-main 200 » et « jaraaf-studio 200 », corps = fichier du projet.
- [x] 2. Nom inconnu : `projet.ps1` « inconnu 404 » ; amont illisible : « amont illisible 404 ».
- [x] 3. Nom piégé (cas limites ci-dessus) : `projet.ps1` « piégé … 404 », en appel direct et en TCP brut sur le vrai serveur.
- [x] 4. Sans paramètre : `projet.ps1` « sans paramètre : amont » ; run.ps1 et relecture.ps1 inchangés et à 0.
- [x] 5. Page : `tests/etat-projet.test.mjs` : `urlSource('?projet=soma-rh-main')` = `/etat?projet=soma-rh-main` ; nom piégé ou mode fixture : jamais d'autre origine ni de `..`.
- [x] 6. Liens vers les projets : `etat-projet.test.mjs` : chaque carte amont (les onglets gardent leur filtre B7, tests existants inchangés) porte un lien `?projet=<nom>` encodé ; texte hostile en textContent.
- [x] 7. La page servie affiche soma-rh-main puis jaraaf-studio : `projet.ps1` sert deux états de dépôt via le vrai serveur et vérifie `projet.nom` ; relevé navigateur (h2, origine, console à zéro message) dans « Preuves ».
- [x] 8. Porte : `tests/serveur-projet.test.mjs` lance `projet.ps1` sous `node --test` (vérification de la porte sans toucher scratch.config.json).

## Preuves
- `node --test tests/*.test.mjs` : 228 pass, 0 fail (dont etat-projet et serveur-projet) ; `pwsh -NoProfile -File serveur/tests/projet.ps1` : « 0 échec(s) », code 0 ; run.ps1, relecture.ps1, lint.ps1 : code 0.
- Contre-épreuve : `\z` remplacé par `$` dans serveur.ps1 → « ECHEC nom piégé dans l'amont 'soma-rh-main%0a' 404 », code 1 ; restauré.
- Navigateur (09/12, Chrome par DevTools) : Sàmm du worktree sur l'état réel de Jaraaf (lecture) derrière un relais statique jetable ; `?projet=soma-rh-main` → h2 « soma-rh-main », `?projet=jaraaf-studio` → h2 « jaraaf-studio », amont → clic « Vue du projet » → `?projet=soma-rh-main` ; une seule origine (127.0.0.1:7792) ; console : aucun message. Sur l'état réel : inconnu 404, `..%2Fx` 404.

## Chemins prévus
- web/etat.mjs, web/projets.mjs, serveur/serveur.ps1, serveur/tests/projet.ps1, tests/serveur-projet.test.mjs, tests/etat-projet.test.mjs, docs/adr/ADR-003-vue-par-projet.md, docs/specs/r2-vue-par-projet.md

## Tests modifiés
- aucun

## Hors périmètre
- Servir web/ (r3) ; retour visuel « tous les projets » en vue dépôt ; samm.config.json inchangé.
