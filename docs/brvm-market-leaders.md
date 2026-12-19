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
