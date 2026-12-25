# Portefeuille virtuel — registre de simulation

Le portefeuille démarre à 500 000 XOF avec le profil `balanced`. Le registre est purement local au domaine : aucune API de courtage, banque ou bourse n'est appelée.

## Règles
- Chaque achat/vente exige une observation de prix marquée `verified_market_observation`, horodatée et issue d'une URL HTTPS.
- Une donnée de démonstration, un prix sans source ou un prix non daté est refusé.
- Quantités entières, frais non négatifs, contrôle du solde et des positions.
- Les écritures sont immuables et marquées `simulation_only`.
- Les valeurs de portefeuille ne comprennent pas de valorisation de marché : les positions sont des quantités, pas des actifs marqués au dernier cours.

## Limites
Ce module ne récupère ni ne certifie lui-même les cours. Le statut de preuve doit être accordé par un adaptateur d'ingestion validant le document source et sa date. Avant raccordement à l'interface, il faut persister le registre et recalculer côté serveur pour éviter toute falsification client.
