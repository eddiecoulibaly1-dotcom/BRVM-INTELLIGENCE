# Valorisation du portefeuille virtuel

`valueVirtualPortfolio` calcule une valeur indicative en XOF à partir de positions virtuelles et d'observations déjà ingérées.

## Admission stricte

- Chaque position doit avoir un identifiant et une quantité entière positive.
- Une observation correspondante doit exister, être structurellement valide et porter le statut `verified`.
- Une politique explicite `maxAgeMs` est obligatoire ; aucune fraîcheur universelle n'est supposée.
- Une observation manquante, périmée, non vérifiée ou dupliquée fait échouer toute la valorisation (fail-closed).
- Aucune cotation, aucun rendement ni instrument n'est créé par ce module.

Les montants restent en XOF/FCFA. Le module est un calculateur de simulation, pas un système d'ordres ou de tenue de compte réel.

## Exécution

`npm test`

Les tests utilisent des observations synthétiques explicitement confinées aux tests ; elles ne constituent pas des données BRVM.
