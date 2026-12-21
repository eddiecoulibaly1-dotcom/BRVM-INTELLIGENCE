# Valorisation du portefeuille de simulation

Le module `getSimulationValuation` calcule la valeur de marché du portefeuille papier uniquement à partir d'observations structurées, marquées `verified` et encore fraîches (24 heures par défaut).

## Règles

- La trésorerie est affichée séparément de la valeur des positions.
- La valeur de marché d'une position est le cours vérifié multiplié par la quantité virtuelle détenue.
- Le gain/perte latent est la valeur de marché moins le coût d'acquisition comptabilisé.
- Une observation absente, non vérifiée, invalide, future ou périmée rend la valorisation agrégée indisponible.
- Les observations en double pour un instrument sont rejetées : aucune sélection arbitraire.
- Les dépassements de l'entier sûr JavaScript sont rejetés, y compris lors de l'addition finale entre trésorerie et valeur de marché.
- Le résultat reste strictement en mode `simulation_only`; aucune transaction réelle n'est effectuée.

## Limites

Ce module ne télécharge pas les bulletins BRVM et ne vérifie pas cryptographiquement une source à lui seul. Le statut `verified` doit être attribué par la chaîne d'ingestion de confiance, après rapprochement documentaire. Les fixtures des tests utilisent `example.org` et ne sont pas des cotations réelles.

Le calcul de valorisation ne constitue ni une recommandation d'achat ni un rendement prévisionnel.
