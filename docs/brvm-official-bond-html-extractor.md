# Extracteur HTML du tableau obligataire BRVM

## Périmètre

`extractOfficialBrvmBondTable(html)` transforme le HTML déjà obtenu en lignes brutes. Il n'effectue aucun appel réseau, ne contourne aucune protection et ne certifie pas l'authenticité du contenu. Le collecteur doit fournir séparément l'URL finale HTTPS autorisée, l'horodatage de collecte et, après téléchargement, l'empreinte SHA-256.

## Limites

- Taille HTML maximale : 2 Mo ; maximum : 1 000 lignes.
- Extraction par balisage de table HTML simple ; les tableaux rendus uniquement par JavaScript ou structurés avec des cellules complexes ne sont pas pris en charge.
- Les lignes restent brutes : la validation métier et la normalisation doivent ensuite passer par `normalizeOfficialBrvmBondRow`.
- Aucun rendement n'est calculé et aucune valeur absente n'est imputée.
- Les tests utilisent uniquement un petit fragment HTML synthétique, pas une cotation de marché.

## Séquence d'intégration

1. Télécharger depuis un hôte BRVM autorisé avec le client HTTP borné existant.
2. Conserver URL finale, date de collecte, taille et SHA-256.
3. Extraire les lignes avec ce module.
4. Normaliser chaque ligne avec le normaliseur obligataire.
5. Archiver le document et les rejets avant toute publication dans le radar.
