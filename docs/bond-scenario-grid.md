# Grille de scénarios de taux obligataires

Le module `src/domain/bond-scenario-grid.mjs` applique des chocs explicites au rendement annuel de scénario fourni par l'appelant. Par défaut, il calcule -100, -50, -25, +25, +50 et +100 points de base.

## Interprétation

Chaque ligne retourne le rendement hypothétique, la valeur actualisée des flux, l'écart en XOF et l'écart en pourcentage par rapport au scénario de base. Les flux doivent être fournis par l'appelant et provenir de modalités contractuelles contrôlées. Le module ne déduit aucun coupon, échéancier ou rendement d'un instrument.

Une hausse du taux d'actualisation réduit normalement la valeur actuelle des flux positifs ; une baisse l'augmente. Les scénarios sont des sensibilités théoriques, pas des prix négociables, des rendements observés ou des prévisions.

## Garde-fous

- Le rendement de base est obligatoire et doit être explicite.
- Les chocs sont des entiers en points de base, sans doublons.
- Un choc qui mène à un rendement inférieur ou égal à -100 % est rejeté.
- Chaque résultat porte le statut `simulation_scenario_not_market_quote`.
- Les conventions de marché, fiscalité, frais, défaut, liquidité et intérêts courus ne sont pas modélisés.

Validation : `npm test`, fichier `tests/bond-scenario-grid.test.mjs`.
