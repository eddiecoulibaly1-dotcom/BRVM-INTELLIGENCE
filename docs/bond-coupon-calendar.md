# Calendrier documentaire des coupons obligataires

Le module `bond-coupon-calendar.mjs` valide des échéances publiées dans un document officiel BRVM et sépare strictement les montants attendus des encaissements prouvés.

## Source intégrée

Le Bulletin officiel de la cote BRVM du **9 décembre 2026**, page 8, indique pour le 21 décembre 2026 :
- CRRH.08 — montant net : 111,56 FCFA ;
- CRRH.09 — montant net : 151,25 FCFA.

Document : https://www.brvm.org/sites/default/files/boc_20261209_2.pdf#page=8

Ces deux lignes sont enregistrées avec le statut `scheduled`. La date d'échéance passée ne les transforme jamais automatiquement en paiements.

## Règle de trésorerie

- `scheduled` : revenu attendu, trésorerie inchangée ;
- `paid_verified` : exige une date de paiement et une preuve HTTPS hébergée sur un domaine BRVM autorisé ; seul ce statut est compté dans `verifiedReceivedXof`.

Le module ne déclenche aucune transaction, ne consulte aucun dépositaire et ne prétend pas disposer d'un flux temps réel. Une intégration de preuve de paiement reste à connecter et doit faire l'objet d'une validation humaine.

## Validation

Les tests couvrent la source, les dates, la devise XOF, la précision monétaire, les doublons et l'interdiction de créditer un coupon simplement arrivé à échéance.
