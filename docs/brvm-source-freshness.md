# Classification de fraîcheur des sources BRVM

Le classificateur sépare l'heure d'observation de l'heure de collecte. Il renvoie
`fresh`, `stale`, `unknown` ou `invalid`, sans remplacer une date absente
par zéro et sans modifier les données de marché.

Le seuil par défaut est de 24 heures et peut être fourni par l'appelant. Ce seuil
est une règle technique de surveillance, pas une garantie que le marché est ouvert
ou que la donnée constitue une clôture officielle.

Les deux horodatages doivent inclure un fuseau (`Z` ou décalage UTC). Une
observation postérieure à la collecte est classée `invalid`.

Les sources publiques tierces peuvent aider à surveiller la fraîcheur, mais ne
sont pas assimilées automatiquement à une source officielle BRVM. La page de
données brvmdata documente elle-même des dates de collecte, des retards et des
limites de couverture : https://brvmdata.com/donnees/

La classification ne certifie ni le prix, ni le rendement, ni l'intégrité du
document source. Ces contrôles restent distincts.
