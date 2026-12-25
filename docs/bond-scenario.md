# Simulateur obligataire — scénarios déterministes

Le module \`src/domain/bond-scenario.mjs\` calcule une valeur actualisée à partir de flux de trésorerie fournis explicitement par l'appelant.

## Hypothèses

- Les temps sont exprimés en années et strictement croissants.
- Les montants sont positifs et exprimés en XOF.
- Le taux est un rendement annuel effectif de scénario, saisi explicitement en pourcentage.
- Actualisation : \`montant / (1 + taux) ^ temps\`.
- Duration de Macaulay : moyenne pondérée des temps par les valeurs actualisées.
- Duration modifiée : duration de Macaulay divisée par \`1 + taux\`.
- DV01 : approximation \`prix × duration modifiée × 0,0001\`.

## Garde-fous

Le résultat porte toujours le statut \`simulation_scenario_not_market_quote\`. Le taux d'entrée est une hypothèse de simulation, jamais un rendement observé. Le module ne génère pas les coupons : les flux doivent provenir de modalités contractuelles vérifiées. Il ne gère pas encore les conventions de marché spécifiques, les fréquences infra-annuelles, les jours courus ni les courbes multi-zones.

Les résultats ne doivent donc pas être utilisés comme prix d'exécution ou comme rendement de marché.
