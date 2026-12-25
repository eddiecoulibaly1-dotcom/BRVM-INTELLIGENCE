# Calcul du rendement actuariel obligataire — périmètre et limites

Le module `src/domain/bond-yield.mjs` calcule un taux annuel effectif à partir d'un prix propre, d'un coupon couru explicitement fourni et d'un échéancier complet de flux futurs.

## Convention actuelle

- Prix sale = prix propre + coupon couru, dans la même unité monétaire.
- Convention de jours : ACT/365 fixe.
- Capitalisation : annuelle effective.
- Les flux doivent être strictement postérieurs à la date de règlement et positifs.
- Le solveur utilise une dichotomie avec une plage de taux bornée ; il échoue explicitement si la solution n'est pas encadrée ou ne converge pas.

## Données requises

Le calcul ne récupère aucune cotation et ne fabrique aucun flux. L'appelant doit fournir des données vérifiées : date de règlement, prix propre, coupon couru et tous les paiements futurs (coupons et remboursements de principal). Les unités doivent être homogènes.

Une date d'échéance ou un taux de coupon isolé ne suffit pas à reconstruire un échéancier amortissable. Les conventions de marché propres à chaque titre (calendrier, fréquence, jours ouvrés, fiscalité, frais, amortissements) doivent être modélisées avant d'utiliser le résultat pour une analyse de marché.

Le résultat est une estimation mathématique conditionnelle aux entrées, et non un rendement publié par la BRVM, une cotation en direct ou une recommandation d'achat. Le champ `sourceStatus` rappelle que les entrées doivent être vérifiées.

## Vérification

Exécuter `npm test`. Les tests couvrent un titre bullet synthétique, l'inclusion du coupon couru, les entrées invalides et le refus d'une résolution non convergente. Les valeurs de test sont purement mathématiques et ne décrivent aucun titre coté.
