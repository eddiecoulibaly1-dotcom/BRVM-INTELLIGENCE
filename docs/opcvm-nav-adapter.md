# Registre documentaire des valeurs liquidatives OPCVM

## Source publique

La BRVM publie une page consacrée aux valeurs liquidatives des OPCVM :
https://www.brvm.org/fr/valeurs-liquidatives-des-opcvm-0

Le registre ajouté dans cette tranche accepte uniquement une transcription manuelle documentée. Il ne télécharge pas les bulletins, ne scrape pas la page et ne prétend pas disposer d'une API.

## Données exigées

Chaque observation doit contenir un identifiant et un nom de fonds, une valeur liquidative strictement positive, la devise XOF, la date de VL, la date de publication et une URL HTTPS sur le domaine officiel BRVM.

Les observations acceptées restent en statut `pending_human_verification`. Le connecteur est explicitement `connected: false`. Une date de VL valide n'authentifie pas le document.

## Performance et historique

Le module interdit volontairement le calcul de performance. Une performance exige au minimum deux valeurs liquidatives comparables, leurs dates, l'identité stable du fonds et une politique de traitement des distributions, changements de parts et corrections. Ces éléments ne sont pas encore fournis par un flux authentifié.

Les valeurs des tests sont synthétiques et ne doivent pas être présentées comme des VL réelles.

## Activation ultérieure

Un connecteur automatisé nécessitera une source/API autorisée, une documentation d'accès, des règles de quotas et un processus d'archivage des documents originaux. Aucun secret ni accès n'est supposé dans cette tranche.
