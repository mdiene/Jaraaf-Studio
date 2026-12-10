# prevol
État, pièges, liens. 80 lignes au plus. Citer le lot, le rapport ou la migration qui fait foi, sans recopier compteur ni statut.
- 2026-12-09 : web/prevol.mjs (b21a, mission M-20261209-studio-pre-vol-diagnostic lot 1/3) lit le bloc facultatif `prevol` {natt_s, ram_libre_go, git} ; seuils dans web/seuils.mjs seulement ; pas encore branché (web/app.mjs et web/index.html réservés à b15a-coque, branchement au rebase) ; la trousse ne produit pas encore ce bloc.
- 2026-12-10 : b21b ajoute web/coupure.mjs (causes reseau|lecture|sans_battement ; `cause` rendu par lire()), web/fournisseurs.mjs (champ facultatif, n/d) et SEUILS_COUPURE (15 s) dans web/seuils.mjs ; toujours non branché (bloque_sur b15a-coque ; écarter sans_battement en ?src=fixture).
