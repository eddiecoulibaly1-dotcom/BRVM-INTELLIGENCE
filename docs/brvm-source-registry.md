# Registre des sources publiques BRVM

Le module `src/domain/brvm-source-registry.mjs` centralise les points d'entrée publics utiles à la collecte documentaire et au marché.

## Sources répertoriées

| Identifiant | Usage | Hôte autorisé | État |
|---|---|---|---|
| `brvm-bulletins` | Index des bulletins officiels | `www.brvm.org` | Non connecté |
| `brvm-equities` | Page publique des actions | `www.brvm.org` | Non connecté |
| `brvm-bonds` | Page publique des obligations | `www.brvm.org` | Non connecté |
| `brvm-bulletin-pdf` | Distribution documentaire PDF | `bfin.brvm.org` | Non connecté |

Les adresses sont des points de découverte et non des API contractuelles. Leur présence dans le registre ne prouve ni disponibilité, ni exhaustivité, ni exactitude d'une observation.

## Limites de sécurité

`validateBrvmSourceUrl` contrôle le protocole HTTPS, l'hôte exact, les identifiants intégrés et le port. Il ne suit aucune redirection et n'effectue aucun téléchargement. Le futur client HTTP devra revalider chaque destination de redirection, limiter la taille et le type MIME, imposer un délai, puis calculer le SHA-256 du fichier effectivement reçu.

Une observation extraite doit rester non vérifiée jusqu'à rapprochement avec le document conservé et validation indépendante. Une source autorisée n'est pas une preuve de cotation.

## Connexion future

Le registre expose volontairement `connected: false` et `ingestionStatus: not_connected`. Il ne contient aucune clé, aucun cours et aucun rendement. La prochaine étape est un client documentaire à redirections contrôlées et stockage des originaux, sans basculer automatiquement les données OCR en statut vérifié.

## Tests

Exécuter `npm test`. Les tests couvrent les sources déclarées, les copies défensives, les hôtes ressemblants, les identifiants, les ports et la séparation entre le site de cotation et l'hôte de distribution PDF.
