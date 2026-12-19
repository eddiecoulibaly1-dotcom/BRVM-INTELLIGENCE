# Historique documentaire des indices BRVM

## Périmètre

Le module `src/domain/brvm-index-history.mjs` conserve cinq observations publiées dans des Bulletins Officiels de la Cote. Il s'agit d'un échantillon de séances publiées, et non d'une série quotidienne continue.

| Séance | Bulletin | Composite | BRVM 30 | Prestige |
|---|---:|---:|---:|---:|
| 04/12/2026 | 232 | 488,53 | 237,07 | 182,95 |
| 11/12/2026 | 237 | 483,06 | 234,31 | 180,47 |
| 14/12/2026 | 238 | 483,90 | 235,11 | 181,73 |
| 16/12/2026 | 240 | 482,45 | 234,07 | 181,05 |
| 18/12/2026 | 242 | 476,88 | 231,84 | 179,96 |

Les niveaux sont des points d'indice. Les variations sont des pourcentages publiés. Ils ne sont pas des prix de titres ni des montants FCFA.

## Sources primaires

- BOC n°232, 04/12/2026 : https://www.brvm.org/sites/default/files/boc_20261204_2.pdf
- BOC n°237, 11/12/2026 : https://www.brvm.org/sites/default/files/boc_20261211_2.pdf
- BOC n°238, 14/12/2026 : https://www.brvm.org/sites/default/files/boc_20261214.pdf
- BOC n°240, 16/12/2026 : https://bfin.brvm.org/boc/BOC_JOUR/BOC_20261216.pdf
- BOC n°242, 18/12/2026 : https://bfin.brvm.org/boc/BOC_JOUR/BOC_20261218.pdf

## Règles d'utilisation

- Chaque observation conserve sa date, son numéro de bulletin et son URL.
- Les dates non présentes dans ce jeu ne sont pas interpolées.
- `verified_document_snapshot` signifie transcrit d'un document officiel identifié ; ce statut ne signifie pas flux temps réel.
- `liveFeedConnected` reste `false`. Une ingestion automatisée et une validation de document ne sont pas encore connectées.
- Les variations annuelles sont celles publiées à chaque date ; elles ne sont pas recalculées à partir de cet échantillon discontinu.

Tests : `npm test`, fichier `tests/brvm-index-history.test.mjs`.
