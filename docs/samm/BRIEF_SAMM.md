# Brief Sàmm (étape 0, M0, 06/12/2026)

Source : `docs/cadrage/SPEC_SAMM.md` (copie de la spécification de Moussa). Les sections 1 à 9 de la spécification font foi ; en cas d'écart avec le prompt externe, la section 10 tranche. Les réponses par défaut de la section 7 sont acceptées : `jaraaf\samm\DECISIONS_MOUSSA.md` ne contient aucune décision contraire (0 ticket, aucune réponse).

## 1. État des lieux (lecture seule)
- Dépôt `C:\IT-Mozaic\samm` : un commit (`init du projet samm`), installé par `nouveau-projet.ps1` : Tabax (`.scratch/`, `.claude/`), Xamxam (`.xamxam/`, carte vide), `CLAUDE.md`, `REVIEW.md` (aucun chemin C ni règle propre déclarés), `docs/` de la trousse. Aucun code, aucun test, aucun secret suivi.
- Criticité 2, non validée par Moussa (`validated_by_human: false`). Vérification rapide : « à renseigner » dans `.scratch/scratch.config.json` (fichier protégé : à demander à Jaraaf, question 5).
- Jaraaf a déclaré le projet : `jaraaf\samm\` existe, 0 session, 0 lot, 0 ticket.
- Maquette : `scratch-kit\_essais\radar\circuit-reference.html` (327 lignes, 47 Ko, un fichier). Fonctionnel : carte de transit, étapes, scénarios, projets, boucle `tick(now)`. Données en dur (`STEPS`, `STEP`, `OPS`, `P`, `EDGES`) à remplacer par `/etat`. Aucun clic sur un flux. Maquette lue dans le fichier, non ouverte dans un navigateur.
- Natt (K28a) : spécifié dans `scratch-kit\docs\CADRAGE_RADAR_20261206.md`, **pas livré** ; le schéma `etat-circuit.schema.json` n'existe pas. K28c (`-Source samm`) : pas livré.
- Non vérifié (aucun lancement de `claude`) : le format du journal de `claude remote-control` d'où M2 lira le lien de session.

## 2. Fiche
- **Nom** : Sàmm (`samm`). **Phrase** : poste de vigie et de commande qui montre l'état du circuit Jaraaf et pilote à distance les sessions Claude du poste, sans l'application de bureau.
- **Cibles** : Moussa seul, depuis téléphone ou autre ordinateur, par Tailscale.
- **MVP** : M1 à M4 (voir, savoir quels serveurs tournent, les garder en vie, les démarrer et arrêter). `repondre` (M5) et `gate` (M5b) suivent, après K28a et K28c.
- **Hors MVP** : tout ce que la section 2 de la spécification exclut (écrire dans un dépôt ou `DECISIONS_MOUSSA.md`, accord de fusion, fusion, push, sceau, `nouveau-projet`, `renommer-agents`, suppression, appel de modèle, commande libre) ; lanceur `tabax.ps1 samm` (lot de la trousse, plus tard) ; lecture par le Scheduler.
- **Pile** : PowerShell 7, `HttpListener`, un fichier HTML, sans npm ni compilation (ADR-001). Aucune dépendance nouvelle.

## 3. Constitution (règles vérifiables)
1. Écoute seulement sur 127.0.0.1 et l'adresse Tailscale 100.64.0.0/10 ; autre client = 403 journalisé. Vérif : test de refus (M1a).
2. Aucune chaîne de commande reçue : `/action` prend un nom d'action et des arguments validés contre `samm.config.json` et `jaraaf.config.json`, passés en tableau. Vérif : tests de refus (M4).
3. Sàmm n'écrit ni dans un dépôt ni dans `DECISIONS_MOUSSA.md` ; il écrit seulement `journal\` et `serveurs\`. Vérif : revue + grep des chemins d'écriture.
4. Aucun appel de modèle ; Sàmm n'ouvre jamais de session, il donne le lien. Vérif : grep, aucun client HTTP sortant.
5. Aucun secret dans le dépôt, le journal ou les logs ; jeton hors dépôt. Vérif : détection de secrets de la porte.
6. Aucune valeur métier ou légale en dur ; chemins, ports, projets viennent de la config. Vérif : revue.
7. Un compteur ou statut s'affiche depuis `/etat`, jamais recopié ni recalculé. Vérif : test de la page sur fixture.
8. `prefers-reduced-motion: reduce` arrête la boucle `requestAnimationFrame`, tout reste cliquable (spec 9.6). Vérif : test de page (M1b).
9. Une action C ne part qu'avec jeton + confirmation (+ OUI tapé pour un ticket C). Vérif : tests de refus (M4, M5).

## 4. Notes de clarté
- Clarté du besoin : **8/10**. Un agent autonome pourrait-il l'implémenter : **7/10** pour M1 à M4. Manque : schéma de `etat-circuit.json` (K28a), format du journal remote-control, mécanisme du jeton, droit d'écoute sur l'adresse Tailscale.

## 5. Angles morts
1. **Réservation d'URL** : `HttpListener` hors localhost demande en général un droit administrateur ou un `netsh http add urlacl` (à vérifier en M1a).
2. **Taille de M1** : la page seule (327 lignes de maquette) dépasse l'alerte de 150 lignes ; M1 est découpé en M1a et M1b.
3. **Schéma de `/etat`** inconnu avant K28a : M1a écrit sa fixture, à réconcilier à la livraison de Natt.
4. **Jeton** : « magasin d'identifiants de Windows » sans module = DPAPI (`ConvertFrom-SecureString`), fichier hors dépôts ; un module SecretManagement serait une nouvelle dépendance (ticket J).
5. **Poste endormi** : le gardien ne peut rien (Wake on LAN, préparation de Moussa, spec section 6).
6. **Seetkat** requis sur les chemins C (`serveur/**`, `gardien/**`, `actions/**`).
7. Test « hors Tailscale » : par injection de l'adresse cliente dans une fonction pure, pas par un second réseau.
8. Police Archivo : la page doit rester lisible sans elle (aucune dépendance externe).

## 6. Questions (défaut appliqué)
1. **Jeton** : DPAPI dans `%LOCALAPPDATA%\samm\jeton.bin`, hors dépôts, généré par une commande locale ? Défaut : oui.
2. **Écoute Tailscale** : si `HttpListener` exige un droit, Moussa lance une fois `netsh http add urlacl` (demande `demandes\<id>.md`) ? Défaut : oui ; en attendant, M1a écoute sur 127.0.0.1 seul.
3. **Fixture `/etat`** : M1a définit un schéma minimal tiré de la maquette et le réconcilie quand K28a livre le sien ? Défaut : oui.
4. **Découpage** : M1 en M1a serveur (classe C) et M1b page (courant) ? Défaut : oui.
5. **Fichiers protégés** : Jaraaf renseigne la vérification rapide dans `.scratch/scratch.config.json` (script d'assertions maison `tests/run.ps1`, sans dépendance) et Moussa valide la criticité 2 ? Défaut : oui.
