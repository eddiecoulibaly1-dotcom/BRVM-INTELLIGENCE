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

