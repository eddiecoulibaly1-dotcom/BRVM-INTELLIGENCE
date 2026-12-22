# Politique de téléchargement documentaire BRVM

Le module `src/domain/brvm-pdf-download-policy.mjs` fournit des contrôles purs à appliquer par un futur client HTTP. Il ne réalise aucun appel réseau et ne stocke aucun document.

## Redirections

Avant de suivre chaque en-tête `Location`, le client doit appeler `validateBrvmDocumentRedirect`. La destination est résolue relativement à l'URL de réponse puis contrôlée par le registre des sources. Le nombre de redirections est borné à trois par défaut. Une destination non HTTPS ou hors de l'hôte autorisé est rejetée.

Le client réseau doit en plus désactiver les redirections automatiques de sa bibliothèque HTTP, sinon ces contrôles pourraient être contournés avant l'appel au validateur.

## Corps PDF

Après téléchargement en flux, le client doit appliquer une limite de taille pendant la lecture (25 Mio par défaut), puis transmettre le corps à `validateBrvmPdfPayload`. Le validateur contrôle le statut HTTP 200, le type MIME `application/pdf`, la cohérence éventuelle de Content-Length et la signature initiale `%PDF-`.

Ces contrôles vérifient la forme du fichier, pas son authenticité, son intégrité complète, sa sécurité contre les PDF malveillants, ni la véracité des cours extraits. Un SHA-256, l'archivage de l'original, une analyse antivirus/sandbox et un rapprochement documentaire indépendant restent requis avant toute validation humaine.

## État de connexion

Aucun téléchargement n'est activé dans cette tranche. Le registre demeure `connected: false`. Les observations extraites restent `unverified` et ne doivent pas alimenter la valorisation du portefeuille.

## Tests

`npm test` inclut les cas de redirection relative, hôte ressemblant, downgrade HTTP, limite de redirections, MIME incorrect, signature PDF absente, dépassement de taille et Content-Length incohérent.
