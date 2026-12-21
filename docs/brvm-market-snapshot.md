# Contrat de snapshot du marché BRVM

Le module `src/domain/brvm-market-snapshot.mjs` normalise un instantané de marché différé provenant d'une source HTTPS.

## Données requises
- URL HTTPS de la source.
- Horodatage UTC explicite de l'observation.
- Retard de diffusion en minutes (zéro autorisé uniquement si la source le confirme).
- État de séance : `open`, `closed` ou `unknown`.
- Liste non vide d'instruments avec symbole, cours positif et variation facultative.

## Garde-fous
Toutes les lignes ressortent avec `dataStatus: unverified`, en XOF. Le contrat ne prouve ni l'origine réelle des valeurs, ni leur fraîcheur, ni l'authenticité du document. Il ne télécharge aucune donnée et n'autorise aucun calcul de portefeuille. Une réconciliation avec un bulletin officiel et un processus de validation distinct restent obligatoires.

La valeur `delayedMinutes` doit être renseignée à partir de la mention réelle de la source ; elle ne doit pas être supposée.
