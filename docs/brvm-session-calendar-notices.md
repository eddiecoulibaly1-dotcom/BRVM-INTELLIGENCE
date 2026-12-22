# Avis officiels de calendrier BRVM — décembre 2026

Ce module encode trois informations publiées dans le Bulletin officiel de la cote BRVM du 21 décembre 2026 (n° 243) :

- **24 décembre 2026** : horaires exceptionnels (Avis n° 368-2026/BRVM/DG), page 22. Phases en UTC, de la pré-ouverture à 09:00 à la fermeture/officialisation à 12:00. La BRVM précise une période aléatoire de +/- 60 secondes.
- **25 décembre 2026** : marché fermé pour le jour férié de Noël (Avis n° 367-2026/BRVM/DG), page 21.
- **28 décembre 2026** : reprise des séances annoncée dans le même avis, page 21.

Source primaire : https://bfin.brvm.org/boc/BOC_JOUR/BOC_20261221.pdf

## Limites

Ces entrées sont des avis de calendrier publiés, pas un flux de statut de marché temps réel. « scheduled-session » signifie uniquement que la reprise est annoncée par l'avis. Le module n'invente pas les horaires ordinaires du 28 décembre et retourne `null` pour toute date non documentée ici.

Les heures sont conservées en UTC, conformément au bulletin. L'incertitude de +/- 60 secondes est exposée dans `randomizationSeconds`, elle n'est pas convertie en heure exacte. Toute mise à jour doit citer un nouvel avis officiel, sa date de publication, sa page et son numéro.

