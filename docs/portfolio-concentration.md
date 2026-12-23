# Analyse descriptive de concentration du portefeuille

`analyzePortfolioConcentration` calcule des mesures descriptives à partir d'une valorisation XOF déjà admise par `valueVirtualPortfolio`.

## Mesures

- Poids des liquidités et des titres dans la valeur totale.
- Poids de la plus grande position.
- Nombre de positions.
- Indice de concentration de type HHI, liquidités incluses comme une composante distincte.
- Poids de chaque position.

## Garde-fous

- Refuse toute valorisation non valide ou non libellée XOF.
- Vérifie la cohérence des totaux et l'unicité des instruments.
- N'infère ni secteur, ni volatilité, ni rendement, ni risque de crédit.
- Ne produit aucune recommandation d'achat ou de vente.
- Les nombres de test sont synthétiques et ne sont pas des cours BRVM.

Les poids sont des fractions entre 0 et 1. L'indice de concentration est exprimé sur une échelle de 0 à 10 000. Son interprétation est descriptive et dépend de la composition fournie.
