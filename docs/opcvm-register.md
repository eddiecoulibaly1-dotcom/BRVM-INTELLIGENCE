# Registre OPCVM
Adaptateur structurel non connecté. Source documentaire : https://www.brvm.org/fr/valeurs-liquidative (consultée le 24 décembre 2026). Le tableau expose nom, type, gestionnaire, dépositaire, pays, allocation et périodicité ; il ne suffit pas à établir une valeur liquidative datée.
L'identité composite nom/gestionnaire/pays est provisoire, pas un identifiant réglementaire. Les variantes contradictoires sont isolées ; les champs facultatifs absents restent nuls. La date de récupération UTC canonique n'est pas une date de valorisation. Aucun accès réseau, rendement, prix ou ordre réel. L'authentification documentaire et l'intégration UI restent à réaliser.
Tests : node --test tests/opcvm-register.test.mjs.
