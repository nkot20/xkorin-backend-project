# Système de Gestion de Jury - Documentation Complète

## Vue d'ensemble

Le système de gestion de jury permet aux coordinateurs d'institution d'ajouter, gérer et inviter des membres du jury avec des rôles multiples pour évaluer les candidatures aux programmes de financement.

## Architecture

### Modèle de données (`models/Jury.js`)

Le modèle Jury contient les champs suivants :

- `userId` : Référence vers l'utilisateur (modèle User)
- `programId` : Référence vers le programme
- `roles` : Array des rôles du jury (PRESIDENT, RAPPORTEUR, EVALUATEUR)
- `areaOfExpertise` : Domaine d'expertise du jury
- `companyName` : Nom de l'organisation du jury
- `phoneNumber` : Numéro de téléphone
- `isActive` : Statut actif du jury (actif uniquement pendant la durée du programme)
- `invitationSent` : Boolean indiquant si l'invitation a été envoyée
- `invitationAccepted` : Boolean indiquant si l'invitation a été acceptée
- `invitationToken` : Token unique pour l'invitation
- `invitationSentAt` : Date d'envoi de l'invitation
- `invitationAcceptedAt` : Date d'acceptation de l'invitation

### Système de Rôles

```javascript
const JuryRoles = {
  EVALUATEUR: "EVALUATEUR", // Rôle de base pour tous
  PRESIDENT: "PRESIDENT", // Dirige les délibérations
  RAPPORTEUR: "RAPPORTEUR", // Rédige les rapports
};
```

**Fonctionnalités des rôles :**

- **EVALUATEUR** : Rôle de base attribué automatiquement à tous les membres
- **PRESIDENT** : Peut également être EVALUATEUR et/ou RAPPORTEUR
- **RAPPORTEUR** : Peut également être EVALUATEUR et/ou PRESIDENT
- **Cumul possible** : Un membre peut avoir multiple rôles (ex: PRESIDENT + RAPPORTEUR)

### Repository (`repositories/JuryRepository.js`)

Méthodes disponibles :

- `create(juryData)` : Créer un nouveau membre du jury
- `findById(juryId)` : Trouver un jury par ID
- `findByProgramId(programId)` : Trouver tous les jurys d'un programme
- `findByUserAndProgram(userId, programId)` : Vérifier si un utilisateur est déjà jury
- `update(juryId, updateData)` : Mettre à jour un jury
- `delete(juryId)` : Supprimer un jury
- `findByInvitationToken(token)` : Trouver par token d'invitation
- `acceptInvitation(juryId)` : Accepter une invitation
- `getJuryStats(programId)` : Obtenir les statistiques du jury (avec comptage par rôle)
- `deactivateByProgram(programId)` : Désactiver tous les jurys d'un programme
- `getActiveJuryMembers(programId)` : Obtenir les jurys actifs
- `getJuryMembersByRole(programId, role)` : Obtenir les jurys par rôle spécifique

### Service (`services/JuryService.js`)

Logique métier incluant :

- Validation des rôles multiples
- Création d'utilisateurs automatique si nécessaire
- Génération de tokens d'invitation
- Envoi d'emails d'invitation avec description complète des rôles
- Gestion des exceptions personnalisées

### Contrôleur (`controllers/jury.controller.js`)

Endpoints REST avec gestion d'erreurs complète utilisant les exceptions personnalisées.

### Exceptions personnalisées (`exceptions/jury/`)

- `JuryNotFoundError` : Jury non trouvé
- `JuryCreationFailedError` : Échec de création
- `JuryAlreadyExistsError` : Jury déjà existant
- `JuryInvitationNotFoundError` : Token d'invitation invalide
- `JuryInvitationAlreadyAcceptedError` : Invitation déjà acceptée

## Routes API

### Routes privées (Coordinateur d'institution)

#### POST `/api/jury/programs/:programId/jury`

Ajouter un membre du jury à un programme

**Body :**

```json
{
  "name": "string (requis)",
  "email": "string (requis)",
  "phoneNumber": "string (optionnel)",
  "areaOfExpertise": "string (optionnel)",
  "companyName": "string (optionnel)",
  "roles": ["EVALUATEUR", "PRESIDENT"] // Array optionnel, défaut: ["EVALUATEUR"]
}
```

**Exemples de rôles :**

```json
// Evaluateur simple
{ "roles": ["EVALUATEUR"] }

// President qui est aussi evaluateur
{ "roles": ["PRESIDENT", "EVALUATEUR"] }

// Rapporteur et President
{ "roles": ["RAPPORTEUR", "PRESIDENT", "EVALUATEUR"] }

// Si omis, par défaut : ["EVALUATEUR"]
```

#### GET `/api/jury/programs/:programId/jury`

Récupérer tous les membres du jury d'un programme avec statistiques

**Réponse :**

```json
{
  "success": true,
  "data": {
    "juryMembers": [...],
    "statistics": {
      "totalMembers": 5,
      "presidents": 1,
      "rapporteurs": 2,
      "evaluateurs": 5,
      "activeMembers": 5,
      "invitationsSent": 5,
      "invitationsAccepted": 3
    }
  }
}
```

#### GET `/api/jury/programs/:programId/jury/active`

Récupérer les membres actifs du jury d'un programme

#### GET `/api/jury/programs/:programId/jury/role/:role`

Récupérer les membres du jury par rôle spécifique

- `:role` peut être : `PRESIDENT`, `RAPPORTEUR`, ou `EVALUATEUR`

#### GET `/api/jury/jury/:juryId`

Récupérer un membre du jury par ID

#### PUT `/api/jury/jury/:juryId`

Mettre à jour un membre du jury

**Body :**

```json
{
  "name": "string (optionnel)",
  "email": "string (optionnel)",
  "phoneNumber": "string (optionnel)",
  "areaOfExpertise": "string (optionnel)",
  "companyName": "string (optionnel)",
  "roles": ["PRESIDENT", "RAPPORTEUR", "EVALUATEUR"], // optionnel
  "isActive": "boolean (optionnel)"
}
```

#### DELETE `/api/jury/jury/:juryId`

Supprimer un membre du jury

#### POST `/api/jury/jury/:juryId/resend-invitation`

Renvoyer l'invitation à un membre du jury

#### POST `/api/jury/programs/:programId/jury/deactivate`

Désactiver tous les membres du jury d'un programme

### Route publique

#### POST `/api/jury/jury/invitation/:token/accept`

Accepter une invitation de jury (via le token reçu par email)

## Template d'email amélioré

Le template `templates/jury-invitation-template.hbs` inclut maintenant :

- Affichage de la description complète des rôles (ex: "Président et Rapporteur")
- Responsabilités spécifiques selon les rôles attribués
- Design responsive moderne
- Logique conditionnelle pour afficher les responsabilités appropriées

**Variables disponibles :**

- `{{userName}}` : Nom de l'utilisateur
- `{{programName}}` : Nom du programme
- `{{role}}` : Rôle principal pour affichage
- `{{fullRoleDescription}}` : Description complète des rôles (ex: "Président et Rapporteur et Evaluateur")
- `{{invitationLink}}` : Lien d'acceptation
- `{{companyName}}` : Organisation
- `{{areaOfExpertise}}` : Domaine d'expertise

## Validation

Les routes incluent une validation complète avec express-validator :

- Validation des emails
- Validation des numéros de téléphone
- Validation des ObjectIds MongoDB
- **Validation des rôles** : Vérifie que les rôles sont dans la liste autorisée
- Validation des tokens d'invitation

## Gestion d'erreurs

Toutes les erreurs utilisent le système d'exceptions personnalisées avec :

- Codes d'erreur standardisés dans `utils/errorCatalog.js`
- Messages multilingues (français/anglais)
- Codes de statut HTTP appropriés

## Fonctionnalités principales

### Pour les coordinateurs :

- ✅ Ajouter des membres de jury avec rôles multiples
- ✅ Définir des combinaisons de rôles (Président + Rapporteur, etc.)
- ✅ Voir la liste complète des membres du jury avec leurs rôles
- ✅ Filtrer les jurys par rôle spécifique
- ✅ Statistiques détaillées par rôle
- ✅ Renvoyer des invitations
- ✅ Gérer les statuts des jurys

### Pour les membres de jury :

- ✅ Recevoir un email d'invitation avec description complète des rôles
- ✅ Accepter l'invitation via un lien sécurisé
- ✅ Voir leurs responsabilités selon leurs rôles attribués

### Système automatique :

- ✅ Attribution automatique du rôle EVALUATEUR à tous
- ✅ Validation des combinaisons de rôles
- ✅ Création automatique d'utilisateurs s'ils n'existent pas
- ✅ Génération de tokens d'invitation uniques
- ✅ Envoi automatique d'emails d'invitation personnalisés
- ✅ Désactivation automatique à la fin du programme

## Cas d'usage des rôles

### Scénarios typiques :

1. **Evaluateur simple**

   ```json
   { "roles": ["EVALUATEUR"] }
   ```

   - Évalue les dossiers
   - Participe aux délibérations

2. **Président du jury**

   ```json
   { "roles": ["PRESIDENT", "EVALUATEUR"] }
   ```

   - Dirige les séances
   - Coordonne les travaux
   - Évalue aussi les dossiers

3. **Rapporteur**

   ```json
   { "roles": ["RAPPORTEUR", "EVALUATEUR"] }
   ```

   - Rédige les rapports d'évaluation
   - Synthétise les discussions
   - Évalue les dossiers

4. **Président-Rapporteur** (cumul)
   ```json
   { "roles": ["PRESIDENT", "RAPPORTEUR", "EVALUATEUR"] }
   ```
   - Toutes les responsabilités combinées
   - Cas pour les petits jurys

## Sécurité

- Tokens d'invitation cryptographiquement sécurisés
- Validation unique : un utilisateur ne peut être jury qu'une fois par programme
- Validation stricte des rôles autorisés
- Gestion des expirations d'invitation
- Authentification requise pour toutes les routes administratives

## Migration depuis l'ancien système

L'ancien champ `isPresident` boolean est remplacé par le système de rôles multiples :

- `isPresident: true` → `roles: ["PRESIDENT", "EVALUATEUR"]`
- `isPresident: false` → `roles: ["EVALUATEUR"]`

Les virtuels `isPresident` et `primaryRole` sont maintenus pour la compatibilité.
