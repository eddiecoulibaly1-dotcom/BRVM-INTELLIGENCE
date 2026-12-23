# Classification de fraîcheur des sources BRVM

Le module classifyBrvmSourceFreshness sépare la date de récupération, la dernière séance connue et la date du dernier bulletin officiel identifié.

Le statut current signifie uniquement que la récupération respecte la politique d'âge fournie par l'appelant. Il ne certifie ni l'exactitude d'une observation ni son caractère officiel.

Classes : official_bulletin (document BRVM identifié), session_database (base des séances), third_party_aggregator (agrégateur tiers). Une base de séances ou un agrégateur ne sont jamais requalifiés en bulletin officiel.

Exemple documentaire observé le 22 décembre 2026 : brvmdata indique une récupération de la base BFIN le 22 décembre à 22:07 UTC et une dernière séance au 21 décembre. La ligne du Bulletin Officiel de la Cote indique séparément une dernière récupération le 18 décembre à 21:01 UTC. Ces dates ne doivent pas être fusionnées.

Source de l'instantané : https://brvmdata.com/donnees/ (consulté le 23 décembre 2026). Il s'agit d'un agrégateur tiers sans garantie d'exactitude ; vérifier les documents originaux avant toute décision.

Aucune donnée de marché n'est importée par ce module. Aucun prix ou rendement n'est créé.