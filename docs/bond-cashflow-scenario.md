# Simulation obligataire hypothétique
Le moteur reçoit un coût d'acquisition, un taux d'actualisation annuel effectif et des flux positifs explicites, exprimés en FCFA, avec leur échéance en années depuis la date de simulation. Les flux doivent être strictement ordonnés; regrouper les paiements simultanés.
Il calcule la somme actualisée et la valeur actuelle nette. Le taux fourni n'est pas un rendement actuariel calculé. Aucun échéancier n'est déduit du coupon facial; les remboursements amortissables doivent être explicitement fournis.
Les résultats sont hypothétiques, hors fiscalité sauf si les flux fournis en tiennent compte, non authentifiés et non admissibles comme cotations. Aucun accès réseau ni ordre réel. Le module n'est pas encore raccordé à React.
