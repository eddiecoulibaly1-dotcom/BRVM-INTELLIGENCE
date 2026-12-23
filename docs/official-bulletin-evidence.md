# BRVM official bulletin evidence gate

`validateOfficialBulletinEvidence` validates metadata for a document claimed to be a BRVM official bulletin.

## Contract

- Publisher must be exactly `BRVM`.
- Bulletin number must be a positive safe integer.
- Session date and retrieval timestamp must be valid ISO values.
- Document URL must use HTTPS, a BRVM allowlisted host, and a PDF path.
- Credentials, explicit ports, and URL fragments are rejected.
- Future retrieval timestamps are rejected.

## Important limitation

An accepted result means only that the supplied metadata passed this local gate. It does **not** download the document, inspect its PDF contents, verify a digital signature, or authenticate the bulletin. The result therefore exposes `contentAuthenticated: false` and uses the evidence class `claimed_official_bulletin`.

Before any observation can enter valuation, a separate ingestion process must fetch the document through an approved transport, preserve the original artifact and checksum, extract values with page-level references, and perform independent validation. A URL alone is never proof of a quoted price.

## Public reference checked on 23 December 2026

The BRVM search result exposed Bulletin Officiel de la Cote no. 244 for the session of 22 December 2026 at:

https://bfin.brvm.org/boc/BOC_JOUR/BOC_20261222.pdf

This reference is a test/documentation example only. No market observation is bundled into the application by this change.
