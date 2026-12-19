# BRVM daily leaders snapshot

The module `src/domain/brvm-market-leaders.mjs` transcribes the top five and bottom five daily performers shown on page 2 of BRVM BOC n°242 dated 18 December 2026.

- Source: https://bfin.brvm.org/boc/BOC_JOUR/BOC_20261218.pdf
- Observation date: 2026-12-18
- Prices are closing prices in XOF (FCFA).
- Daily changes are the percentages printed by the BRVM.
- The snapshot is historical and explicitly has `liveFeedConnected: false`.

This dataset is not a continuously updated feed and must not be labelled as current intraday pricing. Refreshes require a new official bulletin and a separately dated snapshot. No interpolation or synthetic prices are permitted.
