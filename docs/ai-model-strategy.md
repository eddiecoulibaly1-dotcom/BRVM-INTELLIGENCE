# Stratégie IA multi-modèles — BRVM INTELLIGENCE

Évaluation documentaire : 18 décembre 2026. Les prix sont les tarifs publics observés à cette date, en USD par million de tokens sauf indication contraire. Ils doivent être revalidés avant toute mise en production.

## Décision d'architecture

Ne pas choisir un modèle unique pour toutes les tâches. Construire une couche d'orchestration indépendante des fournisseurs, avec quatre parcours spécialisés et des contrôles déterministes entre chaque étape.

| Besoin | Modèle de référence | Modèle de secours | Usage |
|---|---|---|---|
| Triage et classification | Mistral 5 Nano | OpenAI GPT-6 Luna | Classer les documents, détecter le type d'instrument, extraire les métadonnées non sensibles |
| Explication financière complexe | OpenAI GPT-6.3 Astra | Anthropic Claude Fable 5.2 | Expliquer une analyse calculée par le moteur déterministe |
| Relecture contradictoire | Anthropic Claude Sonnet 5.5 | OpenAI GPT-6.3 Astra | Chercher les contre-arguments, risques omis et hypothèses fragiles |
| OCR de bulletins et tableaux | Mistral OCR 4.1 | Pas de repli automatique | Extraction de documents ; les chiffres extraits doivent ensuite être validés par code |

## Comparaison du marché

### OpenAI

- GPT-6.3 Astra : modèle de raisonnement de pointe pour les tâches complexes, la recherche et la synthèse structurée. Tarif standard publié : 8 USD en entrée et 40 USD en sortie par million de tokens.
- GPT-6.1 Terra : compromis de raisonnement et de coût ; 1 USD en entrée et 5 USD en sortie.
- GPT-6 Luna : modèle de secours pour le triage ; 0,10 USD en entrée et 0,50 USD en sortie.
- Structured Outputs et appels d'outils permettent de contraindre les réponses à un schéma vérifiable.

### Anthropic

- Claude Sonnet 5.5 : compromis rapidité/intelligence adapté à la relecture indépendante et multilingue ; 2 USD en entrée et 10 USD en sortie.
- Claude Fable 5.2 : raisonnement exigeant et tâches agentiques longues ; 8 USD en entrée et 40 USD en sortie.
- L'intérêt principal pour BRVM INTELLIGENCE est la diversité de fournisseur pour challenger les analyses, pas la multiplication des appels systématiques.

### Google

- Gemini 3.8 Flash est un candidat économique pour les traitements volumineux et multimodaux.
- Tarif affiché au 18 décembre 2026 : 1,35 USD en entrée et 6,75 USD en sortie jusqu'au 31 décembre 2026 ; le tarif annoncé passe à 2,70 USD et 13,50 USD à partir du 1er janvier 2027.
- Ce changement imminent justifie de ne pas le figer comme fournisseur principal avant une mesure de coût et de qualité sur notre corpus.

### Mistral

- Mistral 5 Nano est retenu pour le triage à volume élevé : 0,105 USD en entrée et 0,30 USD en sortie, avec prise en charge de l’appel d’outils et des sorties structurées. Il est actuellement en Public Preview ; son statut devra être revérifié avant activation.
- Mistral 5 Flash est un autre candidat à évaluer pour les tâches nécessitant davantage de capacité.
- Mistral OCR 4.1 est adapté à l'extraction de tableaux et documents ; tarif publié : 4 USD pour 1 000 pages.
- Le code conserve un profil OCR spécialisé. Il ne transforme jamais une extraction OCR en donnée financière vérifiée sans contrôles complémentaires.

## Règles d'orchestration retenues

1. Le moteur déterministe reste la seule autorité pour les prix, variations, rendements, intérêts, coupons courus, YTM, duration, allocations et performances.
2. L'IA explique les résultats ; elle ne calcule pas les chiffres financiers de référence.
3. Toute analyse de marché doit citer un identifiant d'analyse et des preuves avec URL HTTPS, date d'observation et affirmation supportée.
4. Les analyses complexes peuvent recevoir une relecture contradictoire par un fournisseur différent. Si le fournisseur secondaire n'est pas configuré, l'état doit rester explicite ; ne pas prétendre à une double validation.
5. Aucun fournisseur non configuré ne doit être appelé. Aucun secret n'est stocké dans le navigateur ou dans le dépôt.
6. En l'absence de données ou de preuve, le système répond « données insuffisantes » et n'invente ni cours, ni rendement, ni citation.
7. L'IA ne transmet jamais d'ordre, ne modifie pas le portefeuille et ne déclenche aucune transaction.
8. Les appels coûteux sont réservés aux analyses complexes ; le triage et les extractions sont routés vers les modèles spécialisés moins coûteux.
9. Chaque modèle doit être évalué sur un jeu de cas BRVM/UEMOA versionné avant activation : exactitude des nombres, citations, fraîcheur, français, gestion des absences, coût, latence et taux d'hallucination.
10. Les prix et identifiants de modèles sont des paramètres opérationnels à réviser régulièrement ; ils ne doivent pas être des hypothèses financières codées dans le moteur métier.

## Évaluation BRVM spécifique à produire avant lancement

Créer un jeu d'évaluation anonymisé couvrant :
- Bulletins de cote actions et obligations.
- Avis d'admission, remboursements, coupons et opérations sur titres.
- Résultats d'adjudications BAT/OAT et courbes de taux.
- Valeurs liquidatives OPCVM.
- Rapports financiers et communiqués d'émetteurs.

Mesures obligatoires :
- exactitude d'extraction champ par champ ;
- précision des dates et unités FCFA/XOF ;
- exactitude des citations et rattachement de chaque affirmation à une source ;
- abstention correcte lorsque les données manquent ;
- stabilité sur les mises à jour de format ;
- coût moyen par document et par analyse ;
- latence médiane et au 95e percentile.

Aucun modèle ne sera déclaré « meilleur » sans résultats mesurés sur ce jeu d'évaluation.

## Sources officielles consultées

- OpenAI modèles : https://developers.openai.com/api/docs/models/gpt-6.3-astra
- OpenAI tarification : https://developers.openai.com/api/docs/pricing
- OpenAI Structured Outputs : https://developers.openai.com/api/docs/guides/structured-outputs
- Anthropic modèles : https://platform.claude.com/docs/en/models/overview
- Google tarification : https://cloud.google.com/model-garden/pricing
- Mistral modèles : https://docs.mistral.ai/inference
- Mistral tarification : https://docs.mistral.ai/fr/inference/pricing

## État d'intégration

Le routeur de politique et ses tests sont ajoutés au dépôt. Aucun fournisseur IA n'est encore connecté, aucune clé n'a été créée ou supposée. La connexion réelle nécessite des identifiants fournis dans les secrets serveur Vercel et un contrôle des coûts. La clé ne doit jamais être exposée au navigateur.
