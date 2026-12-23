# Validation du plan d'allocation virtuel

`validateVirtualAllocationPlan` contrôle un plan saisi par l'utilisateur. Il ne calcule et ne recommande aucune pondération cible.

## Contrat

- Capital initial par défaut : 500 000 XOF (FCFA).
- Profil accepté : `balanced`, comme étiquette de simulation uniquement.
- Classes autorisées : liquidités, actions, obligations, BAT, OAT et OPCVM.
- Pondérations en points de base (BPS), total strictement égal à 10 000.
- Capital et montants en FCFA entiers et sûrs.
- Répartition des unités résiduelles par méthode du plus grand reste, avec ordre d'entrée comme départage déterministe.

## Garde-fous

Le résultat porte `source: user_defined_simulation` et `recommendation: false`. Les pondérations sont des entrées utilisateur de simulation, jamais des allocations de marché conseillées. Aucune donnée de cours, de rendement ou de risque n'est requise ni produite.

## Tests

Les tests couvrent le capital initial, l'arrondi exact, la somme des pondérations, les classes dupliquées ou inconnues et les paramètres invalides.
