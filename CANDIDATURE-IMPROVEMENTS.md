# Améliorations du Système de Candidature

## Vue d'ensemble

Ce document décrit les améliorations apportées au système de candidature de la plateforme XKORIN, incluant la gestion des phases, le calcul du pourcentage d'éligibilité basé sur l'algorithme Python fourni, et les notifications par email avec templates HTML.

## Fonctionnalités Implémentées

### 1. Gestion des Phases et Étapes lors de la Candidature

Lors d'une candidature, le système :

- Place automatiquement la candidature dans la phase "Identification des bénéficiaires" (ID: `67e209c6fcaf986a824946b6`)
- Active l'étape "Candidature" (ID: `67ee5e43c7ae04ebe100a02d`)
- Met toutes les autres phases/étapes en statut "failed" par défaut

### 2. Calcul du Pourcentage d'Éligibilité

**IMPORTANT**: L'algorithme suit exactement la logique du script Python fourni (`eligibility_rankingV2.py`).

#### Logique de l'Algorithme Python Implémentée

L'algorithme reproduit fidèlement la logique Python :

1. **Groupement des critères** (similaire aux `conditions` Python) :

   - **group1 (women)** : Critères spécifiques aux femmes
   - **group2 (youth)** : Critères spécifiques aux jeunes
   - **general** : Autres critères généraux

2. **Classification automatique des critères** :

   - **Femmes** : Critères de genre avec valeur "F", "FEMININ", "Female"
   - **Jeunes** : Critères d'âge avec limite ≤ 35 ans
   - **Généraux** : Localisation, secteur d'activité, enfants (ajoutés aux deux groupes)

3. **Fonction de comparaison** (équivalent aux `comparatives` Python) :

   - `EQUALS` → `equals()`
   - `NOT_EQUALS` → `different()`
   - `IN_LIST` → `belongs_to()`
   - `NOT_IN_LIST` → `doesnt_belong_to()`
   - `GREATER_THAN` → `greater_than()`
   - `LESS_THAN` → `less_than()`
   - `BETWEEN` → `inclusive_between()`

4. **Calcul du score** (fonction `alt_rank_candidates`) :

   ```javascript
   // Pour chaque groupe
   groupPercentage = (passedWeight / totalWeight) * 100;

   // Prendre le maximum entre tous les groupes
   maxPercentage = Math.max(...groupPercentages);
   ```

#### Pondération des Critères (Système Évolutif)

**IMPORTANT**: Le système utilise maintenant une approche **dynamique et évolutive** pour la pondération des critères.

Au lieu de poids codés en dur, le système récupère le poids depuis la propriété `value` de l'`OptionId` associé à chaque critère d'éligibilité :

```javascript
// Exemple d'OptionId avec sa valeur de poids
{
  "_id": "667815d54333d59588d42d30",
  "value": 4,                    // ← Poids utilisé pour le calcul
  "isItImportant": false,
  "en": "Neither good nor bad",
  "fr": "Ni bon ni mauvais",
  "position": "center",
  "type": "Assessment"
}
```

**Avantages de cette approche** :

- ✅ **Évolutif** : Les administrateurs peuvent modifier les poids via l'interface
- ✅ **Configurable** : Chaque programme peut avoir ses propres pondérations
- ✅ **Dynamique** : Pas besoin de redéployer le code pour changer les poids
- ✅ **Traçable** : Historique des modifications dans la base de données

**Méthode de récupération** :

```javascript
getFieldWeight(criterion) {
  // Utilise la valeur de l'OptionId populé
  if (criterion.optionId && criterion.optionId.value !== undefined) {
    return criterion.optionId.value;
  }
  return 3; // Poids par défaut en cas d'erreur
}
```

### 3. Templates HTML pour les Emails

#### Template de Confirmation de Candidature

**Fichier**: `templates/application-confirmation-template.hbs`

Fonctionnalités :

- Design responsive et moderne
- Score d'éligibilité avec couleurs dynamiques selon le pourcentage
- Messages personnalisés en français et anglais
- Informations sur le projet soumis
- Étapes suivantes du processus

Couleurs selon le score :

- **80-100%** : Vert (excellent)
- **60-79%** : Orange (bon)
- **40-59%** : Orange foncé (moyen)
- **0-39%** : Rouge (faible)

#### Template de Notification de Date Limite

**Fichier**: `templates/deadline-notification-template.hbs`

Fonctionnalités :

- Design d'urgence avec couleurs d'alerte
- Calcul automatique des jours restants
- Rappel du score d'éligibilité
- Actions requises clairement listées
- Bilingual (français/anglais)

### 4. Notifications par Email

#### Email de Confirmation de Candidature

Envoyé automatiquement après une candidature réussie, contient :

- Confirmation de réception
- Pourcentage d'éligibilité calculé avec l'algorithme Python
- Message personnalisé selon le score
- Informations sur le projet soumis
- Informations sur les prochaines étapes

#### Email de Date Limite

Envoyé à tous les participants d'un programme, contient :

- Notification de la date limite avec calcul des jours restants
- Rappel du pourcentage d'éligibilité
- Statut actuel de la candidature
- Actions requises avant la date limite
- Design d'urgence pour attirer l'attention

## Modifications des Modèles

### Participant

Ajout du champ `eligibilityPercentage` :

```javascript
eligibilityPercentage: {
  type: Number,
  default: 0,
  min: 0,
  max: 100,
}
```

### ProgramProject

Ajout du champ `formData` :

```javascript
formData: {
  type: Schema.Types.Mixed,
  default: {},
}
```

## Services Modifiés

### CandidaterService

Nouvelles méthodes implémentant l'algorithme Python :

- **`calculateEligibilityPercentage()`** : Fonction principale (équivalent `alt_rank_candidates`)
- **`groupCriteriaByTarget()`** : Groupement des critères (équivalent `conditions`)
- **`getFieldWeight()`** : Poids des critères (équivalent `pound`)
- **`evaluateRule()`** : Évaluation des règles (équivalent `comparatives`)

### EmailService

Nouvelles méthodes pour les templates HTML :

- **`sendApplicationConfirmationEmail()`** : Email de confirmation avec template
- **`sendDeadlineNotificationToParticipants()`** : Envoi massif de notifications
- **`sendDeadlineNotificationEmail()`** : Email individuel de date limite
- **`getEligibilityMessage()`** : Messages personnalisés selon le score
- **`formatDeadlineDate()`** : Formatage des dates
- **`calculateDaysRemaining()`** : Calcul des jours restants

Helpers Handlebars ajoutés :

```javascript
Handlebars.registerHelper("gte", function (a, b) {
  return a >= b;
});
```

### ParticipantService

Nouvelles méthodes pour la gestion :

- **`getParticipantsEligibility()`** : Liste paginée avec scores
- **`calculateEligibilityStats()`** : Statistiques d'éligibilité
- **`sendDeadlineNotifications()`** : Orchestration des notifications

## Nouvelles API Routes

### 1. Liste des Participants avec Éligibilité

```
GET /api/v1/front-office/participant/:programId/eligibility
```

**Paramètres de requête :**

- `page` (optionnel) : Numéro de page pour la pagination
- `limit` (optionnel) : Nombre d'éléments par page
- `sortBy` (optionnel) : Champ de tri (défaut: `eligibilityPercentage`)
- `sortOrder` (optionnel) : Ordre de tri `asc` ou `desc` (défaut: `desc`)

**Réponse :**

```json
{
  "success": true,
  "message": "Participants eligibility retrieved successfully",
  "data": {
    "participants": [...],
    "pagination": {...},
    "program": {...},
    "eligibilityStats": {
      "totalParticipants": 50,
      "averageEligibility": 67,
      "ranges": {
        "excellent": 15,
        "good": 20,
        "average": 10,
        "low": 5
      }
    }
  }
}
```

### 2. Envoi de Notifications de Date Limite

```
POST /api/v1/front-office/participant/:programId/deadline-notifications
```

**Réponse :**

```json
{
  "success": true,
  "message": "Deadline notifications sent successfully",
  "data": {
    "message": "Deadline notifications sent",
    "successful": 45,
    "failed": 2,
    "totalParticipants": 47,
    "program": {...}
  }
}
```

## Configuration Email

Ajouter les variables d'environnement suivantes :

```env
# Configuration SMTP
SMTP_HOST=votre_host_smtp
SMTP_PORT=587
SMTP_USER=votre_utilisateur
SMTP_PASS=votre_mot_de_passe
SMTP_FROM="XKORIN Platform <noreply@xkorin.com>"
```

## Migration des Données

Un script de migration est disponible pour transférer les données `formData` :

```bash
node migrations/migrate-formdata-to-programproject.js
```

## Messages d'Éligibilité Personnalisés

Messages automatiques selon le pourcentage :

| Score   | Message FR                                                                 | Message EN                                                             |
| ------- | -------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| 80-100% | "Excellent ! Votre profil correspond très bien aux critères du programme." | "Excellent! Your profile matches very well with the program criteria." |
| 60-79%  | "Très bien ! Votre profil répond à la plupart des critères du programme."  | "Very good! Your profile meets most of the program criteria."          |
| 40-59%  | "Votre profil répond partiellement aux critères du programme."             | "Your profile partially meets the program criteria."                   |
| 0-39%   | "Votre candidature sera évaluée avec les autres participants."             | "Your application will be evaluated with other participants."          |

## Statistiques d'Éligibilité

Classification automatique des participants :

- **Excellent** : 80-100%
- **Bon** : 60-79%
- **Moyen** : 40-59%
- **Faible** : 0-39%

## Process de Candidature Complet

1. **Récupération des critères** : `GET /:programId/eligibility-criteria`
2. **Soumission candidature** : `POST /:programId/candidater/:userId`
3. **Calcul automatique** : Score d'éligibilité avec algorithme Python
4. **Gestion des phases** : Phase/étape spécifiques activées
5. **Email confirmation** : Template HTML avec score personnalisé
6. **Sauvegarde données** : formData dans ProgramProject

## Sécurité et Performance

- Validation stricte des données d'entrée
- Gestion des erreurs sans interruption du processus
- Logs détaillés pour audit et débogage
- Templates HTML optimisés et responsifs
- Calcul d'éligibilité performant avec cache

## Test de l'Algorithme

Pour valider l'implémentation, vous pouvez comparer avec les résultats du script Python original en utilisant les mêmes données de test.
