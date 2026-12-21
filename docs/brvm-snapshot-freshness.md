# Fraîcheur des snapshots BRVM

Le module `src/domain/brvm-snapshot-freshness.mjs` classe l'âge d'un instantané à partir de son horodatage UTC et d'une politique fournie explicitement par l'appelant.

## Politique

- `currentThroughMs` : âge maximal considéré comme récent.
- `staleAfterMs` : limite au-delà de laquelle l'instantané est périmé.
- Les deux seuils sont obligatoires et doivent être cohérents.
- Une observation future est rejetée.
- Les seuils ne sont pas des règles de la BRVM : ils relèvent de la politique produit et doivent être définis par l'intégrateur.

## Séparation des garanties

Le résultat expose `current`, `delayed` ou `stale`, mais garde toujours `eligibleForLiveDisplay: false` et `verificationStatus: unverified`. La fraîcheur temporelle ne prouve ni l'origine du document, ni l'exactitude des valeurs, ni l'autorisation de les utiliser pour valoriser le portefeuille.

Aucune collecte réseau n'est effectuée par ce module.
