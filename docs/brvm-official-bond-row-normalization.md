# Normalisation des lignes obligataires BRVM

Le module `src/domain/brvm-official-bond-row.mjs` normalise une ligne déjà extraite de la table publique des obligations. Il ne télécharge ni ne parse lui-même le HTML : le collecteur doit fournir les champs structurés et l'URL officielle consultée.

## Champs conservés

- Code et désignation tels que publiés ;
- date d'émission et date de maturité (une maturité vide reste `null`) ;
- cours du jour en valeur et coupon couru, conservés comme deux montants distincts en XOF ;
- dernier paiement (date et montant), qui doivent être présents ensemble ;
- URL officielle et horodatage UTC de collecte.

## Limite financière essentielle

Le cours en valeur n'est pas automatiquement qualifié de cours propre ou sale. Le coupon couru n'est pas ajouté au prix et aucun rendement n'est calculé. Le rendement actuariel nécessite notamment un prix de règlement défini, un échéancier futur vérifié, une date de règlement et une convention de calcul documentée. En leur absence, le champ de rendement reste explicitement nul.

Les données normalisées portent le statut `official-page-observation-unreviewed` : une page publique officielle est une provenance, pas une validation humaine de chaque instrument.
