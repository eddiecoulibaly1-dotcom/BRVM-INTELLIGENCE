# Portefeuille de simulation

Le domaine `src/domain/simulation-portfolio.mjs` fournit un portefeuille virtuel local, sans courtier ni transmission d'ordre.

## Valeurs initiales

- Capital initial : 500 000 XOF (FCFA)
- Profil : `balanced`
- Mode : `simulation_only`
- Trésorerie initiale : 500 000 XOF

## Règles

1. Les quantités doivent être des entiers strictement positifs.
2. Une position ne peut être simulée qu'à partir d'une observation acceptée par la frontière de confiance `market-data.mjs` et explicitement marquée `verified`.
3. L'observation doit également être fraîche : 24 heures maximum par défaut, sans date future. La fenêtre et l'horloge peuvent être injectées pour les tests.
4. Les contrôles de fraîcheur ne remplacent pas l'authentification de la source : `verified` doit provenir d'un processus de confiance.
3. Les achats simulés ne peuvent pas dépasser la trésorerie disponible.
4. Les achats successifs d'un même instrument agrègent quantité et montant investi dans une position unique.
5. Le résumé vérifie l'identité comptable `trésorerie + montant investi = capital initial`. Il ne calcule pas de valorisation de marché ni de performance sans observation de prix vérifiée.
6. Le module ne fait aucun appel réseau, ne conserve pas les données et ne transmet aucun ordre.

## Limites

Le module est une brique métier pure. Il ne remplace pas encore le parcours UI du portefeuille, la persistance sécurisée, les frais, les règles de règlement/livraison, ni un moteur de valorisation. Les fixtures de tests sont synthétiques et ne constituent pas des cotations BRVM.
