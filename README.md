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

## Démarrage local

```bash
npm install
npm run dev
```

Build de production :

```bash
npm run build
```

## État du projet

Le premier écran est un prototype d'interface. Les chiffres de démonstration ne sont **pas** des cours BRVM et ne doivent pas servir à prendre une décision d'investissement. Les connexions aux sources de marché, le moteur de calcul et la validation des données restent à intégrer.

## Stack initiale

- React + TypeScript + Vite
- Déploiement Preview prévu sur Vercel
- Moteur financier déterministe avant toute couche d'explication IA
