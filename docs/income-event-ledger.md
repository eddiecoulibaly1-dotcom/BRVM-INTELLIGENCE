# Registre des revenus financiers documentés

Le module `src/domain/income-event-ledger.mjs` contrôle les événements de dividende, coupon, remboursement et distribution OPCVM.

## Admission et trésorerie

Chaque événement doit avoir un identifiant unique, un instrument, un type, un montant strictement positif en XOF, une date valide et une URL HTTPS sur un domaine officiel BRVM ou UMOA-Titres.

Un événement annoncé ou confirmé ne crédite jamais la trésorerie simulée. Le crédit est autorisé uniquement si le statut est explicitement `paid`, si une date de paiement est fournie et si `verificationStatus` vaut `verified`. La vérification humaine et documentaire reste externe au module : une URL ne prouve pas à elle seule le paiement.

Les identifiants d'événements dupliqués font échouer l'agrégation afin d'éviter un double comptage. Les montants ne sont jamais estimés à partir d'un coupon annoncé ou d'une position théorique.

## Limites

Ce registre est un moteur de validation local, sans connexion automatique aux dépositaires, sociétés de gestion, BRVM ou UMOA-Titres. Il ne déclenche aucun paiement et ne constitue pas un relevé de compte réel.
