# Adaptateur de photographie officielle BRVM

## Objet
`normalizeOfficialBrvmSnapshot` normalise une photographie fournie par un appelant. Il ne réalise aucun appel réseau et ne télécharge pas la page BRVM.

## Contrat d'entrée
- `sourceUrl`: URL HTTPS sur `brvm.org` ou `www.brvm.org`.
- `observedAt` et `retrievedAt`: horodatages UTC ISO stricts, calendrier réel vérifié.
- `delayMinutes`: délai de diffusion annoncé, entier positif ou nul.
- `sessionState`: `open` ou `closed`.
- `quotes`: symboles, cours XOF entiers et variations numériques.

Le temps écoulé entre l'observation et la récupération doit être au moins égal au délai déclaré. Sinon le résultat contient `retrieval_before_declared_delay`. La frontière exacte est acceptée. Les fractions de seconde de l'horodatage d'observation sont prises en compte dans ce calcul : un instant à 14:45:00.123 UTC ne satisfait pas un délai de 15 minutes à 15:00:00 UTC.

Aucun cours de secours ni interpolation n'est appliqué.

## Limites de confiance
La validation contrôle la structure et le domaine, pas l'intégrité cryptographique du contenu, la fidélité de l'extraction ni les droits de réutilisation commerciale. La propriété `verification` le précise.

Le connecteur réseau, l'archivage de la réponse brute, le contrôle d'empreinte et le rapprochement avec les bulletins restent à construire. Ce module ne doit pas alimenter directement une recommandation d'investissement.

## Source publique
https://www.brvm.org/fr

La page peut afficher des cours différés. L'heure d'observation doit être distincte de l'heure de récupération et du statut de séance.
