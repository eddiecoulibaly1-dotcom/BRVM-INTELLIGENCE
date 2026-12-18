# BRVM-INTELLIGENCE

Plateforme d’analyse des marchés financiers de la BRVM et de l’UEMOA : actions, obligations, BAT, OAT et OPCVM, détection d’opportunités, simulation de portefeuille et aide à la décision.

## Objectif du MVP

- Analyse des actions cotées à la BRVM.
- Classement des opportunités avec données datées et sourcées.
- Suivi des obligations, BAT, OAT et OPCVM lorsque les informations sont disponibles.
- Radar des rendements avec contrôles anti-anomalies.
- Portefeuille virtuel initial de **500 000 FCFA**, profil **équilibré**.
- Explications et alertes fondées sur des données vérifiables.

## Principes de fiabilité

1. Aucune cotation, performance, distribution ou échéance ne doit être inventée.
2. Chaque donnée de marché doit porter sa source, sa date et son statut de fraîcheur.
3. Les rendements doivent distinguer rendement brut, net estimé, échéance et risque.
4. Une valeur manquante reste « non disponible » ; elle n'est pas remplacée par une estimation présentée comme un fait.
5. Le simulateur est virtuel : aucun ordre réel n'est transmis.
6. Les recommandations sont des aides à l'analyse, pas des garanties de performance.

## Garde-fou sur les données de marché

Le module `src/domain/market-data.mjs` constitue la première frontière de confiance pour les observations de marché. Il vérifie le type d'instrument, une valeur positive, la devise XOF, la date d'observation, une source nommée avec URL HTTPS et l'état de vérification.

Une observation n'est admissible aux calculs que si elle est structurellement valide **et** marquée `verified` par un processus d'ingestion de confiance. La simple présence d'une URL ne prouve pas l'authenticité de la donnée. Le contrôle de fraîcheur exige une durée maximale explicite fournie par l'appelant : aucune durée universelle n'est imposée aux marchés qui peuvent être fermés ou publier à des rythmes différents.

Aucun connecteur de cotations authentifiées n'est encore branché. Le module ne crée aucune cotation et n'alimente pas encore l'écran avec des données de marché réelles.

## Démarrage local

```bash
npm install
npm run dev
```

## Vérifications

```bash
npm test
npm run typecheck
npm run build
```

## État du projet

Le premier écran reste un prototype d'interface. Les chiffres de démonstration ne sont **pas** des cours BRVM et ne doivent pas servir à prendre une décision d'investissement. Les connexions aux sources de marché, le moteur de calcul et les parcours complets restent à intégrer.

## Stack initiale

- React + TypeScript + Vite
- Tests du domaine avec le runner natif Node.js
- Déploiement Preview prévu sur Vercel
- Moteur financier déterministe avant toute couche d'explication IA
