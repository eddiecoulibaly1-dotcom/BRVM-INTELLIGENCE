# Rapprochement des observations de marché

Le module `src/domain/market-observation-reconciliation.mjs` compare une ligne normalisée avec une transcription indépendante explicitement revue.

## Conditions
- Identité instrument, type, valeur, devise et date strictement identiques.
- URL de source identique.
- Statut de transcription indépendante `reviewed`.
- Page identique et empreinte documentaire SHA-256 au format hexadécimal de 64 caractères.

## Limite de confiance
Une empreinte fournie valide le format de la preuve, pas l'authenticité du fichier ni sa conservation. Le module ne télécharge pas le PDF et ne calcule pas lui-même son SHA-256. Il ne confère jamais le statut `verified`. Il retourne `reconciled: true` et exige encore `trusted_reviewer_authorization`.

La production de l'empreinte, la garde du document original, l'authentification du réviseur et la signature de son approbation doivent être assurées par un service d'ingestion fiable. Ne pas utiliser ce module seul comme mécanisme d'autorisation.
