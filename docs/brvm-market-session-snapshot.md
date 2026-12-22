# Contrat de snapshot de séance BRVM

Ce module normalise les champs extraits de la page publique BRVM sans prétendre fournir un flux temps réel certifié.

## Statuts

- `intraday-indicative` : la séance est indiquée ouverte. Les niveaux et variations sont des observations intrajournalières différées selon le délai source.
- `session-page-observation` : la page indique une séance fermée, mais le contrat ne certifie pas à lui seul une clôture officielle.
- `closingPriceEligible` reste toujours `false`. Les cours de clôture individuels doivent venir d'un bulletin officiel archivé et rapproché.

## Données manquantes

Une activité absente est représentée par `null`. Un zéro explicitement observé reste `0`; aucune valeur n'est imputée.

## Provenance

Les sources doivent être des URL HTTPS sur `brvm.org` ou `www.brvm.org`. Le champ `observedAt` doit comporter un fuseau horaire explicite. Le contrat ne télécharge pas les données et ne stocke aucun document.

## Exécution

`node --test tests/brvm-market-session-snapshot.test.mjs`

Source de référence utilisée pour définir les champs : page officielle des bulletins de cote, consultée le 22 décembre 2026. L'extraction doit enregistrer son heure réelle de collecte et conserver la distinction séance ouverte / séance fermée.
