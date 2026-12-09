# Preuve du critère 5 : contrôle Edge sans tête (b14a-vue-lot)

Commande : Edge 1280x1000 en mode sans tête, piloté par le protocole DevTools (WebSocket natif de Node, ni Playwright ni dépendance), page `web/index.html?src=fixture&f=depot-vue-lot` servie par un serveur statique local ; clic sur le paquet « Paquet vue du lot », puis « Vue du lot delta-vue », puis sur le ticket `T-20261209-1005-delta-ecran`.

Sortie (rejouée après les corrections de relecture) :

```
ouvert: {"visible":true,"halo":["Décisions de Moussa"],"handoff":["Fait : écran","Reste : <b>relecture</b>","Prochaine action : attendre la réponse"],"balisageInjecte":false,"etape":"Étape : Spécification","commandes":["scratch.ps1 gate -Name delta-vue"]}
erreurs de console: 0 []
```

Capture : `.scratch/reports/captures/b14a-vue-lot.png` (hors dépôt). Halo sur « Décisions de Moussa », HANDOFF en texte (aucun `<b>` injecté), clic sur le ticket J renvoyé à « Spécification », seule commande : `gate`.
