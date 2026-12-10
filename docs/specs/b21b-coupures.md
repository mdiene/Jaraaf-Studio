# SPEC b21b-coupures : diagnostic des coupures de flux et champ `fournisseurs` (mission M-20261209-studio-pre-vol-diagnostic, lot-2 sur 3)

- Classe du lot : courant ; Type : fonctionnel ; Exigences citées : M-20261209-studio-pre-vol-diagnostic, ADR-002 (amendé par T-20261210-0916-b21a-adr002-seuils)
- Spécification écrite par Jaraaf sur main à partir de la fiche de mission (option A décidée par Moussa le 10/12) ; la session de code ne lit ni la fiche ni `reponses\` : tout ce qu'il lui faut est ici.

## But
Studio dit « coupure » avec sa cause quand le flux s'arrête (réseau injoignable, lecture en échec, relevé de plus de 15 s sans battement) et garde le dernier état visible avec son âge. Il lit aussi un champ facultatif `fournisseurs` d'`etat-circuit/1` et l'affiche « n/d » s'il est absent. Lecture seule : aucune clé, aucun appel externe, rien sous `web/actions/**` ni `serveur/**`. Le lot reste courant : tout se fait dans des modules purs et des fixtures, sans écriture ni requête nouvelle.

## Définitions fixées ici
- Battement : le champ `genere` de l'état lu. Âge du battement = `maintenant - Date.parse(genere)`, ramené à 0 s'il est négatif (horloge en avance).
- Coupure, trois causes et trois seulement :
  - `reseau` : la requête n'aboutit pas (fetch rejeté, délai de 4 s dépassé) ;
  - `lecture` : réponse reçue mais inutilisable (HTTP non 2xx, JSON illisible, forme refusée par `controler`) ;
  - `sans_battement` : état lu correctement mais âge du battement strictement supérieur à 15 s.
  Si la lecture échoue, la cause est `reseau` ou `lecture`, même si le dernier état est aussi trop vieux.
- `fournisseurs` (forme fixée par ce lot, ajout seul au schéma) : tableau facultatif d'objets `{ nom, statut, diagnostic?, retry_apres? }`.
  - `nom` : nom du fournisseur sans numéro de version (`claude`, `gemini`, `deepseek`, `openai`, `ollama`) ;
  - `statut` : `ok`, `quota`, `limite`, `auth`, `coupe` ou `inconnu` ; toute autre valeur s'affiche `inconnu` ;
  - `diagnostic` : texte court facultatif, affiché comme texte ;
  - `retry_apres` : date ISO 8601 facultative ; illisible : `n/d`.
  Champ absent ou qui n'est pas un tableau : un seul affichage « n/d ». Les entrées qui ne sont pas des objets sont ignorées.

## Critères d'acceptation (binaires, `node --test tests/*.test.mjs`)
- [ ] `web/seuils.mjs` exporte, en plus de `SEUILS` laissé tel quel, `SEUILS_COUPURE` gelé valant `{ sans_battement_au_dela_s: 15 }` ; aucun autre seuil nouveau dans le lot ; `web/coupure.mjs` lit ce seuil seulement là.
- [ ] `lire()` (`web/etat.mjs`) ajoute en échec un champ `cause` qui vaut `reseau` (fetch rejeté ou délai) ou `lecture` (HTTP, JSON, forme) ; en succès `cause` vaut `null` ; `etat` et `erreur` gardent leur comportement actuel (dernier état gardé) ; les tests existants de `tests/etat.test.mjs` passent sans modification.
- [ ] `coupure(lecture, maintenant, seuils = SEUILS_COUPURE)` rend `null` sans coupure, sinon `{ cause, message, dernier }` ; table d'attendus écrite d'avance dans `tests/coupure.test.mjs` sur les fixtures `coupure-*` avec un `maintenant` fixe : battement à 10 s et à 15 s : `null` ; battement à 15,1 s et 16 s : `sans_battement` ; fetch rejeté : `reseau` ; HTTP 503 et forme refusée : `lecture`.
- [ ] Le message est en clair et dit la cause : « coupure : réseau injoignable », « coupure : lecture en échec (HTTP 503) », « coupure : aucun battement depuis 16 s » ; `dernier` donne l'âge du dernier état lu (via `age()` de `web/etat.mjs`) ou `n/d` s'il n'y en a pas.
- [ ] `installerCoupure(doc, section)` rend le message et l'âge du dernier état par `textContent` ; sans coupure, la section est vide et masquée ; le dernier état n'est jamais effacé par la coupure (test : après une lecture en échec, `lecture.etat` est l'état précédent et le rendu montre son âge).
- [ ] `fournisseurs(etat)` (`web/fournisseurs.mjs`) rend `n/d` si le champ est absent ou n'est pas un tableau, sinon une ligne par entrée objet `{ nom, statut, diagnostic, retry_apres }` ; statut hors liste : `inconnu` ; testé sur `fixtures/depot-fournisseurs.json` (les six statuts) et sur `fixtures/depot-alpha.json` (champ absent : `n/d`) ; `installerFournisseurs(doc, section)` rend par `textContent`.
- [ ] Reprise du lot 1, point (1) : un relevé Natt rouge s'affiche arrondi vers le haut au dixième, la comparaison restant celle de `niveauNatt` : `natt_s` 60,05 : valeur « 60,1 s », raison « Relevé Natt 60,1 s : au-delà de 60 s » ; 60,3 : « 60,3 s » ; 61 : « 61 s » ; 60 reste ambre (« 60 s ») ; vert et ambre gardent la troncature actuelle ; les tests de `tests/prevol.test.mjs` passent sans modification (cas nouveaux dans `tests/coupure.test.mjs` ou un fichier `tests/prevol-affichage.test.mjs`).
- [ ] Chaînes lues traitées comme du texte : caractères de contrôle et de direction neutralisés dans `nom`, `diagnostic` et le message d'erreur ; aucun `innerHTML`, `outerHTML`, `insertAdjacentHTML`, `fetch`, `localStorage` dans `web/coupure.mjs` et `web/fournisseurs.mjs` (test par lecture du source, comme `tests/arbitrages.test.mjs`).
- [ ] Aucune clé, aucun masque de clé, aucun nom de modèle versionné : `git grep -nE "sk-|\.secrets\.env|claude-[a-z]+-[0-9]|gemini-[0-9]|deepseek-[a-z]" -- web tests fixtures` est vide.
- [ ] Lecture seule tenue : `git diff main --stat -- web/actions serveur` est vide.

## Chemins prévus
- web/coupure.mjs (nouveau)
- web/fournisseurs.mjs (nouveau)
- web/diagnostic.css (nouveau, seulement si un style est nécessaire ; sinon ne pas le créer)
- web/seuils.mjs (ajout de `SEUILS_COUPURE`)
- web/etat.mjs (ajout du champ `cause` dans `lire()`)
- web/prevol.mjs (arrondi vers le haut de l'affichage rouge)
- fixtures/coupure-frais.json, fixtures/coupure-perime.json (états valides ; seul `genere` diffère)
- fixtures/depot-fournisseurs.json
- tests/coupure.test.mjs, tests/fournisseurs.test.mjs (nouveaux)
- docs/specs/b21b-coupures.md

Seuils de taille (tests exclus) : alerte à 150 lignes de production ou 8 fichiers, refus à 400 lignes ou 15 fichiers. Estimation : environ 110 lignes de production, 8 à 9 fichiers hors tests : l'alerte de nombre de fichiers est attendue (comme au lot 1), pas le refus.

## Tests modifiés
- Aucun. `tests/prevol.test.mjs` et `tests/etat.test.mjs` ne changent pas : c'est pourquoi le seuil de 15 s va dans un export séparé (`SEUILS_COUPURE`) et non dans `SEUILS`, que `tests/prevol.test.mjs` fige par `deepEqual`.

## Hors périmètre
- Lot 1, point (2) : branchement dans la coque (`installerPrevol`, `installerCoupure`, `installerFournisseurs` dans `web/app.mjs`, CSS dans `web/index.html`). `lot/b15a-coque` n'est pas fusionné dans main (vérifié le 10/12 : `git merge-base --is-ancestor lot/b15a-coque main` faux). Ligne d'état : `bloque_sur: b15a-coque`. À noter pour ce branchement : en mode `?src=fixture`, les fixtures ont un `genere` ancien ; la cause `sans_battement` n'y a pas de sens et le branchement devra l'écarter.
- Le bandeau « Lecture en échec » existant de `web/vue.mjs` n'est pas modifié (il sera remplacé par la coupure au branchement).
- Mobile 360 px (lot-3).
- Coffre de clés, `POST /api/secrets`, `.secrets.env` ; pings fournisseurs, quota, solde ; failover et routage par fournisseur (tranches 2 et 3). `fournisseurs` n'est rempli ici que dans les fixtures.
- Toute modification de `web/actions/**` et `serveur/**`.
- Tout autre seuil (âge, nombre de relevés manqués, délai de `retry_apres`) : s'il en fallait un, ticket C à Moussa, partie mise de côté.

## Tickets à émettre par la session de code
- Ticket J (trousse) : ajouter à `etat-circuit.schema.json` (`scratch-kit\templates\radar\`, hors dépôt) le champ facultatif `fournisseurs` dans la forme ci-dessus, en ajout seul. Le même ticket rappelle le bloc `prevol` (décision T-20261210-0916-b21a-forme-prevol). La session ne touche pas au schéma.
- Si la porte refuse les fixtures contre le schéma tant que le ticket n'est pas traité : défaut S, noter la ligne `defauts_appliques`, continuer.

## Décisions (recopiées ici ; la session cloud ne lit pas `reponses\`)
- T-20261210-0916-b21a-adr002-seuils : A, amender ADR-002 par ajout, exception limitée aux seuils du pré-vol posés dans `web/seuils.mjs` ; toute autre comparaison à un seuil reste interdite ; réexamen si la trousse fournit ces niveaux (décision de Jaraaf, classe J, 2026-12-10). Le seuil de 15 s entre dans cette exception : il vient des critères de réussite de la mission pré-vol, validés par Moussa, et il est posé dans `web/seuils.mjs`. L'amendement d'ADR-002 lui-même n'est pas fait par ce lot.
- T-20261210-0916-b21a-forme-prevol : A, garder la forme `prevol {natt_s, ram_libre_go, git: propre|modifie|conflit}` ; la trousse l'ajoute au schéma `etat-circuit/1` en ajout seul (décision de Jaraaf, classe J, 2026-12-10).
- Mission, décisions de Moussa (2026-12-09) : `fournisseurs` en ajout seul, affiché « n/d » s'il est absent, fixtures seulement ; statuts limités à `ok`, `quota`, `limite`, `auth`, `coupe`, `inconnu` ; fournisseurs désignés par leur nom, sans numéro de version ; Natt écrit toutes les 10 s.

## Preuves
- Sortie complète de `node --test tests/*.test.mjs` (commande et résultat), au HANDOFF.
- Sortie vide de `git diff main --stat -- web/actions serveur` et du `git grep` des clés, au HANDOFF.
- Capture des sections coupure (trois causes) et fournisseurs (fixture complète et « n/d »), rendues hors coque comme au lot 1, `docs/captures/b21b-coupures.png`, 0 erreur de console.

## Étapes de la session de code
1. Vérifier que la branche part d'`origin/main` à jour (contient `4371c00` et cette spécification).
2. Lire cette spécification, `.xamxam/sujets/prevol.md`, `.xamxam/lecons/prevol.md` et `.claude/HANDOFF-b21a-prevol.md`.
3. Tests d'abord : `tests/coupure.test.mjs` et `tests/fournisseurs.test.mjs` avec leurs tables d'attendus, rouges avant le code.
4. Code, puis `node --test tests/*.test.mjs` jusqu'au vert complet.
5. Notes Xamxam (cinq lignes au plus, dont deux leçons candidates avec preuve), commit local qui cite M-20261209-studio-pre-vol-diagnostic.
6. Porte sur le poste de Moussa : `scratch.ps1 gate -Name b21b-coupures`.
7. `/code-review medium`, recopiée dans `.scratch/revues/b21b-coupures.md`, chaque constat passé à `corrige` ou `refuse`.
8. `.claude/HANDOFF-b21b-coupures.md` (fait, tickets, reste, `bloque_sur: b15a-coque`), puis demande de fusion.
Aucun push : il reste à Moussa. Ne jamais lancer `scratch.ps1 pousser` ni `scratch.ps1 accord`.
