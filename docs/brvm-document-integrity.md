# Manifeste d'intégrité des bulletins BRVM

Le module `src/domain/brvm-document-integrity.mjs` crée un manifeste de provenance pour un document déjà téléchargé.

## Métadonnées conservées

- identifiant de source issu du registre ;
- URL HTTPS dont l'hôte est autorisé ;
- date documentaire explicite ;
- horodatage de collecte ;
- taille exacte en octets ;
- empreinte SHA-256 ;
- statuts explicites indiquant que l'authenticité et l'extraction ne sont pas encore validées.

## Garanties et limites

La vérification recalcule SHA-256 sur les octets fournis et compare la taille et les métadonnées. Elle détecte une modification du fichier après création du manifeste.

Une empreinte ne prouve pas l'origine du document : elle prouve seulement que les octets vérifiés correspondent à ceux décrits par le manifeste. L'URL et l'hôte autorisé constituent des éléments de provenance, pas une signature cryptographique de la BRVM.

Avant qu'une donnée extraite puisse alimenter le portefeuille, il faut encore conserver l'original, examiner la structure PDF, rapprocher les valeurs avec les tableaux du bulletin, enregistrer les pages et champs sources, puis appliquer le statut de validation indépendant. Aucun prix n'est créé ou certifié par ce module.

## Tests

Six tests couvrent la création déterministe, les modifications de taille et de contenu, les domaines ressemblants, les dates invalides et les octets manquants.
