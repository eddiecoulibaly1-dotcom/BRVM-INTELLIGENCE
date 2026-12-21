# Contrat d'importation des bulletins BRVM

Le module `src/domain/brvm-bulletin-import.mjs` normalise une ligne **déjà extraite** d'un bulletin officiel. Il ne télécharge ni ne parse les PDF lui-même.

## Champs requis
- Date de séance ISO `YYYY-MM-DD`.
- URL HTTPS du document sur `www.brvm.org` ou `bfin.brvm.org`.
- Symbole, cours de clôture positif, volume entier non négatif et variation journalière.

## Règles numériques
Les valeurs textuelles suivent la convention française des bulletins : espaces (y compris insécables) pour les groupes de milliers et virgule pour la décimale. Les groupes doivent être complets de trois chiffres. Les séparateurs ambigus ou mal formés (par exemple `1 2`, `1.234` ou `1,2,3`) sont rejetés plutôt que corrigés silencieusement. Les nombres JavaScript finis sont acceptés lorsqu'ils proviennent d'une étape d'extraction typée.

Une donnée absente ou illisible entraîne un rejet explicite; aucune valeur n'est estimée.

## Exemple documentaire de test
Le bulletin officiel du 18 décembre 2026, page 4, affiche NSBC avec un cours de clôture de 16 200 FCFA, un volume de 380 titres et une variation journalière de -1,22 %. Le test reprend ces champs comme exemple de normalisation. Cela ne constitue ni une ingestion en production ni une certification indépendante de l'extraction.

Source : https://www.brvm.org/sites/default/files/boc_20261218.pdf

## Frontière de confiance
Toute ligne normalisée reçoit `verificationStatus: "unverified"` et `extractionStatus: "normalized-not-reconciled"`. Elle reste exclue de l'analyse jusqu'à rapprochement indépendant avec le PDF original et validation explicite par le processus de confiance. Le numéro de page est conservé lorsqu'il est fourni.

## Limites actuelles
L'extraction PDF, l'archivage immuable, les empreintes documentaires, le rapprochement humain/automatisé et la connexion à un flux BRVM ne sont pas implémentés. Ce contrat est une étape de normalisation, pas une preuve d'authenticité d'une cotation.
