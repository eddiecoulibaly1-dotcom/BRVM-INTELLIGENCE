# Readiness de l'adaptateur BRVMData

## Constat documentaire — 23 décembre 2026

Le catalogue public de BRVMData indique 76 tables issues de 20 sources publiques, une fraîcheur de catalogue au **22 décembre 2026 à 22:45 UTC** et une dernière séance BRVM publiée au **21 décembre 2026**. Il distingue plusieurs provenances, notamment le bulletin officiel BRVM et la base BFIN, mais agrège également des sources tierces.

Source consultée : https://brvmdata.com/donnees/

Le dépôt public BRVMetrics précise que les données sont mises à disposition pour l'analyse personnelle, la formation et la vérification, sans garantie d'exactitude, et renvoie aux conditions des sources pour un usage commercial : https://github.com/harzat/brvm-data-public

Ces informations ne constituent ni une licence de redistribution commerciale, ni une autorisation d'ingestion automatique par BRVM INTELLIGENCE.

## Contrat d'activation

Le module src/domain/brvm-data-provider-readiness.mjs garde l'adaptateur fermé par défaut. L'ingestion ne peut être déclarée prête que si les conditions suivantes sont toutes satisfaites :

1. L'URL appartient exactement à brvmdata.com ou www.brvmdata.com, en HTTPS, sans identifiants, port explicite ni fragment.
2. L'usage prévu est déclaré.
3. Une revue humaine des conditions a explicitement renseigné authorizationStatus = approved_for_intended_use pour cet usage.
4. Le transport d'ingestion est réellement configuré.
5. La date de fraîcheur du catalogue et la date de dernière séance sont valides.
6. L'appelant fournit une politique maxAgeMs explicite ; une donnée périmée ou future est refusée.

L'approbation ne doit jamais être déduite du fait qu'une page ou un CSV est publiquement accessible.

## Limites actuelles

- Aucun téléchargement réseau n'est effectué par ce module.
- Aucun CSV n'est analysé.
- Aucune observation de marché n'est créée ou marquée verified.
- Le fournisseur est qualifié de tiers agrégateur, jamais d'API officielle BRVM.
- Les rendements, cours, coupons et valeurs liquidatives doivent conserver leur source primaire, leur date et leur niveau de vérification.
- Les conditions de réutilisation commerciale restent à examiner avant toute activation commerciale.

## Tests

Exécuter npm test. Les tests couvrent le mode fermé par défaut, l'approbation explicite, les URL trompeuses, la politique de fraîcheur, les dates impossibles et les dates futures.
