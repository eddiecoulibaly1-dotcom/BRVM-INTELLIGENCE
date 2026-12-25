# Données documentées — adjudication Côte d'Ivoire du 15 décembre 2026

## Source primaire

Compte rendu officiel UMOA-Titres :
https://umoatitres.org/wp-content/uploads/2026/10/Compte-Rendu-CI-ES-15.12.2026.pdf

- Date d'adjudication : 15 décembre 2026.
- Date de valeur : 16 décembre 2026.
- Émetteur : État de Côte d'Ivoire.
- Date du document : 15 décembre 2026.
- Les champs sont transcrits des tableaux des caractéristiques d'émission et des résultats détaillés.

## Contenu intégré

Le module \`src/domain/umoa-adjudication-fixtures.mjs\` expose quatre instruments documentés :
- BAT 364 jours, ISIN CI0000011144, nominal unitaire 1 000 000 FCFA ;
- OAT 3 ans, ISIN CI0000011151, nominal 10 000 FCFA, taux fixe annoncé 5,20 % ;
- OAT 5 ans, ISIN CI0000011169, nominal 10 000 FCFA, taux fixe annoncé 5,45 % ;
- OAT 7 ans, ISIN CI0000011177, nominal 10 000 FCFA, taux fixe annoncé 5,70 %.

Résultats par catégorie transcrits séparément :
- BAT : 9 000 millions FCFA soumis, 0 retenu ;
- OAT 3 ans : 61 530 millions soumis, 0 retenu ;
- OAT 5 ans : 72 744,27 millions soumis, 65 561,45 millions retenus ; rendement moyen pondéré d'adjudication 6,98 % et prix moyen pondéré 93,7255 % ;
- OAT 7 ans : 44 438,55 millions soumis et retenus ; rendement moyen pondéré d'adjudication 7,18 % et prix moyen pondéré 92,0924 %.

## Sémantique et limites

Les taux fixes annoncés (coupons contractuels) sont distincts des rendements moyens pondérés constatés à l'adjudication. Ces derniers ne sont pas des rendements secondaires actuels ni des rendements garantis pour un acheteur à une date ultérieure.

Les montants sont exprimés en millions de FCFA lorsque le champ porte le suffixe \`MillionsXof\`. Les valeurs nominales unitaires sont en FCFA. Les champs absents restent \`null\`.

Le statut \`documented_not_market_quote\` est obligatoire : les données décrivent une adjudication historique et des caractéristiques d'émission, pas un cours négociable. Le module ne crée pas de recommandation, d'ordre ou de prix secondaire.

## Validation

Les tests vérifient les ISIN, les valeurs nominales, les taux annoncés, les montants retenus, la provenance et la séparation entre coupon et rendement d'adjudication.

Exécuter :
\`\`\`bash
npm test
npm run typecheck
npm run build
\`\`\`
