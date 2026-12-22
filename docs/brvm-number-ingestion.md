# Parsing strict des nombres BRVM

Le parseur accepte les cellules numériques avec espaces de groupement (y compris NBSP et espace fine insécable), virgule décimale française et signe moins Unicode. Les pourcentages ne sont convertis en ratio que si l'appelant passe explicitement `allowPercent: true`.

Les tirets de données manquantes, chaînes non numériques, formats ambigus et valeurs non finies renvoient `null`. Le parseur ne remplace jamais une donnée manquante par zéro.

Exemples de formats pris en charge : `28 150`, `5 225 401 958`, `−0,07 %`.

Ce module ne télécharge aucun bulletin et ne constitue pas une preuve de provenance. Son résultat doit être rattaché à un document archivé, une page/table, une date de séance et un processus de validation avant d'être présenté comme une cotation vérifiée.
