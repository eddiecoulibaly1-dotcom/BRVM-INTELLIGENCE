# Registre des observations de marché

Le module `src/domain/market-observation-registry.mjs` conserve les observations avec leur provenance. Il ne télécharge pas lui-même les cotations et ne constitue pas un fournisseur de données.

## Contrat d'une observation

Chaque observation doit préciser :

- `instrumentId` et `instrumentType` ;
- `metric` (par exemple un identifiant métier stable tel que `closing_price`) ;
- `value` et `unit` ;
- `observedAt` et `publishedAt`, au format calendrier ISO `YYYY-MM-DD` ;
- `source.name` et une URL HTTPS ;
- `status` : `verified_document` ou `unverified`.

Une observation rejetée est conservée dans le résultat de réconciliation avec ses erreurs de validation. Une observation n'est jamais transformée en donnée de marché authentifiée par le seul fait que son URL est en HTTPS : le statut `verified_document` doit être attribué uniquement après contrôle humain du document source.

## Résolution des divergences

Le regroupement s'effectue par instrument, date d'observation et métrique. Si plusieurs valeurs distinctes sont présentes, toutes les observations restent accessibles et le groupe reçoit `manual_review_required`. Le registre ne choisit ni moyenne, ni dernière valeur, ni valeur supposée officielle.

## Limites actuelles

- Aucun connecteur authentifié de cotations en continu n'est configuré.
- Aucun secret fournisseur n'est requis ou présumé par ce module.
- Les données historiques de bulletins et les valeurs issues d'autres sections d'une page doivent rester des observations distinctes.
- Une URL accessible ne prouve ni l'intégrité du document, ni l'exactitude de l'extraction.

Les montants en FCFA/XOF doivent porter une unité explicite. Les rendements, coupons et prix doivent utiliser des métriques différentes : ils ne sont pas interchangeables.
