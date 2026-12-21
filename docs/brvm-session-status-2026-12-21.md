# BRVM session status and quote freshness — 21 December 2026

The dashboard session badge is backed by `src/domain/brvm-session-status.mjs`.

## Observation

- Official BRVM page checked: 21 December 2026 at 04:12 UTC.
- Session state shown by BRVM: closed.
- Latest market data date shown by the official market page: 18 December 2026.
- Source: https://www.brvm.org/fr/obligations-classiques
- Live feed: not connected.

## Display rule

The interface must keep the session-state timestamp separate from the market-data date. A page checked on 21 December does not imply that the displayed prices are from 21 December. The dashboard therefore shows "Séance fermée · données au 18/12".

The fixture is a dated documentary observation. It is not a continuously refreshed status endpoint, and the user interface must not label it "temps réel". Update the fixture only after checking the official BRVM page again.

Automated checks: `tests/brvm-session-status.test.mjs`.
