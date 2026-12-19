# Moteur d'analyse obligataire déterministe

Le module `src/domain/bond-analytics.mjs` calcule le prix théorique, la duration de Macaulay, la duration modifiée et le DV01 d'une obligation à coupon fixe à partir d'hypothèses explicitement fournies.

## Entrées obligatoires

- Valeur nominale en XOF.
- Coupon facial annuel en pourcentage.
- Rendement de marché en pourcentage, explicitement fourni.
- Nombre de périodes jusqu'à l'échéance.
- Fréquence annuelle des coupons (1 par défaut).

Aucun rendement n'est déduit d'un coupon facial ou d'un résultat d'adjudication. En particulier, les rendements moyens pondérés d'une adjudication primaire ne doivent pas être réutilisés comme rendement secondaire actuel.

## Méthode

Le prix est la somme actualisée des coupons et du remboursement du nominal. La duration de Macaulay pondère les périodes par la valeur actuelle des flux ; la duration modifiée divise cette durée par (1+y/m). Le DV01 est approché par prix × duration modifiée × 0,0001.

Hypothèses simplificatrices : périodes régulières, coupon fixe, absence de défaut, fiscalité, frais, amortissement intermédiaire et convention de jours. Ce calcul est un moteur de scénario, pas une cotation ni une recommandation.

## Garde-fous

- Le rendement de marché est obligatoire : aucun défaut implicite.
- Les taux doivent être finis et compris entre 0 et 100 %.
- La fréquence est un entier de 1 à 12.
- Le résultat porte le statut `calculated_from_explicit_inputs`.
- Le module ne se connecte à aucun fournisseur de marché.
