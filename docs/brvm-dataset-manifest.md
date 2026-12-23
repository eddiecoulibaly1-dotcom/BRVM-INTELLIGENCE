# Manifeste des jeux de données BRVM

Ce contrat décrit l'enveloppe de provenance d'un fichier ou d'une table importée. Il ne certifie ni les valeurs, ni la complétude, ni les droits de réutilisation du jeu de données.

## Sources enregistrées

| Identifiant | Domaine | Niveau de confiance |
|---|---|---|
| `brvm-official` | `www.brvm.org` | Source primaire officielle |
| `brvm-session-database` | `bfin.brvm.org` | Source primaire officielle |
| `brvmdata-aggregator` | `brvmdata.com` | Agrégateur tiers non vérifié |

## Règles

Un manifeste doit fournir l'identifiant de source, le nom de table, l'URL HTTPS du domaine autorisé, l'horodatage de collecte avec fuseau et un nombre entier de lignes non négatif. Les bornes de dates, si elles existent, doivent être valides et chronologiquement ordonnées.

Même lorsqu'un manifeste est accepté, le résultat reste `publishable: false` et `requiresRowLevelValidation: true`. Les lignes doivent être contrôlées individuellement (instrument, unité, dates, doublons, corrections et preuve documentaire) avant toute utilisation dans le portefeuille.

## Limites opérationnelles

Ce module ne télécharge pas de fichiers, ne calcule pas d'empreinte cryptographique et ne vérifie pas les licences. Il ne doit pas être interprété comme un connecteur actif. La documentation publique de l'agrégateur annonce 76 tables issues de 20 sources et des lacunes connues ; ces métadonnées doivent être revérifiées lors de chaque collecte.

Référence du catalogue consulté le 23 décembre 2026 : https://brvmdata.com/donnees/
