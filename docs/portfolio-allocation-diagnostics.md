# Allocation diagnostics

The portfolio risk assessment aggregates invested weights by the instrument category recorded at simulated acquisition (`instrumentType`). Category weights use cost basis divided by initial capital. They are not market-value allocations and do not include unrealized gains or losses.

Every position must carry a non-empty category. Missing category metadata is rejected rather than silently grouped as `other`. Categories are returned in deterministic alphabetical order. No live quotes, yields, or recommendations are inferred.

The balanced single-position threshold remains a configurable 25% simulation heuristic; category aggregation is descriptive and has no automatic category threshold.
