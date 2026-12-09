# ADR-003 : vue par projet (?projet=)

- Date : 2026-12-09
- Statut : proposé (forme fixée par Moussa, réponse au ticket T-20261207-1845, 09/12)
- Complète ADR-002 par ajout seul ; ne change rien de ce qu'ADR-002 décide.

## Décision
- Studio : `?projet=<nom>` dans son adresse lui fait lire `GET /etat?projet=<nom>` (même origine). Sans paramètre, ou nom hors de la forme `^[a-z0-9][a-z0-9-]{0,63}$`, il lit `GET /etat` comme avant.
- Sàmm : `GET /etat?projet=<nom>` rend tel quel `<dossier de l'état amont>/<nom>/etat-circuit.json` (disposition que Jaraaf écrit déjà), seulement si `<nom>` a la forme ci-dessus et est exactement (casse comprise) l'un des `projets[].nom` de l'état amont. Sinon 404 : nom inconnu, piégé, répété, ou état amont illisible. Sans paramètre : l'état amont, inchangé.
- Le nom n'atteint le disque qu'après ces deux contrôles ; le serveur reste en lecture seule et la requête (paramètres) n'entre pas au journal.
- Vue amont : chaque carte de projet porte un lien « Vue du projet » vers `?projet=<nom>` ; les onglets gardent leur filtre (B7).

## Conséquences
- La liste des projets visibles est celle de l'état amont : un dossier présent mais hors liste n'est pas servi.
- État d'un projet absent ou illisible : même réponse que sans paramètre (`{"bandeau":"aucun état"}`, 200).
- Servir web/ par Sàmm (r3) reste à faire : avant r3, la page n'est même origine que derrière un relais.
