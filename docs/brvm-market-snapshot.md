# Contrat de snapshot du marché BRVM

Le module `src/domain/brvm-market-snapshot.mjs` normalise un instantané de marché à partir d'un payload déjà collecté. Il ne réalise aucun téléchargement.

## Origine autorisée

Les URL doivent utiliser HTTPS et l'hôte doit correspondre exactement à `brvm.org` ou `www.brvm.org`. Les sous-domaines non listés, les hôtes ressemblants, les identifiants intégrés dans l'URL et les ports non standards sont rejetés. Cette allowlist ne prouve pas l'authenticité du contenu et ne contrôle pas les redirections suivies par un collecteur externe.

## Données requises

- URL HTTPS sur un hôte BRVM autorisé.
- Horodatage UTC explicite, avec validation stricte des composantes calendaires (pas de normalisation silencieuse des dates impossibles).
- Retard de diffusion en minutes (zéro autorisé uniquement si la source le confirme).
- État de séance : `open`, `closed` ou `unknown`.
- Liste non vide d'instruments avec symbole unique, cours positif et variation facultative.

## Garde-fous

Toutes les lignes ressortent avec `dataStatus: unverified`, en XOF. Les symboles dupliqués et les dates impossibles sont rejetés. Le contrat ne prouve ni l'origine réelle des valeurs, ni leur fraîcheur, ni l'authenticité du document. Il ne télécharge aucune donnée et n'autorise aucun calcul de portefeuille.

Une réconciliation avec le bulletin officiel, une empreinte calculée du document et un processus de validation distinct restent obligatoires. La valeur `delayedMinutes` doit être renseignée à partir de la mention réelle de la source ; elle ne doit pas être supposée.

## Vérification

Exécuter `npm test`. Les tests couvrent les hôtes autorisés, les URL frauduleuses, les dates impossibles, les secondes fractionnaires valides, les symboles dupliqués et les valeurs d'instrument invalides.
