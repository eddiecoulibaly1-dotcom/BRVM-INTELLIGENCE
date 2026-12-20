# Diagnostics de concentration du portefeuille simulé

Le diagnostic de concentration compare le poids de chaque position à un seuil de simulation. Pour le profil `balanced`, le seuil par défaut est de 25 % par position. Ce seuil est une heuristique produit configurable ; il ne constitue ni une norme de marché, ni un conseil d'investissement.

## Base de calcul et limites

- Les poids proviennent exclusivement des montants investis au coût de revient.
- Le module ne calcule pas la valeur de marché et retourne explicitement `marketValuationAvailable: false`.
- Une position au-dessus du seuil produit `concentration_alert`.
- Le diagnostic n'émet aucun ordre et ne modifie pas le portefeuille.
- Les données de marché doivent rester vérifiées par le pipeline de provenance avant toute simulation d'achat.

Avant de calculer une performance ou un risque de marché, il faudra connecter des cours secondaires authentifiés et horodatés. Le coût de revient ne doit jamais être présenté comme une valeur liquidative.
