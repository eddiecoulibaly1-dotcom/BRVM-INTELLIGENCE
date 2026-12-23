# Valorisation prudente du portefeuille virtuel

Le module `src/domain/virtual-portfolio-valuation.mjs` rapproche le résultat du journal comptable des observations de marché admissibles.

## Règles

- Le journal doit déjà être valide et réconcilié.
- Une observation doit passer `validateMarketObservation` et être explicitement marquée `verified`.
- La devise doit être XOF et le prix doit être un entier XOF positif.
- L'appelant fournit obligatoirement `now` et `maxAgeMs` : la fraîcheur n'est pas supposée universelle.
- Parmi les observations admissibles, seule la plus récente pour l'instrument est retenue.
- Une position sans observation vérifiée et fraîche reste non valorisée.
- Si une seule position manque de prix, `totalPortfolioValueXof` vaut `null`. Le module ne transforme pas une valorisation partielle en valeur totale.
- Aucun prix, rendement, dividende ou coupon n'est généré.

## Exemple d'intégration

```js
valueVirtualPortfolio({
  ledger: replayVirtualPortfolioLedgerResult,
  observations: trustedMarketObservations,
  now: Date.now(),
  maxAgeMs: policyForThisMarketSession
});
```

Le champ `verificationStatus: "verified"` doit provenir d'un processus d'ingestion de confiance. Une URL HTTPS seule ne prouve pas l'authenticité d'une cotation. Le fournisseur BRVM n'est pas connecté par ce module.

## Statuts

- `fully_valued_from_verified_observations` : toutes les positions ont un prix admissible et frais.
- `partial_valuation_missing_prices` : au moins une position est sans prix admissible ; le total est volontairement nul.

Les tests utilisent uniquement des valeurs synthétiques de test, sans correspondance avec un titre coté.
