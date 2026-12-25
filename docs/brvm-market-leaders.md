# BRVM daily leaders snapshot

The module `src/domain/brvm-market-leaders.mjs` transcribes the top five and bottom five daily performers shown on page 2 of BRVM BOC n°242 dated 18 December 2026.

- Source: https://bfin.brvm.org/boc/BOC_JOUR/BOC_20261218.pdf
- Observation date: 2026-12-18
- Prices are closing prices in XOF (FCFA).
- Daily changes are the percentages printed by the BRVM.
- The snapshot is historical and explicitly has `liveFeedConnected: false`.

## Interprétation correcte

The top five is a ranking of the largest **one-session percentage gains** in that bulletin. It is not a ranking of company quality, trading liquidity, valuation, dividend sustainability, or expected future return. A strong daily move alone is not a purchase signal. The bottom five is likewise a one-session loss ranking, not a forecast.

Before any investment analysis, compare at least:
- multi-year earnings, cash generation, debt and business outlook;
- valuation multiples and their underlying reporting period;
- dividend amount, payment date and sustainability;
- traded volume/value and practical liquidity;
- the investor's horizon, risk tolerance and portfolio concentration.

Do not infer these missing fundamentals from the daily leaderboard. Missing fields must remain unavailable until a dated, attributable source is ingested.

This dataset is not a continuously updated feed and must not be labelled as current intraday pricing. Refreshes require a new official bulletin and a separately dated snapshot. No interpolation or synthetic prices are permitted. The validator also enforces five rows per side, sign, ordering, disjoint symbols, positive closing prices and official-source metadata.

## Contrôle de cohérence du 19 décembre 2026

Lors du contrôle documentaire du 19 décembre 2026, la page officielle BRVM « Bulletin Officiel de la Cote » affichait une séance fermée et une table de cours par symbole, tout en conservant dans son bloc « Top 5 » les mêmes valeurs que le BOC n°242 du 18 décembre. Certaines valeurs du tableau par symbole différaient du bloc Top 5 (par exemple ONTBF affiché à 2 750 contre 2 765 dans le Top 5 ; PRSC à 3 870 contre 3 845 ; SLBC à 40 000 contre 39 970).

Source de contrôle : https://www.brvm.org/fr/marche/bulletin-officiel-de-la-cote (page consultée le 19 décembre 2026). Le BOC PDF n°242 du 18 décembre reste la source de cette fixture historique. La page web dynamique n'est pas utilisée pour écraser rétroactivement les observations du PDF : la date, le contexte de séance et la cohérence entre blocs doivent être résolus avant toute ingestion automatique. En attendant, le flux reste non connecté et ces différences sont un contrôle de qualité, pas de nouvelles cotations validées.

## Recontrôle public du 20 décembre 2026

La page officielle BRVM a été reconsultée le 20 décembre 2026. Elle affiche toujours comme dernier bulletin téléchargeable le BOC du 18 décembre 2026 et conserve une séance fermée sur sa page de marché. Son tableau par symbole continue d'afficher, pour plusieurs titres, des cours distincts du bloc Top 5 hérité du bulletin : ONTBF 2 750 contre 2 765 FCFA, PRSC 3 870 contre 3 845 FCFA et SLBC 40 000 contre 39 970 FCFA. Ces nombres sont des valeurs affichées dans deux sections de la page, pas une résolution de la divergence ni une nouvelle cotation certifiée. Ne pas les fusionner, ne pas choisir arbitrairement un champ et ne pas les utiliser pour simuler un ordre. Source consultée le 2026-12-20 : https://www.brvm.org/fr/marche/bulletin-officiel-de-la-cote. Le dernier document téléchargeable identifié reste le BOC du 2026-12-18 : https://bfin.brvm.org/boc/BOC_JOUR/BOC_20261218.pdf.
