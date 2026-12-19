# Connecteur de données de marché

## État actuel

Aucun fournisseur de cotations authentifié n'est configuré. `createMarketDataProvider()` retourne donc `not_connected` et ne produit aucune valeur de remplacement. Les snapshots BRVM déjà présents dans le dépôt restent des transcriptions documentaires datées, distinctes d'un flux connecté.

## Contrat d'adaptateur

Un adaptateur futur doit exposer :

- un identifiant stable `id` ;
- une méthode asynchrone `fetchLatest(instrumentId)` ;
- une observation conforme à `validateMarketObservation`, avec source HTTPS, instrument, valeur, devise XOF, date UTC et état de vérification.

Le provider rejette les observations non vérifiées, structurellement invalides ou correspondant à un autre instrument. Les erreurs réseau sont retournées comme état `unavailable`, sans prix de secours.

## Sécurité et activation

Les secrets d'accès éventuels doivent rester côté serveur dans les variables d'environnement Vercel Preview, jamais dans le navigateur, le dépôt ou les fixtures de test. Avant activation, documenter les droits d'utilisation, la couverture instrumentale, la fréquence de mise à jour, les limites, les règles de cache et les conditions de licence du fournisseur.

## Validation

Exécuter `npm test`. Les tests utilisent un adaptateur local contrôlé et ne constituent pas une connexion à un fournisseur réel.
