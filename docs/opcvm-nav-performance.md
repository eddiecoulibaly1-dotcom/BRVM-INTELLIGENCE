# Performance des OPCVM à partir des valeurs liquidatives

Le module `src/domain/opcvm-nav-performance.mjs` calcule une variation simple de VL entre la première et la dernière observation d'un fonds.

## Conditions d'admission

Chaque observation doit :
- appartenir au même identifiant de fonds ;
- être exprimée en XOF et présenter une VL strictement positive ;
- avoir une date calendaire ISO valide et unique ;
- porter explicitement `verificationStatus: "verified"` ;
- référencer une source HTTPS sur le domaine officiel `www.brvm.org`.

Les observations produites par l'adaptateur documentaire OPCVM restent `pending_human_verification`. Elles ne peuvent donc pas alimenter ce calcul tant qu'une vérification humaine n'a pas été effectuée et tracée par le processus d'ingestion.

## Interprétation

Le résultat est une variation de valeur liquidative, pas un rendement total. Il exclut les distributions, frais, fiscalité et éventuels mouvements de parts. Il n'est pas annualisé. Aucun résultat n'est calculé à partir d'une seule VL.

Le moteur ne récupère aucune donnée en ligne, n'authentifie pas cryptographiquement un PDF et ne change jamais le statut de vérification. Une preuve URL seule ne suffit pas : la validation documentaire demeure une étape humaine distincte.
