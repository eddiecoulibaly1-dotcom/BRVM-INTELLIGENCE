# Correction du registre des revenus

Le registre valide les dates au format ISO strict `YYYY-MM-DD` et vérifie que la date existe réellement dans le calendrier. Les montants XOF acceptent au maximum deux décimales.

Les agrégations sont effectuées en unités mineures entières (centimes) pour éviter les erreurs d'accumulation des nombres flottants JavaScript. Les montants dont la précision dépasse deux décimales ou dont le cumul dépasse la plage entière sûre sont rejetés.

La trésorerie simulée reste créditée uniquement pour les événements à la fois `paid` et `verified`. Une annonce ou une confirmation n'est jamais un encaissement.

Validation CI attendue : `npm ci`, `npm test`, `npm run typecheck`, `npm run build`.
