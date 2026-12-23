# Contrôle d'autorité des sources de marché

Le validateur `src/domain/market-data.mjs` contrôle désormais l'autorité de l'URL associée à chaque observation.

## Règles

- HTTPS obligatoire.
- Identifiants intégrés à l'URL interdits.
- Port explicite non standard interdit.
- Fragment URL interdit afin d'éviter qu'une ancre soit confondue avec une référence documentaire.
- Lorsque `source.domain` est fourni, le nom d'hôte doit correspondre exactement (comparaison insensible à la casse).

Le champ `source.domain` reste facultatif pour préserver la compatibilité des observations historiques. Pour une source configurée, il est recommandé de le renseigner. Ce contrôle ne prouve pas à lui seul l'authenticité du contenu distant et ne remplace ni l'archivage du document ni la validation de l'observation.

## Tests

Les tests couvrent les ports, fragments et incohérences entre domaine déclaré et hôte URL. Exécuter `npm test`.
