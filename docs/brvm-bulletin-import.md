# Contrat d'importation des bulletins BRVM

Le module `src/domain/brvm-bulletin-import.mjs` normalise une ligne **déjà extraite** d'un bulletin officiel. Il ne télécharge ni ne parse les PDF lui-même.

## Champs requis
- Date de séance ISO `YYYY-MM-DD`.
- URL HTTPS du document sur `www.brvm.org` ou `bfin.brvm.org`.
- Symbole, cours de clôture positif, volume entier non négatif et variation journalière.

Les nombres au format français (espaces de milliers et virgule décimale) sont normalisés. Une donnée absente ou illisible entraîne un rejet explicite; aucune valeur n'est estimée.

## Frontière de confiance
Toute ligne normalisée reçoit `verificationStatus: "unverified"` et `extractionStatus: "normalized-not-reconciled"`. Elle reste exclue de l'analyse jusqu'à rapprochement indépendant avec le PDF original et validation explicite par le processus de confiance. Le numéro de page est conservé lorsqu'il est fourni.

## Limites actuelles
L'extraction PDF, l'archivage immuable, les empreintes documentaires, le rapprochement humain/automatisé et la connexion à un flux BRVM ne sont pas implémentés. Ce contrat est une étape de normalisation, pas une preuve d'authenticité d'une cotation.
