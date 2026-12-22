# Téléchargeur HTTP borné des bulletins BRVM

`downloadBrvmBulletin` relie le client HTTP à la garde PDF existante sans activer les redirections automatiques.

## Garanties

- URL initiale et chaque destination de redirection contrôlées par la liste blanche BRVM HTTPS.
- Redirections manuelles limitées à trois (configurable, maximum absolu trois).
- Timeout par requête (15 secondes par défaut, maximum configurable 60 secondes).
- HTTP 200 obligatoire pour le document final.
- Contrôle anticipé de `Content-Length` et contrôle réel du flux en lecture, avec plafond de 20 Mio par défaut.
- MIME, signature PDF et SHA-256 contrôlés par `archiveBrvmBulletinBytes`.
- Comparaison entre la taille annoncée et le nombre d'octets effectivement reçus.

## Limites

Le module ne stocke pas durablement les octets et n'extrait pas le texte du PDF. Il renvoie les octets et un manifeste au statut `downloaded-unreviewed`. Une archive persistante, une extraction PDF et une revue documentaire restent nécessaires avant de qualifier une observation de cotation vérifiée.

Le paramètre `fetchImpl` est injectable pour les tests ; en production, l'appelant doit conserver une politique réseau et une liste d'hôtes strictes.
