# SPEC b8c-contexte : « Envoyer au contexte » (ROAD-B8)

- Classe du lot : C ; niveau d'autonomie : 3 ; Type : fonctionnel
- Exigences citées : ROAD-B8, ADR-001, ADR-002 ; fiche I-20261207-1244-b8 validée par Moussa
## But
Sur chaque ticket et chaque alerte d'un dépôt, donner la ligne `jaraaf.ps1 idee -Projet <p> -Texte "<ticket ou constat, lot : texte>"` à copier. Rien n'est exécuté, écrit ni envoyé.
## Entrées et sorties
- Entrée : état lu (donnée non sûre). Sortie : section `#contexte`, un repli par ligne ; action `idee` de la liste fermée.
## Invariants et cas limites
- Texte lu entre guillemets : liste de caractères admis ; guillemets (droits et typographiques), `$`, accent grave, retours à la ligne et sens d'écriture deviennent des espaces ; 200 caractères au plus.
- Projet et identifiant de ticket hors motif : pas de ligne. Lot hors motif : omis. Constat sans texte : pas de ligne.
- Aucun champ de saisie (pas de prompt libre). Portée amont ou sans état : section cachée.
## Critères d'acceptation (binaires, `node --test tests/*.test.mjs`)
- [ ] Lignes exactes pour un ticket et pour un constat.
- [ ] Texte piégé : la ligne garde deux guillemets, sans `$`, accent grave ni retour à la ligne ; projet ou identifiant piégé : refus.
- [ ] La page affiche une ligne par ticket et par alerte par textContent, sans champ de saisie ; amont et sans état : cachée.
- [ ] Relecture d'un état identique : la section n'est pas redessinée (un repli ouvert le reste).
## Chemins prévus
- web/actions/actions.mjs, web/contexte.mjs, web/contexte.css, web/vue.mjs, web/index.html, tests/contexte.test.mjs, docs/specs/b8c-contexte.md, .xamxam/sujets/contexte.md, .claude/HANDOFF-b8c-contexte.md
## Hors périmètre
- Exécution par Sàmm ; geste « Envoyer au contexte » des cartes d'équipe (inchangé).
