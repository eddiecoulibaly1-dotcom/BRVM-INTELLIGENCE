# Contrat d'importation des bulletins BRVM

Les fonctions de `src/domain/brvm-bulletin-import.mjs` normalisent des lignes **déjà extraites** de bulletins officiels. Elles ne téléchargent ni ne lisent les PDF.

## Actions

Champs requis : date de séance ISO `YYYY-MM-DD`, URL HTTPS sur `www.brvm.org` ou `bfin.brvm.org`, sans identifiants intégrés ni port non standard, symbole, cours de clôture positif, volume entier non négatif et variation journalière.

Les montants suivent la convention française : espaces (y compris insécables) pour les milliers et virgule pour les décimales. Les groupes incomplets et séparateurs ambigus sont rejetés.

## Obligations et bons du Trésor

`normalizeBulletinBondRow` accepte uniquement les types `corporate_bond`, `sovereign_bond`, `government_bond` et `treasury_bill`. Le code instrument et le prix positif sont requis. Le coupon couru est facultatif : s'il est absent, il reste explicitement `null`; s'il est fourni, il doit être numérique et non négatif. Une date d'échéance, lorsqu'elle est fournie, doit être une date ISO réelle.

Le contrat conserve le cours, le coupon couru, l'échéance, la date de séance, l'URL et la page source. Il ne calcule ni rendement actuariel, ni rendement à maturité, ni coupon futur. Ces calculs nécessitent notamment les conventions de flux, calendriers, dates de règlement, prix propre/sale et modalités contractuelles de chaque instrument.

## Exemple documentaire de test — actions

Le bulletin officiel du 18 décembre 2026, page 4, affiche NSBC avec un cours de clôture de 16 200 FCFA, un volume de 380 titres et une variation journalière de -1,22 %.

Source : https://www.brvm.org/sites/default/files/boc_20261218.pdf

## Frontière de confiance

Toutes les lignes normalisées reçoivent `verificationStatus: "unverified"` et `extractionStatus: "normalized-not-reconciled"`. Elles restent exclues des analyses jusqu'au rapprochement indépendant avec le PDF original et à la validation par le processus de confiance.

La normalisation ne prouve pas l'authenticité d'une cotation. Aucune valeur de démonstration ne doit être affichée comme cours réel.

## Limites actuelles

Le contrôle d'autorité URL rejette les identifiants utilisateur/mot de passe et les ports non standards, même sur un nom d'hôte autorisé. Il ne suit pas lui-même les redirections HTTP : le futur client de téléchargement devra revalider chaque destination après redirection et limiter les redirections.

Le téléchargement PDF, l'extraction PDF/OCR, l'archivage immuable, les empreintes documentaires, le rapprochement indépendant et la connexion à un flux BRVM ne sont pas implémentés. Aucun rendement obligataire n'est estimé à partir du seul cours et coupon couru.
