# Registre des sources de marché BRVM

Dernière vérification documentaire : 18 décembre 2026 (UTC).  
Statut d'intégration : **références publiques identifiées, connecteur applicatif non connecté**.

Ce registre recense les pages officielles consultables pour préparer les adaptateurs. Il ne constitue ni une API contractuelle, ni une autorisation de collecte automatisée. Les pages HTML peuvent évoluer ; toute ingestion doit être validée, horodatée et testée avant d'alimenter les calculs.

## Sources officielles

| Univers | Source publique | Champs visibles / utiles | Limites |
| --- | --- | --- | --- |
| Actions | https://www.brvm.org/fr/cours-actions/0 | Symbole, libellé, volume, cours veille/ouverture/clôture, variation, horodatage de mise à jour | Cours affichés avec différé ; distinguer séance ouverte, données différées et clôture |
| Obligations | https://www.brvm.org/fr/cours-obligations/0 | Code, libellé, dates d'émission/maturité lorsqu'elles sont publiées, valeur, coupon couru, dernier paiement | Certaines dates peuvent être absentes ; ne jamais les déduire |
| OPCVM / valeurs liquidatives | https://www.brvm.org/fr/valeurs-liquidatives-des-opcvm-0 | Valeurs liquidatives publiées et informations de marché associées | La page doit être relue pour identifier la date propre à chaque valeur |
| Bulletins officiels | https://brvm.org/fr/bulletins-officiels-de-la-cote | Bulletins téléchargeables, informations de séance et publications historiques | Préférer le bulletin daté comme pièce d'audit ; conserver le document source et sa date |

## Règles d'ingestion obligatoires

1. Conserver pour chaque observation : identifiant instrument, type, valeur, devise, date/heure d'observation, date/heure de collecte, URL source, titre/document source, statut de vérification et statut de fraîcheur.
2. Ne jamais transformer une valeur absente en zéro, ni compléter une échéance, un coupon ou un rendement par supposition.
3. Ne pas assimiler une page officielle à une API stable. Toute extraction HTML devra être isolée dans un adaptateur versionné et échouer de manière fermée si le schéma change.
4. Une donnée n'entre dans les analyses qu'après validation de provenance, de devise, de cohérence numérique, de date et de contrôle anti-duplication.
5. Les données différées, indicatives, de clôture et les valeurs liquidatives doivent garder des statuts distincts.
6. Les rendements obligataires nécessitent les flux, conventions de calcul, dates de règlement, prix et échéances authentifiés. Un coupon facial seul n'est pas un rendement à échéance.
7. Journaliser les erreurs d'ingestion sans publier de données partielles comme si elles étaient complètes.

## État du connecteur

Aucun endpoint machine-to-machine authentifié, contrat de flux, clé ou autorisation de collecte n'a été confirmé dans ce dépôt. En conséquence, aucun prix ni rendement de ces pages n'est importé automatiquement. L'interface doit continuer à afficher « non disponible / source non connectée » tant qu'un adaptateur fiable n'a pas passé ses tests d'intégration.

## Contrôle manuel effectué le 18 décembre 2026

Les pages officielles Actions, Obligations, OPCVM et Bulletins étaient accessibles lors de la vérification. Les pages de cours affichaient des horodatages intrajournaliers distincts. Ces constats confirment l'existence des points de consultation, pas la disponibilité d'un flux API, la stabilité de leur structure ou le droit de les aspirer.



## Références publiques vérifiées — 18 décembre 2026

Consultation documentaire effectuée le 18/12/2026. Ces références enrichissent le registre de sources ; elles ne constituent pas un connecteur de données temps réel.

| Domaine | Document / page | Date de référence | Usage autorisé dans le MVP |
| --- | --- | --- | --- |
| Actions BRVM | [Bulletin officiel du 17 décembre 2026](https://bfin.brvm.org/boc/BOC_JOUR/BOC_20261217.pdf) | 17/12/2026 | Pièce primaire datée pour construire des cas d'extraction et vérifier les champs de clôture. |
| Marché BRVM | [Page officielle du marché](https://www.brvm.org/fr/marche/bulletin-officiel-de-la-cote) | Séance du 18/12/2026, affichage différé | Consultation ponctuelle uniquement ; conserver le statut différé et l'heure de consultation. |
| Avis BRVM | [Avis et publications](https://www.brvm.org/fr/marche/avis-et-publications/avis) | Page consultée le 18/12/2026 | Détecter les annonces d'admission, première cotation, suspension, radiation et opérations sur titres. |
| BAT/OAT UMOA | [Compte rendu adjudication Côte d'Ivoire du 15/12/2026](https://umoatitres.org/wp-content/uploads/2026/10/Compte-Rendu-CI-ES-15.12.2026.pdf) | Adjudication 15/12/2026 ; valeur 16/12/2026 | Document primaire pour extraction des caractéristiques, ISIN, maturités, montants et résultats ; chaque champ doit être contrôlé dans le PDF. |
| BAT/OAT UMOA | [Fiche émission simultanée Côte d'Ivoire](https://umoatitres.org/emission/emission-simultanee-de-bons-et-dobligations-du-tresor-de-la-cote-divoire-du-15-12-2026/) | Opération 15/12/2026 | Métadonnées de l'émission ; ne pas confondre taux facial des OAT et rendement à échéance. |

### Observations de qualité et limites

- Le bulletin BRVM du 17/12/2026 est une source primaire téléchargeable ; la page du marché du 18/12/2026 affichait des informations différées lors de la consultation. Une capture d'écran ou une valeur extraite de la page ne doit donc pas être étiquetée « clôture officielle » sans vérifier le bulletin correspondant.
- La fiche UMOA-Titres confirme une émission ivoirienne de 100 milliards FCFA mise en adjudication le 15/12/2026, avec un BAT à 12 mois et trois OAT à 36, 60 et 84 mois. Les taux faciaux annoncés pour les OAT sont respectivement 5,20 %, 5,45 % et 5,70 %. Ces taux ne sont pas des rendements garantis pour un achat secondaire.
- Le compte rendu PDF est la pièce à privilégier pour les résultats effectifs d'adjudication. Ne pas compléter les taux de rendement, taux de couverture ou montants retenus à partir de la seule fiche de présentation.
- Aucun de ces liens ne prouve l'existence d'une API ouverte, d'un droit d'aspiration automatisée ou d'une licence de redistribution des données. Les adaptateurs restent en état `not_connected`.

### Prochaine étape d'ingestion sûre

Créer des cas d'évaluation versionnés à partir des PDF officiels avec double vérification des nombres, unités, dates et codes ISIN. Conserver l'URL source, le titre du document, la date de publication, la date d'observation, la page et la méthode d'extraction. Tant que cette validation n'est pas faite, ces références servent à la recherche et à la préparation du corpus, pas à alimenter le portefeuille ou les signaux d'investissement.


## Renforcement du contrôle de confiance — 18 décembre 2026

Le validateur de données impose désormais un format de date strict : date ISO réelle ou horodatage UTC explicite. Les dates calendaires impossibles (par exemple le 30 février) et les horodatages sans fuseau sont rejetés. Les URL de provenance HTTPS contenant des identifiants intégrés sont également refusées.

Ces contrôles vérifient la structure, pas l'authenticité d'une observation. Le statut `verified` doit toujours être attribué par un processus d'ingestion contrôlé ; il ne peut pas être déduit du seul fait qu'une URL officielle existe.

### Publications consultées le 18 décembre 2026

- BRVM, page des bulletins officiels : https://www.brvm.org/fr/bulletins-officiels-de-la-cote
- UMOA-Titres, compte rendu d'adjudication de Côte d'Ivoire du 15 décembre 2026 : https://umoatitres.org/wp-content/uploads/2026/10/Compte-Rendu-CI-ES-15.12.2026.pdf

La séance BRVM du 18 décembre 2026 était fermée lors de la consultation de la page officielle. Les valeurs de l'écran de marché ne sont pas recopiées dans le dépôt par cette tranche : le connecteur de collecte et son contrôle de provenance restent à construire.
