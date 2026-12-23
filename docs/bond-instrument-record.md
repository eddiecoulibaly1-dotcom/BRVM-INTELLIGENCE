# Registre des caractéristiques obligataires

Le module `src/domain/bond-instrument-record.mjs` valide la cohérence structurelle des caractéristiques contractuelles d'une obligation avant leur stockage.

## Champs contrôlés

- Code instrument et émetteur.
- Devise XOF et nominal strictement positif.
- Dates UTC d'émission et d'échéance, avec échéance postérieure à l'émission.
- Coupon facial et fréquence lorsqu'ils sont publiés ; une donnée absente reste `null`.
- Source HTTPS nommée, date d'observation et date de récupération.

## Limite de confiance essentielle

Le résultat porte toujours le statut `structure_validated_not_authenticated` et `pricingEligible: false`. Une URL HTTPS et une structure cohérente ne prouvent ni l'authenticité du document, ni l'exactitude des termes. Seul un processus d'ingestion documentaire contrôlé pourra faire évoluer ce statut.

Le validateur ne crée aucun instrument, ne complète aucun coupon manquant, ne déduit aucun rendement et ne transmet aucune donnée au moteur de valorisation. Les tests utilisent exclusivement un instrument fictif de test.

Validation : `npm test`.
