# Registre des sources de marché

## État des connecteurs

Les sources ci-dessous sont des points d'entrée documentaires officiels. Elles ne constituent pas des API et aucun connecteur automatisé ou authentifié n'est déclaré actif.

| Source | Périmètre | Mode actuel |
|---|---|---|
| BRVM — bulletins officiels | Actions et obligations cotées | Import documentaire manuel |
| BRVM — obligations d'État | Cours, coupon couru, paiements publiés | Import documentaire manuel |
| UMOA-Titres — émissions | BAT et OAT, calendrier et adjudications | Import documentaire manuel |

## Règles d'admission

Une observation doit comporter un identifiant d'instrument, une métrique, une valeur numérique finie, une unité, une date d'observation, une date de publication et un lien HTTPS appartenant au domaine officiel enregistré.

L'adaptateur ne transforme jamais une observation en donnée vérifiée automatiquement. Les observations admissibles reçoivent le statut `pending_human_verification`. Une validation humaine et un contrôle du document source restent nécessaires avant publication dans une vue de marché.

Les données d'exemple des tests sont synthétiques et ne doivent jamais alimenter le tableau de bord comme cotations.

## Sources publiques

- BRVM : https://www.brvm.org/fr/bulletins-officiels-de-la-cote
- BRVM obligations d'État : https://www.brvm.org/fr/cours-obligations/20
- UMOA-Titres : https://umoatitres.org/emissions/

## Limites et prochaine intégration

Il manque un flux fournisseur/API autorisé, une méthode d'authentification documentée et des conditions d'utilisation permettant l'ingestion périodique. Aucun secret n'est requis pour le mode manuel et aucun identifiant d'accès n'est simulé. L'activation d'un connecteur devra inclure la gestion des quotas, la traçabilité des téléchargements, les dates de publication/observation et la détection des corrections de bulletins.
