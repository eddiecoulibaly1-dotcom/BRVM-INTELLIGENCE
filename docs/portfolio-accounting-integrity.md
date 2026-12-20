# Intégrité comptable du portefeuille de simulation

Le portefeuille de simulation est tenu en FCFA (XOF). Le capital initial reste une référence immuable et chaque opération simulée doit préserver l'identité :

`trésorerie + somme des coûts d'acquisition = capital initial`.

Le moteur refuse les états qui ne respectent pas cette identité, les positions dupliquées pour un même instrument, les quantités ou montants non entiers sûrs, les trésoreries négatives et les devises autres que XOF.

La valeur de marché n'est pas calculée à partir du coût d'acquisition. Tant qu'une observation de marché vérifiée et compatible n'est pas disponible, le résumé reste explicitement fondé sur le coût de revient (`cost_basis_only`) et indique `marketValueAvailable: false`.

Ces contrôles protègent uniquement le portefeuille virtuel local. Ils ne transmettent aucun ordre et ne constituent pas une recommandation d'investissement.
