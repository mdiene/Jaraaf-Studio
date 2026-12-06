# scratch en mode léger : vibe coding encadré, dès aujourd'hui (méthode 2.1)

Deux minutes de mise en place, aucune infrastructure : le bloc scratch dans `CLAUDE.md` et le rituel ci-dessous. Le mode léger repose sur la discipline de l'orchestrateur ; le mode complet ajoute les hooks, la porte signée et le scellé.

## Mise en place

- Avec la trousse : `scratch.ps1 init -HostRepo <dépôt>`.
- Sans la trousse : copier `templates/claude-md-block.md` à la fin du `CLAUDE.md` du projet, y écrire la commande de vérification rapide, créer `docs/specs/` et `docs/learnings/`.

## Le rituel d'un lot

**1. Spécifier (5 minutes)**. Dix à trente lignes dans `docs/specs/<lot>.md` : but, entrées et sorties, invariants, cas limites, critères d'acceptation binaires, chemins prévus. Moussa valide si le lot touche la paie, la fiscalité, le schéma ou la RLS.

**2. Démarrer frais**. Nouvelle session (`claude -w <lot>` ou `/clear`), point de reprise (commit ou étiquette). Un lot = un changement autonome, petit, tests compris (le guide de Google juge 100 lignes généralement raisonnables).

**3. Construire vite, vérifier souvent**. La vérification rapide tourne après chaque changement. Pour une interface : capture d'écran ou `/verify`. Exiger la preuve, c'est-à-dire la commande et sa sortie.

**4. S'arrêter à temps**. Trois échecs de suite sur la même vérification ou le même fichier : arrêt, impasse notée, question. Deux corrections humaines sans effet : `/clear` et un meilleur prompt plutôt qu'une troisième correction.

**5. Faire relire à froid**. `/code-review`, ou un relecteur en lecture seule à qui l'on donne la spécification : « compare le diff à la spécification, signale seulement les écarts de correction, ignore le style ».

**6. Clore**. Compte rendu court ; au plus deux leçons candidates avec preuve (seulement si une vérification est passée de FAIL à PASS ou si Moussa a corrigé) ; commit local qui cite l'exigence ; pas de push ; tâches dans le fichier Obsidian des tâches (ligne a_faire de l'état Jaraaf).

## Phrase de lancement pour l'orchestrateur

> Applique la méthode scratch. Spécification : `docs/specs/<lot>.md`. Vérification rapide : `<commande>`. Pose un point de reprise, reste dans les chemins prévus, montre la sortie des vérifications. Trois échecs de suite : arrête et explique. À la fin : compte rendu et leçons candidates avec preuve.

## Contrôler le travail déjà fait

`scratch.ps1 audit -HostRepo <dépôt>`, puis `docs/PROMPT_AUDIT_SCRATCH.md`. Sans la trousse, le prompt d'audit fonctionne aussi et signale les faits qu'il n'a pas pu obtenir.

## Ce que le mode léger ne garantit pas

Rien n'empêche mécaniquement un agent de modifier un test ou de dépasser un plafond : seuls les hooks, la porte et le scellé du mode complet le font.
