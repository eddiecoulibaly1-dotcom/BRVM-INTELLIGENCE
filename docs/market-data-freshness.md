# Fraîcheur des observations de marché

`classifyMarketDataFreshness` calcule l'âge calendaire d'une observation documentaire par rapport à une date de référence fournie par l'appelant.

Les seuils `currentThroughDays` et `staleAfterDays` sont obligatoires et configurables. Aucun seuil universel n'est imposé aux actions, obligations, BAT, OAT ou OPCVM.

États retournés :
- `current` : observation dans le premier seuil ;
- `delayed` : observation plus ancienne, mais dans le second seuil ;
- `stale` : observation au-delà du second seuil.

Cette classification ne vérifie ni la source ni le document. Elle ne change jamais le statut de vérification et retourne toujours `eligibleForLiveDisplay: false`. Une observation documentaire récente n'est pas un flux de cotation en temps réel.

Les dates impossibles, dates futures et seuils incohérents sont rejetés.
