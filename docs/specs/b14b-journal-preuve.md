# Preuve du critère 5 : contrôle Edge sans tête (b14b-journal)

Commande : Edge 1280x1000 sans tête, protocole DevTools (WebSocket natif de Node, aucune dépendance), copie temporaire de web/ et fixtures/ servie par un serveur statique local, avec un état `vj.json` = depot-vue-lot + journal de tests/journal-evenements.json ; clic sur le paquet « Paquet vue du lot », puis « Vue du lot delta-vue ».

Sortie :

```
vue true
{"visible":true,"selects":["projet","agent","nature"],"lignes":[3 lignes du lot delta-vue, du plus récent au plus ancien]}
erreurs de console: 0 []
```

Le lot est verrouillé (pas de liste « lot »), les trois autres axes sont proposés.
