# Contrat des observations de marché BRVM

Ce contrat normalise uniquement des observations rattachées à un document source. Il ne télécharge pas de PDF, ne calcule pas de cours et ne constitue pas une validation éditoriale de la cotation.

## Champs obligatoires

- `instrumentType`: `equity` ou `bond`.
- `symbol`: code instrument normalisé.
- `closePrice`: prix numérique positif fini, exprimé en XOF.
- `sessionDate`: date de séance ISO `YYYY-MM-DD`.
- `retrievedAt`: horodatage de collecte.
- `sourceUrl`: URL HTTPS sur un hôte BRVM autorisé.
- `sourceDocumentSha256`: empreinte SHA-256 du document archivé.

## Statut et limites

Une observation créée reçoit le statut `document-backed-unreviewed`. Cela signifie qu'elle possède une référence documentaire et une empreinte déclarée, pas que son extraction est exacte ou approuvée. Le rapprochement visuel/humain, la vérification du PDF et la persistance restent des étapes distinctes. Aucun cours d'exemple n'est fourni par le module.

Les montants XOF sont stockés comme nombres sans conversion implicite. La conversion d'affichage en FCFA ne doit jamais modifier la valeur source.

## Audit architectural — 25 décembre 2026

Correction du validateur ISO : contrôle calendaire réel et horodatage UTC strict, cohérence séance/collecte. Tests adversariaux de domaines, d'identifiants et de dates; données de tests purement synthétiques. Aucun appel distant, aucun coût additionnel ni dépendance ajoutée. Une empreinte déclarée n'est pas une preuve de téléchargement ni d'authenticité.
