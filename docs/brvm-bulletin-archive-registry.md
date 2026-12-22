# Registre d'archive des bulletins BRVM

Ce module relie le résultat du téléchargeur borné à un contrat de stockage injectable.

## Identité et idempotence

Chaque document est adressé par son SHA-256 :

`brvm/bulletins/sha256/<digest>.pdf`

Le backend doit implémenter `putIfAbsent({ key, bytes, contentType, metadata })` et retourner `{ created: boolean }`. Le contrat interdit l'écrasement d'un objet existant. Une répétition du même téléchargement doit donc produire `already-present`, pas une nouvelle version silencieuse.

## Statut de confiance

Le registre conserve strictement `downloaded-unreviewed`. Un SHA-256 établit l'identité des octets, pas l'authenticité éditoriale de la publication ni la justesse des tableaux extraits. Aucun cours n'est extrait ni promu par ce module.

## Limite de cette tranche

Aucun backend durable n'est connecté. Il faut fournir un adaptateur concret (par exemple stockage objet avec création conditionnelle) et tester ses garanties de concurrence, de rétention et de contrôle d'accès avant de qualifier un document d'archivé durablement. Le module ne contient ni secret, ni identifiant de stockage.
