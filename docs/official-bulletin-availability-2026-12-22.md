# Disponibilité documentaire des bulletins BRVM — 22 décembre 2026

## Constat vérifié

Deux pages officielles de distribution ne présentent pas exactement le même état :

- Le répertoire de distribution BFIN liste le bulletin du **21 décembre 2026** en première position : https://bfin.brvm.org/boc/boc_jour.aspx
- La page publique BRVM consultée le **22 décembre 2026** affiche encore le bulletin du **18 décembre 2026** dans sa liste de téléchargements : https://www.brvm.org/fr/bulletins-officiels-de-la-cote

Le PDF du bulletin du 21 décembre est directement accessible sur le domaine officiel BFIN :

https://bfin.brvm.org/boc/BOC_JOUR/BOC_20261221.pdf

## Règle de traitement retenue

1. Conserver l'URL exacte et la date documentaire déclarée dans chaque manifeste.
2. Ne pas déduire l'absence d'un bulletin à partir d'une seule page d'index lorsque le répertoire officiel BFIN expose le document.
3. Ne pas considérer la disponibilité HTTP ou l'indexation d'un PDF comme une preuve suffisante de son intégrité ou de l'exactitude de son extraction.
4. Avant ingestion, télécharger les octets avec le client borné, vérifier le type et la signature PDF, puis calculer le SHA-256.
5. Garder les observations extraites au statut non vérifié jusqu'au rapprochement avec les tableaux et pages du bulletin.
6. Enregistrer séparément la date de séance, la date de collecte et l'URL source.

## Sources secondaires et fraîcheur

La page brvmdata consultée le 22 décembre à 07:31 UTC indiquait que sa copie de la table des bulletins officiels s'arrêtait au 18 décembre, tandis que sa base de séances BFIN avait été récupérée le 21 décembre à 22:09 UTC. Cette source est utile pour le diagnostic de fraîcheur, mais ne remplace pas le document officiel :

https://brvmdata.com/donnees/

La page de séances brvmdata indiquait également le 18 décembre comme dernière séance publiée dans sa propre vue, ce qui confirme qu'il faut distinguer fraîcheur d'un agrégateur et disponibilité directe du document officiel :

https://brvmdata.com/seances/

## Limite actuelle du produit

Cette note documente la découverte et la règle de priorité des sources. Elle ne signifie pas que le PDF du 21 décembre a déjà été téléchargé par BRVM INTELLIGENCE, haché, archivé ou extrait. Aucun cours ni rendement n'est ajouté au jeu de données applicatif.
