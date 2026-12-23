# Adaptateur de photographie officielle BRVM

## Objet

`normalizeOfficialBrvmSnapshot` normalise une photographie de marché fournie par un appelant. Il ne réalise aucun appel réseau et ne télécharge pas la page BRVM.

## Contrat d'entrée

- `sourceUrl`: URL HTTPS sur `brvm.org` ou `www.brvm.org`.
- `observedAt` et `retrievedAt`: horodatages UTC ISO stricts, avec validation du calendrier réel (pas de dates comme le 30 février ni d'heures hors plage).
- `delayMinutes`: délai d'affichage annoncé, entier positif ou nul.
- `sessionState`: `open` ou `closed`.
- `quotes`: symboles, cours XOF entiers et variations journalières numériques.

Les cours doivent être saisis depuis la page source avec leur horodatage réel. Aucun cours de secours ni interpolation n'est appliqué.

## Limites de confiance

La validation établit uniquement la cohérence structurelle et la correspondance du domaine. Elle ne prouve ni l'intégrité cryptographique du contenu, ni son extraction fidèle, ni un droit de réutilisation commerciale. La propriété `verification` le précise explicitement.

Le connecteur réseau, l'archivage de la réponse brute, le contrôle d'empreinte et le processus de rapprochement avec les bulletins officiels restent à construire. Tant que ces éléments ne sont pas en place, ce module ne doit pas alimenter directement une recommandation d'investissement.

## Source publique consultée pour le développement

Page officielle BRVM : https://www.brvm.org/fr

La page peut afficher des cours différés. L'heure d'observation doit être distincte de l'heure de récupération et du statut de séance.
