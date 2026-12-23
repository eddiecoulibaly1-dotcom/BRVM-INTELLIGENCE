# Journal du portefeuille virtuel

Ce module rejoue un journal de mouvements simulés en XOF (FCFA). Il ne communique
avec aucun courtier et ne transmet aucun ordre.

## Contrat

- Le capital initial est fourni comme solde d'ouverture ; la configuration produit
  peut utiliser 500 000 XOF et le profil `balanced`.
- Les montants et quantités sont des entiers sûrs JavaScript.
- Les types pris en charge sont `deposit`, `buy`, `sell`, `fee` et
  `distribution`.
- Les achats diminuent la trésorerie du montant brut et des frais.
- Les ventes augmentent la trésorerie du montant brut diminué des frais.
- Les distributions documentées augmentent la trésorerie ; aucune distribution
  ou coupon n'est calculé automatiquement.
- Les ventes supérieures aux quantités détenues et les mouvements entraînant une
  trésorerie négative sont rejetés.
- Les identifiants doivent être uniques et les dates au format UTC ISO.

## Limites

Le journal établit uniquement les quantités et la trésorerie simulées. Il ne
calcule pas la valeur de marché des positions. Celle-ci exige des observations
séparées, vérifiées et suffisamment fraîches via le moteur de valorisation.
Les données de test sont synthétiques et ne représentent aucune cotation BRVM.
