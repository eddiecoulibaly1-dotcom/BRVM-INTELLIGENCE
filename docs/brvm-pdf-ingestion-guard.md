# Garde d'ingestion des bulletins PDF BRVM

Le module `brvm-pdf-ingestion-guard.mjs` prépare la frontière de sécurité entre un téléchargeur HTTP et le registre documentaire.

## Contrôles

- HTTPS uniquement et hôtes autorisés : `brvm.org`, `www.brvm.org`, `bfin.brvm.org`.
- URL PDF sans identifiants, port non standard, query string ni fragment.
- Validation de l'URL initiale et de l'URL finale après redirections : le téléchargeur doit transmettre les deux.
- Type MIME `application/pdf`, signature binaire `%PDF-` et taille plafonnée (20 Mio par défaut).
- Horodatage de collecte ISO avec fuseau obligatoire.
- SHA-256 calculé localement sur les octets reçus.

## Limites explicites

Ce module ne réalise aucune requête réseau, ne suit aucune redirection et ne stocke aucun fichier. L'appelant doit utiliser un client HTTP qui limite les redirections et transmet l'URL finale, le type MIME et les octets réellement reçus. Les métadonnées produites portent le statut `downloaded-unreviewed` : cela ne certifie ni l'authenticité juridique du bulletin ni l'exactitude de son extraction.

Le parseur de lots existant conserve ensuite le statut `document-backed-unreviewed`. Une revue documentaire reste nécessaire avant toute utilisation comme donnée de marché validée.
