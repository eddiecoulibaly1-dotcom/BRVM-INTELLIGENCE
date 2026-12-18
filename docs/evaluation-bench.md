# Banc d'évaluation BRVM/UEMOA

## Objectif

Mesurer objectivement la qualité des modèles et des chaînes d'extraction avant leur activation. Le banc ne produit pas de cours, de rendements ou de données de marché. Il compare les sorties à des champs de référence établis à partir de documents dont la provenance est documentée.

## Structure d'un cas

Chaque cas comporte :
- un identifiant stable et un type de document ;
- une provenance (synthetic_fixture, public_document ou licensed_document) ;
- une URL HTTPS pour les documents publics ou sous licence ;
- une date d'observation ;
- une devise et une unité explicites ;
- les champs attendus, avec la valeur null pour une information absente qui doit déclencher l'abstention.

Les fixtures synthétiques doivent porter isSynthetic: true. Elles servent uniquement aux tests logiciels et ne doivent jamais être affichées comme cotations BRVM.

## Mesures de la première version

- **Exactitude champ par champ** : égalité stricte des identifiants, nombres, dates et valeurs attendues.
- **Abstention correcte** : un champ attendu à null doit rester absent, nul ou vide ; une valeur devinée est une erreur.
- **Champs inattendus** : comptabilisés séparément comme signaux potentiels d'hallucination.
- **Validité du cas** : contrôle de la provenance, de la date, de la devise et de l'unité avant tout score.

Les mesures de coût et de latence seront ajoutées au moment où les appels fournisseurs seront explicitement autorisés et configurés côté serveur. Aucun appel payant n'est effectué par ce module.

## Corpus à constituer

Priorité aux familles suivantes :
1. Bulletins de cote actions et obligations.
2. Avis d'admission, coupons, remboursements et opérations sur titres.
3. Résultats d'adjudication BAT/OAT et courbes de taux.
4. Valeurs liquidatives OPCVM.
5. Rapports financiers et communiqués d'émetteurs.

Le corpus réel devra être constitué à partir de documents publics dont l'URL, la date de publication et la date d'observation sont conservées, ou de documents dont la licence d'utilisation a été vérifiée. Ne pas ajouter de données personnelles ou confidentielles sans autorisation.

## Utilisation

Le noyau est une bibliothèque pure, sans réseau ni accès à des fournisseurs :

    import {
      validateBenchmarkCase,
      scoreBenchmarkCase,
      summarizeBenchmarkResults,
    } from "../src/domain/evaluation-bench.mjs";

Exécuter les tests :

    npm test
    npm run typecheck
    npm run build

## Limites connues de cette tranche

Cette version établit le format et les métriques de base. Elle ne contient pas encore de documents BRVM réels ni de vérité terrain validée par deux annotateurs. Elle ne calcule pas encore le coût ou la latence d'un fournisseur. Aucun modèle ne peut être déclaré gagnant sur la seule base des fixtures synthétiques.
