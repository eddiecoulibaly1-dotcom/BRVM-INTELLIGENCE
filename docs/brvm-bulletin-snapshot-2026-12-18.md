# BRVM official index snapshot — 18 December 2026

The module `src/domain/brvm-bulletin-snapshot.mjs` contains three index observations transcribed from BRVM's official Bulletin Officiel de la Cote (BOC) no. 242 dated 18 December 2026.

Source: https://bfin.brvm.org/boc/BOC_JOUR/BOC_20261218.pdf

| Index | Close (points) | Daily change | Annual change |
|---|---:|---:|---:|
| BRVM Composite | 476.88 | +0.25% | +37.93% |
| BRVM 30 | 231.84 | +0.33% | +39.46% |
| BRVM Prestige | 179.96 | +0.64% | +24.76% |

## Data semantics and limits

- These are index levels and percentage changes, not individual equity prices.
- `verified_document_snapshot` means the values are transcribed from the cited official document; it does not mean a live market connection exists.
- `liveFeedConnected` is explicitly false. The snapshot must be displayed with its observation date and source.
- The fixture is historical and must not be relabelled as a current quote.
- The XOF currency field is contextual metadata; index levels are points, not FCFA amounts.
- No investment recommendation or portfolio valuation should be derived from this snapshot alone.

Automated validation: `npm test`, test file `tests/brvm-bulletin-snapshot.test.mjs`.
