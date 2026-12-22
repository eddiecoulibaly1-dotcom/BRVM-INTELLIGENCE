# Sécurité numérique du moteur obligataire

Le calcul déterministe de l'obligation à taux fixe accepte uniquement un objet d'entrée explicite. La maturité est limitée à 1 200 périodes (au plus 100 ans avec une fréquence mensuelle). Cette borne évite une allocation de tableau disproportionnée.

Les coupons, flux actualisés, prix, durations et DV01 sont contrôlés après calcul. Toute valeur non finie ou négative inattendue provoque une erreur au lieu d'être propagée dans le portefeuille.

Ces garde-fous ne remplacent pas les contrôles métier : le nominal, le coupon et le rendement doivent toujours provenir d'une source ou d'une hypothèse explicitement identifiée. Le module ne fournit aucun rendement par défaut, ne récupère aucune cotation et ne transforme pas un scénario en prix de marché.

Tests dédiés : `tests/bond-analytics-safety.test.mjs`.
