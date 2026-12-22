# Validation des codes instruments BRVM

Le contrat distingue les formats de codes actions et obligations.

- Action : 2 à 12 caractères alphanumériques majuscules (ex. `BICC`).
- Obligation : code alphanumérique suivi du suffixe de catégorie `.O` et d'un numéro de série de 1 à 2 chiffres (ex. `AFHB.O1`, `BABS.O1`).

Cette validation vérifie uniquement la forme du code. Elle ne prouve ni l'existence actuelle de l'instrument, ni sa négociabilité, ni son prix, ni son rendement. Ces éléments doivent provenir d'une observation BRVM sourcée et datée.

Les observations restent au statut `document-backed-unreviewed` jusqu'au rapprochement documentaire.
