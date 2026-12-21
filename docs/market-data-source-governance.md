# Registre des sources de marché BRVM

Dernière revue documentaire : 2026-12-21.

Ce registre décrit les sources publiques repérées et leur rôle possible. Il ne constitue pas une ingestion de cours. Aucune donnée de cette page ne doit être transformée en cotation sans extraction contrôlée, horodatage, validation et conservation de la preuve source.

## Sources officielles identifiées

| Domaine | Source | Usage envisagé | Limites à respecter |
| --- | --- | --- | --- |
| Actions | [Bulletins officiels de la cote (BRVM)](https://www.brvm.org/fr/bulletins-officiels-de-la-cote) | Historique des séances, cours, volumes et valeurs publiés au bulletin | Un bulletin est daté d'une séance. Ne pas le présenter comme un flux temps réel. Archiver le PDF et la page source. |
| Obligations | [Cours des obligations (BRVM)](https://brvm.org/fr/cours-obligations/0) | Référentiel des lignes obligataires, dates d'émission/maturité, cours et coupon couru lorsque publiés | Contrôler les lignes échues, champs vides, unités et date de dernière mise à jour avant calcul. |
| Publications émetteurs et opérations | [BRVM – site officiel](https://www.brvm.org/fr) | Avis de paiement de coupons, remboursements, premières cotations et opérations sur titres | Un avis n'est pas une cotation. Associer chaque événement à son instrument et à sa date d'effet. |

## Contrat minimal d'une observation

Chaque observation ingérée doit conserver au minimum :
- identifiant stable de l'instrument et type (action, obligation, BAT, OAT, OPCVM) ;
- valeur et unité explicites (FCFA/XOF, pourcentage, nominal, quantité) ;
- date de séance ou date d'observation, distincte de la date de collecte ;
- URL canonique de la source, titre du document et, pour un PDF, empreinte SHA-256 ;
- état de validation (unverified, verified, rejected) et motif de validation ;
- version du parseur et horodatage d'ingestion.

Une URL HTTPS ne suffit pas à établir qu'une valeur est authentique. Seules les observations validées par un processus d'ingestion traçable peuvent alimenter les indicateurs, classements ou recommandations. Les champs absents restent absents ; ne jamais les compléter par supposition.

## Politique de calcul

- Les variations de cours sont calculées uniquement à partir de deux observations vérifiées et comparables.
- Les rendements obligataires doivent distinguer coupon facial, rendement courant et rendement actuariel à l'échéance. Ne pas calculer un rendement actuariel sans prix, flux, calendrier et convention documentés.
- BAT/OAT : distinguer adjudication primaire, cotation secondaire et caractéristiques contractuelles.
- OPCVM : ne publier une valeur liquidative qu'avec sa date, sa société de gestion et une source vérifiable.
- Toute donnée de démonstration doit être marquée visuellement « simulation / démonstration — non cotation ».

## État de connexion au 21 décembre 2026

Les pages ci-dessus sont des références publiques identifiées. **Aucun connecteur de collecte authentifiée n'est déclaré actif par ce registre.** Les pages de marché peuvent évoluer, être mises à jour après la séance ou nécessiter un parcours de téléchargement spécifique. Une intégration de production exige encore :
1. vérifier les modalités d'accès et d'utilisation des données auprès de la BRVM ;
2. construire un adaptateur par source avec archivage des documents bruts ;
3. ajouter des tests de parsing sur des bulletins officiels archivés, incluant les formats de dates et valeurs manquantes ;
4. comparer automatiquement les totaux et échantillons extraits avec le document d'origine ;
5. maintenir une file de revue manuelle pour toute anomalie.

## Références documentaires observées

- Bulletin officiel de la cote du **18 décembre 2026**, publié sur le domaine BRVM : [PDF officiel](https://www.brvm.org/sites/default/files/boc_20261218.pdf).
- La page officielle des obligations indiquait une dernière mise à jour au **18 décembre 2026 à 22:45** lors de la revue du 21 décembre 2026 : [Cours des obligations](https://brvm.org/fr/cours-obligations/0).

Ces références servent à cadrer le futur adaptateur ; elles ne signifient pas que les données ont été importées dans l'application.
