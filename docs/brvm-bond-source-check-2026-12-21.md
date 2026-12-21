# Vérification des pages obligataires BRVM — 21 décembre 2026

## Constat documentaire

Les pages publiques suivantes ont été consultées le 21/12/2026 :

- [Toutes les obligations](https://www.brvm.org/fr/cours-obligations/0) — page affichant une dernière mise à jour au 18/12/2026 à 22:45.
- [Obligations régionales](https://www.brvm.org/fr/cours-obligations/21) — même date de mise à jour affichée.
- [Bulletins officiels de la cote](https://www.brvm.org/fr/bulletins-officiels-de-la-cote) — bulletin du 18/12/2026 présenté comme dernier bulletin disponible.

## Changement applicatif

Le registre de sources déclare désormais explicitement les deux pages obligataires, avec les identifiants `brvm-all-listed-bonds` et `brvm-regional-bonds`. Elles restent `connected: false` et utilisent `manual_document_import`.

Aucun scraping, polling, import automatique, ni calcul de rendement n'est activé par cette modification. La page officielle est une source documentaire consultable, pas un contrat d'API.

## Règles de qualité

- Conserver séparément date de publication, date d'observation et date de consultation.
- Ne jamais qualifier les valeurs affichées de cours en direct.
- Vérifier le document officiel correspondant avant de transformer une donnée en observation validée.
- Une source enregistrée ne rend pas une observation automatiquement vérifiée.
- Les dates, codes, unités et montants doivent être contrôlés avant intégration au portefeuille.

## Blocage restant

Aucun endpoint machine-to-machine, droit d'accès automatisé ou format de flux authentifié n'a été confirmé. Le connecteur reste non connecté jusqu'à validation d'un contrat d'accès et de tests d'intégration reproductibles.
