# Thème de Studio : jetons

Source visuelle : `scratch-kit\_essais\studio\maquette-circuit.dc.html` et `maquette-plan.dc.html`. Valeurs dans `web/theme/jetons.css` ; habillage dans `web/theme/theme.css`.

## Brancher
`web/style.css` importe `theme/theme.css` et range son apparence d'origine dans `@layer socle` : le thème, hors couche, l'emporte. Dans `style.css`, une nouvelle règle d'apparence va dans la couche ; une règle de comportement (position, focus, survol, mouvement coupé) reste hors couche.

Un nouvel écran écrit ses couleurs, rayons et durées avec ces variables, jamais en dur.

## États
| état | trait | texte | fond | forme en plus de la couleur |
|---|---|---|---|---|
| actif, en cours | `--actif` | `--actif-texte` | `--actif-fond` | halo, mention écrite |
| PASS, fusionné | `--pass` | `--pass-texte` | `--pass-fond` | |
| attente, relecture périmée | `--attente` | `--attente-texte` | `--attente-fond` | |
| blocage, ticket C | `--blocage` | `--blocage-texte` | `--blocage-fond` | halo, pastille d'alerte carrée |
| info | `--info` | `--texte-3` | | |
| agent | | `--agent-texte` | `--agent-fond` | |
| prévu | `--bordure-forte` | `--texte-3` | `--panneau` | pointillés |

L'état reste toujours écrit en toutes lettres : la couleur ne porte rien seule.

## Surfaces, rayons, espacements, texte
- Profondeur : `--fond` < `--fond-barre` < `--panneau` < `--carte` ; contrôle `--controle`, survol `--survol`.
- Rayons : panneau 14, bloc 10, contrôle 9, ligne 7, pilule 999.
- Espacements : `--esp-1` à `--esp-5` (4, 8, 12, 16, 20).
- Polices : Inter et JetBrains Mono si installées, sinon système (la CSP interdit les polices distantes). Mono pour les identifiants, les commandes et les nombres.
- Tailles : 11, 12, 13, 14, 15, 18.

## Halos et mouvement
- Halos : `--halo-actif`, `--halo-blocage`, `--halo-attente` ; en SVG `filter: drop-shadow(0 0 10px …)`, en HTML `box-shadow: 0 0 0 1px …, 0 0 14px …`.
- Durées : appui 150, état 260, tiroir 240, fondu 420, zoom 560, cascade 45, halo pulsé 2200, pulsation 1600 (ms).
- Courbes : `--courbe-impulsion` (zoom, paquets), `--courbe-tiroir`.
- Pour B10 : graphe `scale(2.6)` et fondu `--d-fondu` ; fenêtre `scale(.32)` vers 1 en `--d-zoom`.
- Pour B12 et B13 : case à venir `#161b22` ; halo pulsé de `--d-halo` ; session en pause hachurée, sans halo.
- `prefers-reduced-motion: reduce` et la case « Mouvement » coupent animations et transitions (`style.css`).
- Pas de transition d'opacité sur le graphe (T-20261207-1540).

## Contrastes (calcul WCAG sur les jetons, 07/12/2026)
| texte | fonds | rapport le plus bas |
|---|---|---|
| `--texte` | fond, panneau, carte, survol | 12,69 |
| `--texte-2` | barre, panneau, carte | 11,24 |
| `--texte-3` | fond, barre, panneau, carte | 6,99 |
| `--texte-discret` | panneau, cartes, barre, contrôle, blocage | 5,58 |
| textes d'état et d'agent | leurs fonds et le panneau | 7,07 |
| `--sur-actif` sur `--actif` | | 9,13 |
| `--commande` sur la barre | | 11,44 |
| `--fond` sur pass, attente, info (badges) | | 5,75 |
| blanc sur `--blocage` (badge) | | 4,85 |

Exception voulue : en focus (B3b), les éléments non liés tombent à 20 % (SPEC_SAMM 9.3).

## Captures
```powershell
pwsh -File scripts\captures.ps1 -Commentaire "ce qui change"
```
`-Racine <dossier>` montre le `web/` d'un autre arbre, en lecture seule (l'état « avant » depuis `main`). Images et `INDEX.md` : `.scratch\reports\captures` du dépôt d'origine.

## Écarts avec les références (07/12/2026)
Références : `scratch-kit\_essais\studio\html\`, capturées à chaque série (`ref-*.png`).

| vue de Studio | référence | reste à faire (hors thème : il faut du DOM ou des données) |
|---|---|---|
| depot-alpha, depot-beta, depot-ticket-c | circuit | onglets de projets, boutons d'en-tête, titre et légende du circuit, tracé et mentions des nœuds, Équipe en pastilles, trace et arbitrages, palette |
| depot-perime | circuit | mêmes écarts ; la maquette n'a pas de cas périmé |
| focus (porte, jaraaf) | circuit | menu sans titre ni raccourcis, inspecteur sans étiquette de statut ni boutons, console sans barre de titre |
| amont | circuit, onglet « Tous les projets » | onglets à pastilles et cartes faits (B7, `web/projets.mjs`) ; reste le détail d'un projet |
| depot-plan | plan | bandeau, filtres, damier, paquets et carte faits (B12, `web/plan-vue.mjs`, `web/plan-modes.mjs`)  ; panneau et actions faits (`web/plan-panneau.mjs`) ; reste les sessions (B13) |
| aucune | lot | écran à construire : étapes, tickets, onglets HANDOFF, Journal, Porte (B5, B6) |

## Limite connue
Le texte sombre des badges clairs vise la couleur posée par `web/paquets.mjs` (`rect[fill="#0f9f6e"] + .badge`) : si ce module change ses couleurs ou l'ordre rectangle puis texte, reprendre ce sélecteur.
