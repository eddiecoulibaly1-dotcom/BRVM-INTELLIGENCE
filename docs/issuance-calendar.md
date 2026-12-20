# Calendrier des émissions UMOA-Titres

Le module `issuance-calendar.mjs` valide les entrées importées du calendrier public UMOA-Titres.

## Statuts distincts

- `planned` : date prévisionnelle ; elle peut encore évoluer.
- `announced` : avis d'appel d'offres publié ; cela ne prouve pas que l'adjudication est achevée.
- `realized` : résultat documentaire fourni ; le module exige un lien de résultat hébergé sur `umoatitres.org`.
- `cancelled` et `postponed` : statuts explicites, jamais déduits du calendrier.

Le passage de la date prévue ne transforme jamais une émission en adjudication réalisée. La validation de domaine est un garde-fou technique, pas une authentification cryptographique du document ni une validation métier du contenu.

Source publique de référence : https://umoatitres.org/emissions/

Aucun prix secondaire, coupon ou rendement n'est créé par ce module. Les résultats d'adjudication et les cotations BRVM restent deux catégories de données distinctes.
