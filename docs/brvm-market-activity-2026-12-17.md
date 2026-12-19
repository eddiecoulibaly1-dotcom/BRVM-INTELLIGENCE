# Activité du marché BRVM — séance du 17 décembre 2026

## Source primaire

- Document : Bulletin officiel de la cote BRVM n° 241.
- Séance et publication : 17 décembre 2026.
- Page : 1.
- URL : https://bfin.brvm.org/boc/BOC_JOUR/BOC_20261217.pdf
- Nature : photographie documentaire historique, et non flux de cotations en direct.

## Marché des actions et droits

| Indicateur | Valeur publiée |
|---|---:|
| Capitalisation boursière | 18 655 102 249 851 FCFA |
| Volume échangé | 706 523 |
| Valeur transigée | 963 434 082 FCFA |
| Nombre de titres transigés | 45 |
| Titres en hausse | 4 |
| Titres en baisse | 33 |
| Titres inchangés | 8 |

Le contrôle de cohérence vérifie que 4 + 33 + 8 = 45.

## Marché obligataire

| Indicateur | Valeur publiée |
|---|---:|
| Capitalisation boursière | 13 485 945 484 006 FCFA |
| Volume échangé | 1 033 |
| Valeur transigée | 9 376 333 FCFA |
| Nombre de titres transigés | 12 |
| Titres en hausse | 1 |
| Titres en baisse | 2 |
| Titres inchangés | 9 |

Le contrôle de cohérence vérifie que 1 + 2 + 9 = 12.

## Règles de présentation

- Les montants sont en FCFA (XOF).
- Les volumes sont des quantités telles que publiées, sans conversion.
- Les marchés actions et obligations restent séparés.
- Les données ne doivent pas être présentées comme actuelles après la date de séance.
- Aucun prix, rendement ou signal d'investissement n'est dérivé de cette photographie.
- Le connecteur de cotations temps réel reste non connecté.

## Validation automatisée

Le module `src/domain/brvm-market-activity.mjs` contrôle le statut documentaire, la date, l'URL HTTPS, les valeurs entières sûres et la réconciliation des nombres de titres en hausse, baisse et inchangés.

Les tests correspondants sont dans `tests/brvm-market-activity.test.mjs`.
