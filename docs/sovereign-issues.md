# Référentiel des émissions souveraines — tranche 1

Le module \`src/domain/sovereign-issues.mjs\` valide des caractéristiques d'émissions extraites d'un document primaire. Il ne constitue pas un flux de cotations.

## Source primaire

UMOA-Titres, compte rendu de l'adjudication de l'État de Côte d'Ivoire du 15 décembre 2026 (date de valeur : 16 décembre 2026) :
https://umoatitres.org/wp-content/uploads/2026/10/Compte-Rendu-CI-ES-15.12.2026.pdf

Le document identifie un BAT 364 jours et des OAT 3, 5 et 7 ans, avec ISIN et échéances. Les dates d'adjudication, de valeur et de maturité restent distinctes.

## Règles

- Chaque enregistrement conserve ISIN, émetteur, dates, tenor et lien HTTPS.
- Valeur nominale, coupon et rendement restent null tant qu'ils ne sont pas explicitement relevés et contrôlés dans une source primaire.
- Le rendement à échéance n'est jamais assimilé au coupon facial.
- Le statut \`documented_not_market_quote\` interdit d'afficher ces caractéristiques comme prix, disponibilité à l'achat ou recommandation.
- Aucun calcul de rendement, duration ou prix secondaire n'est activé dans cette tranche.

## État d'intégration

Ce catalogue est un adaptateur de validation pur. Il ne télécharge pas le PDF et ne prétend pas l'avoir extrait automatiquement. Une étape ultérieure devra joindre un extracteur PDF contrôlé, les pages sources et une revue humaine avant publication.
