# Intégration de Jaraaf Studio dans Sàmm

Pour le lot Sàmm M1b. Références : `docs/cadrage/BRIEF.md` (fait foi), `docs/adr/ADR-002-contrat-lecture-seule.md`, `SPEC_SAMM_20261206.md` (trousse). Aucun code n'est recopié d'ici vers Sàmm : Sàmm sert le dossier `web/` de ce dépôt (`C:\IT-Mozaic\jaraaf-studio\web`) : c'est la copie de travail principale, donc la page de la branche qui y est extraite (`main`).

Vérifié sur `main` au commit `ffc5b4e` (07/12/2026), arbitrages (B4b), tiroir du lot (B6) et multi-projets (B7) compris. Le premier lot de B8 (`014383c`, module du bandeau de métriques, pas encore branché dans la page) est arrivé ensuite : sa fixture `depot-metriques` s'affiche aussi sans erreur. Le reste de B8 n'était pas fusionné : à relire après sa fusion.

## 1. Fichiers à servir
- `GET /` rend `web/index.html` ; tout le contenu de `web/` est servi à la racine, sous-dossiers `actions/` et `theme/` compris (adresses relatives).
- Types MIME : `.html` en `text/html; charset=utf-8`, `.mjs` en `text/javascript` (sinon le navigateur refuse les modules), `.css` en `text/css`.
- Seulement des fichiers sous `web/` (pas de remontée de dossier). `fixtures/`, `tests/`, `.scratch/` ne sont pas servis.
- Aucun build, aucune dépendance, aucune ressource externe ; la page porte sa CSP (`default-src 'self'; img-src 'self' data:`).
- Écart avec la SPEC_SAMM section 3 (« un seul fichier HTML ») : Studio est un dossier de plusieurs fichiers (brief, section 1).

## 2. `GET /etat` (lu dès maintenant)
- Même origine, adresse absolue `/etat`, sans paramètre ; relu 5 s après la fin de la lecture précédente.
- Réponse 200 en JSON `etat-circuit/1` en moins de 4 s, sans redirection (la page la refuse).
- En échec (code hors 2xx, délai, forme refusée) : la page garde le dernier état et affiche « Lecture en échec » ; sans aucun état : « Aucun état : lance jaraaf.ps1 passe ».
- Sàmm transmet l'état écrit par Natt sans rien recalculer.
- Natt écrit deux sortes de fichier : `C:\IT-Mozaic\jaraaf\etat-circuit.json` (portée `amont`, tous les projets) et `C:\IT-Mozaic\jaraaf\<projet>\etat-circuit.json` (portée `depot`).
- Les deux portées montrent l'âge des données, le bandeau « État périmé », les alertes, la trace et des cartes de projet. `depot` ajoute le graphe, les arbitrages, les actions et les lots ; `amont` ajoute des onglets, qui filtrent les cartes sans ouvrir la vue d'un projet.
- La page ne peut pas demander un projet : c'est le fichier renvoyé par `/etat` qui décide. Lequel M1b sert : ticket `T-20261207-1845-b9-fichier-servi-par-etat` (défaut appliqué ici : le fichier `amont`).

## 3. Contrat de version `etat-circuit/1`
- Schéma de référence : `scratch-kit/templates/radar/etat-circuit.schema.json` (lu, jamais recopié).
- `web/etat.mjs` contrôle seulement : `schema`, `genere` (date lisible), `trousse`, `portee` ;
  - `depot` : `projet` (`nom`, `perime`), `xamxam`, et les listes `acteurs`, `branches`, `tickets`, `flux`, `alertes` ;
  - `amont` : `projets` (chacun `nom`, `perime`) ; `alertes` facultative.
- Évolutions en ajout seul : un champ absent s'affiche « n/d ». Un changement incompatible prend un autre numéro, que la page refuse tant qu'elle n'est pas adaptée.

## 4. `GET /serveurs` (pas encore lu par la page)
SPEC_SAMM, lot M2 : état des serveurs remote-control. Aucun format n'est fixé et `web/` n'appelle pas cette route : Sàmm peut la livrer après M1b ; son affichage fera l'objet d'un lot Studio.

## 5. `POST /action` (pas encore appelé par la page)
- Aujourd'hui Studio prépare des lignes à copier et n'exécute rien. Servir `web/` et `/etat` suffit pour M1b.
- Liste fermée (SPEC_SAMM section 4, lots M4 à M5b) : `demarrer`, `arreter`, `relancer`, `passe`, `ranger`, `repondre`, `gate`. Rien d'autre.
- Jeton porteur et confirmation à chaque action ; OUI tapé pour un ticket C. Le jeton ne va ni dans `web/`, ni dans l'adresse, ni dans `/etat`.
- Sàmm valide les arguments lui-même et les passe en tableau : le contrôle de `web/actions/` ne remplace pas le sien, et une ligne préparée n'est jamais reçue comme commande.
- Les lignes `repondre … -Source samm` (menu et panier) attendent la livraison K28c de la trousse ; les lignes `samm action …` attendent Sàmm.
- Le format du corps de la requête reste à fixer avec le lot Studio qui appellera la route.

## 6. Écoute et accès à distance
- Écoute, 403 et 405 : SPEC_SAMM sections 3 et 5 (M1) ; rien de propre à Studio.
- Limite connue : en `http://` hors de `127.0.0.1` ou `localhost` (adresse Tailscale), le navigateur ne donne pas accès au presse-papiers. Des boutons « Copier » restent alors sans effet ; la ligne reste affichée et sélectionnable. Décision demandée par le ticket `T-20261207-1830-b9-copier-hors-https` ; HTTPS lève aussi la limite.

## 7. Plus tard
`GET /lot?nom=` en lecture bornée (HANDOFF et fichiers modifiés d'un lot, brief B6) : à créer dans Sàmm. Le tiroir du lot ne l'appelle pas encore : il n'affiche que ce que porte l'état.

## 8. Essai sans Sàmm
Depuis la racine de ce dépôt :

```powershell
python -m http.server 8787 --bind 127.0.0.1
```

Puis `http://127.0.0.1:8787/web/index.html?src=fixture&f=depot-alpha` (autres valeurs de `f` : les noms des fichiers de `fixtures/` ; sans `f` : `amont`). Sans `src=fixture`, la page lit `/etat`, que ce serveur n'a pas.

Constat du 07/12 : les 7 fixtures s'affichent, clic sur chaque nœud, zoom Équipe, onglets et tiroir du lot compris, sans erreur de console ni requête hors origine. Captures : `pwsh -File scripts\captures.ps1 -Lot b9-integration` (plusieurs minutes).
