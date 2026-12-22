# Normalisation des lots d'observations BRVM

`normalizeBrvmObservationBatch` transforme les lignes déjà extraites d'un bulletin archivé en observations du domaine.

## Entrées requises

Chaque ligne fournit `instrumentType` (`equity` ou `bond`), `symbol` et `closePrice`. Les métadonnées communes du document doivent inclure la date de séance, l'horodatage de collecte avec fuseau, l'URL HTTPS autorisée et le SHA-256 du document archivé.

Les prix texte sont analysés par le parseur BRVM français. Les cellules absentes ou ambiguës sont rejetées, jamais converties en zéro.

## Sortie et limites

Le résultat sépare les lignes acceptées et rejetées et conserve le numéro de ligne d'origine. Les doublons de symbole dans un même bulletin sont rejetés.

Une ligne acceptée porte toujours le statut `document-backed-unreviewed`. Le normaliseur ne télécharge pas le PDF, ne calcule pas son empreinte, ne prouve pas l'authenticité de l'émetteur et ne remplace pas une revue indépendante. Il ne doit être appelé qu'après archivage et calcul du SHA-256 par le collecteur.
