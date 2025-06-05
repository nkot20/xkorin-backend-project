# Documentation - Système de Gestion des Jurys

## 📋 Table des Matières

1. [Vue d'Ensemble](#vue-densemble)
2. [Architecture du Système](#architecture-du-système)
3. [Processus d'Ajout d'un Jury](#processus-dajout-dun-jury)
4. [Système d'Email d'Invitation](#système-demail-dinvitation)
5. [Processus de Connexion](#processus-de-connexion)
6. [API Endpoints](#api-endpoints)
7. [Modèles de Données](#modèles-de-données)
8. [Gestion des Erreurs](#gestion-des-erreurs)
9. [Sécurité](#sécurité)
10. [Tests et Exemples](#tests-et-exemples)

---

## 🎯 Vue d'Ensemble

Le système de gestion des jurys permet aux coordinateurs d'institutions d'inviter et de gérer des membres de jury pour l'évaluation des programmes de financement. Le système gère automatiquement :

- **L'ajout de membres de jury** avec validation des rôles multiples
- **La création automatique de comptes utilisateur** pour les nouveaux jurys
- **L'envoi d'emails d'invitation** avec identifiants de connexion
- **La gestion des mots de passe temporaires** et leur activation
- **La validation de l'accès** basée sur les dates du programme

### Rôles Disponibles

- **EVALUATEUR** : Rôle de base attribué à tous les membres (par défaut)
- **PRESIDENT** : Dirige les séances de délibération et coordonne les travaux
- **RAPPORTEUR** : Rédige les rapports d'évaluation et synthétise les discussions

> **Note** : Un membre peut avoir plusieurs rôles simultanément (ex: Président + Rapporteur)

---

## 🏗️ Architecture du Système

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Controller    │    │    Service      │    │   Repository    │
│                 │    │                 │    │                 │
│ - Validation    │ => │ - Logique       │ => │ - Base de       │
│ - Réponses HTTP │    │ - Email         │    │   données       │
│ - Gestion       │    │ - Mot de passe  │    │ - Requêtes      │
│   d'erreurs     │    │ - Tokens        │    │   MongoDB       │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                       │                       │
         └───────────────────────┼───────────────────────┘
                                 │
                    ┌─────────────────┐
                    │  EmailService   │
                    │                 │
                    │ - Templates     │
                    │ - SMTP          │
                    │ - Handlebars    │
                    └─────────────────┘
```

---

## ➕ Processus d'Ajout d'un Jury

### 1. Déclenchement

Le coordinateur d'une institution initie l'ajout d'un membre de jury via l'API :

```http
POST /api/programs/:programId/jury
Content-Type: application/json
Authorization: Bearer <token>

{
  "name": "Jean Dupont",
  "email": "jean.dupont@example.com",
  "phoneNumber": "+33123456789",
  "areaOfExpertise": "Intelligence Artificielle",
  "companyName": "Tech Innovation Corp",
  "roles": ["PRESIDENT", "EVALUATEUR"]
}
```

### 2. Validation des Données

Le système valide automatiquement :

```javascript
// Validation Joi appliquée
const addJuryMemberSchema = Joi.object({
  name: Joi.string().min(2).max(100).required(),
  email: Joi.string().email().required(),
  phoneNumber: Joi.string().allow("", null),
  areaOfExpertise: Joi.string().max(255).allow("", null),
  companyName: Joi.string().max(255).allow("", null),
  roles: Joi.array().items(Joi.string().valid(...Object.values(JuryRoles))),
});
```

### 3. Traitement par le Service

#### A. Vérification de l'utilisateur existant

```javascript
// Recherche d'un utilisateur existant
let user = await UserRepository.getUserByEmail(email);
let isNewUser = false;

if (!user) {
  isNewUser = true;
  // Génération d'un mot de passe temporaire
  const tempPassword = generateTempPassword(); // 8 caractères aléatoires

  // Création du compte utilisateur
  const userData = {
    name,
    email,
    mobile_no: phoneNumber,
    status: "Active",
    role: [4], // Rôle jury
    tempPassword: tempPassword,
    mustChangePassword: true,
  };
  user = await UserRepository.createUser(userData);
}
```

#### B. Validation des doublons

```javascript
// Vérification qu'il n'existe pas déjà un jury pour ce programme
const existingJury = await JuryRepository.findByUserAndProgram(
  user._id,
  programId
);
if (existingJury) {
  throw new JuryAlreadyExistsError();
}
```

#### C. Création du membre de jury

```javascript
// Génération du token d'invitation
const invitationToken = crypto.randomBytes(32).toString("hex");

const juryMemberData = {
  userId: user._id,
  programId,
  roles: validRoles, // Toujours inclut EVALUATEUR
  areaOfExpertise,
  companyName,
  phoneNumber,
  invitationToken,
  invitationSent: true,
  invitationSentAt: new Date(),
  isNewUser,
  tempPassword: isNewUser ? tempPassword : null,
};

const juryMember = await JuryRepository.create(juryMemberData);
```

### 4. Réponse du Système

```json
{
  "success": true,
  "message": "Jury member added successfully",
  "data": {
    "_id": "64f8a9b12c5d4e7f8a9b1234",
    "userId": "64f8a9b12c5d4e7f8a9b5678",
    "programId": "64f8a9b12c5d4e7f8a9b9012",
    "roles": ["PRESIDENT", "EVALUATEUR"],
    "areaOfExpertise": "Intelligence Artificielle",
    "companyName": "Tech Innovation Corp",
    "invitationSent": true,
    "invitationSentAt": "2024-01-15T10:30:00.000Z",
    "isActive": true
  }
}
```

---

## 📧 Système d'Email d'Invitation

### 1. Déclenchement Automatique

Immédiatement après la création du jury, le système envoie automatiquement l'email d'invitation :

```javascript
// Envoi automatique de l'email
await this.sendInvitationEmail(
  juryMember,
  user,
  isNewUser ? tempPassword : null
);
```

### 2. Préparation des Données

```javascript
async sendInvitationEmail(juryMember, user, tempPassword) {
  const program = juryMember.programId;
  const invitationLink = `${process.env.FRONTEND_URL}/jury/invitation/${juryMember.invitationToken}`;

  // Construction de la description des rôles
  const roleDescriptions = [];
  if (roles.includes(JuryRoles.PRESIDENT)) roleDescriptions.push("Président");
  if (roles.includes(JuryRoles.RAPPORTEUR)) roleDescriptions.push("Rapporteur");
  if (roles.includes(JuryRoles.EVALUATEUR)) roleDescriptions.push("Evaluateur");

  const fullRoleDescription = roleDescriptions.join(" et ");

  const emailData = {
    to: user.email,
    subject: `Invitation au Jury - ${program.name}`,
    template: "jury-invitation",
    userName: user.name,
    programName: program.name,
    role: displayRole,
    fullRoleDescription,
    invitationLink,
    companyName: juryMember.companyName || "",
    areaOfExpertise: juryMember.areaOfExpertise || "",
    tempPassword // Inclus seulement pour les nouveaux utilisateurs
  };
}
```

### 3. Template d'Email

Le template `jury-invitation-template.hbs` génère un email professionnel avec :

#### Structure HTML Responsive

```html
<div class="container">
  <!-- Header avec gradient bleu -->
  <div class="header">
    <h1>🎓 Invitation au Jury</h1>
    <p>Programme de Financement</p>
  </div>

  <!-- Contenu principal -->
  <div class="content">
    <div class="greeting">Bonjour <strong>{{userName}}</strong>,</div>

    <!-- Informations du programme -->
    <div class="program-info">
      <h2>{{programName}}</h2>
      <div class="role-badge">{{fullRoleDescription}}</div>
    </div>
  </div>
</div>
```

#### Section Identifiants (Nouveaux Utilisateurs)

```html
{{#if tempPassword}}
<div class="login-info">
  <h3>🔐 Informations de connexion</h3>
  <p>Un compte a été créé pour vous permettre d'accéder à la plateforme :</p>
  <div class="credentials">
    <div class="credential-item">
      <span class="credential-label">Email :</span>
      <span class="credential-value">{{to}}</span>
    </div>
    <div class="credential-item">
      <span class="credential-label">Mot de passe temporaire :</span>
      <span class="credential-value">{{tempPassword}}</span>
    </div>
  </div>
  <div class="login-note">
    <strong>⚠️ Important :</strong> Ce mot de passe est temporaire. Vous devrez
    le modifier lors de votre première connexion.
  </div>
</div>
{{/if}}
```

#### Responsabilités Dynamiques

```html
<div class="responsibilities">
  <h3>Vos responsabilités incluront :</h3>
  <ul class="resp-list">
    <li>Évaluation des dossiers de candidature selon les critères établis</li>
    <li>Participation aux réunions d'évaluation et de délibération</li>
    <li>Respect de la confidentialité des informations</li>
    <li>Contribution à la prise de décision collective</li>
    {{#if (eq role "President")}}
    <li><strong>Direction des séances de délibération</strong></li>
    <li><strong>Coordination des travaux du jury</strong></li>
    {{/if}} {{#if (contains fullRoleDescription "Rapporteur")}}
    <li><strong>Rédaction du rapport d'évaluation</strong></li>
    <li><strong>Synthèse des discussions du jury</strong></li>
    {{/if}}
  </ul>
</div>
```

### 4. Envoi SMTP

```javascript
const mailOptions = {
  from: process.env.MAIL_SOURCE,
  to: data.to,
  subject: data.subject || `Invitation au Jury - ${data.programName}`,
  html: emailContent,
};

return new Promise((resolve, reject) => {
  this.transporter.sendMail(mailOptions, (error, info) => {
    if (error) {
      logger.error("Error while sending jury invitation email:", error);
      reject(error);
    } else {
      logger.info(`Jury invitation email sent to ${data.to}:`, info.response);
      resolve(info);
    }
  });
});
```

---

## 🔐 Processus de Connexion

### 1. Réception de l'Email

Le jury reçoit un email contenant :

- **Lien d'activation** : `https://frontend.com/jury/invitation/abc123...`
- **Identifiants de connexion** (nouveaux utilisateurs) :
  - Email : `jean.dupont@example.com`
  - Mot de passe temporaire : `Xy7kP9mQ`

### 2. Consultation des Détails d'Invitation

Avant d'accepter, le jury peut consulter les détails :

```http
GET /api/jury/invitation/:token
```

**Réponse :**

```json
{
  "success": true,
  "message": "Détails de l'invitation récupérés avec succès",
  "data": {
    "userName": "Jean Dupont",
    "userEmail": "jean.dupont@example.com",
    "programName": "Programme Innovation 2024",
    "roles": ["PRESIDENT", "EVALUATEUR"],
    "companyName": "Tech Innovation Corp",
    "areaOfExpertise": "Intelligence Artificielle",
    "invitationSentAt": "2024-01-15T10:30:00.000Z",
    "isNewUser": true,
    "requiresPasswordSetup": true
  }
}
```

### 3. Acceptation de l'Invitation

#### A. Avec définition de mot de passe (nouveaux utilisateurs)

```http
POST /api/jury/invitation/:token/accept
Content-Type: application/json

{
  "password": "MonNouveauMotDePasse123!",
  "confirmPassword": "MonNouveauMotDePasse123!"
}
```

#### B. Validation côté serveur

```javascript
// Validation des mots de passe
if (password && password !== confirmPassword) {
  return res.status(400).json({
    success: false,
    message: "Les mots de passe ne correspondent pas",
  });
}

if (password && password.length < 8) {
  return res.status(400).json({
    success: false,
    message: "Le mot de passe doit contenir au moins 8 caractères",
  });
}
```

#### C. Mise à jour du compte utilisateur

```javascript
// Si nouvel utilisateur avec mot de passe
if (juryMember.isNewUser && password) {
  const userUpdateData = {
    password: password, // À hasher en production
    mustChangePassword: false,
    isValided: true,
    alreadyLogin: false,
  };

  await UserRepository.updateUser(juryMember.userId._id, userUpdateData);
}

// Marquer l'invitation comme acceptée
const updatedJury = await JuryRepository.acceptInvitation(juryMember._id);
```

### 4. Réponse d'Acceptation

```json
{
  "success": true,
  "message": "Invitation acceptée avec succès",
  "data": {
    "_id": "64f8a9b12c5d4e7f8a9b1234",
    "invitationAccepted": true,
    "invitationAcceptedAt": "2024-01-15T14:45:00.000Z",
    "loginInfo": {
      "email": "jean.dupont@example.com",
      "requiresPasswordChange": false
    }
  }
}
```

### 5. Connexion à la Plateforme

Une fois l'invitation acceptée, le jury peut se connecter avec :

- **Email** : `jean.dupont@example.com`
- **Mot de passe** : Le mot de passe défini lors de l'acceptation

---

## 🔌 API Endpoints

### Gestion des Jurys

| Méthode  | Endpoint                                   | Description                          | Accès              |
| -------- | ------------------------------------------ | ------------------------------------ | ------------------ |
| `POST`   | `/api/programs/:programId/jury`            | Ajouter un membre de jury            | Coordinateur       |
| `GET`    | `/api/programs/:programId/jury`            | Lister tous les jurys d'un programme | Coordinateur       |
| `GET`    | `/api/programs/:programId/jury/active`     | Lister les jurys actifs              | Coordinateur, Jury |
| `GET`    | `/api/programs/:programId/jury/role/:role` | Filtrer par rôle                     | Coordinateur, Jury |
| `PUT`    | `/api/jury/:juryId`                        | Modifier un jury                     | Coordinateur       |
| `DELETE` | `/api/jury/:juryId`                        | Supprimer un jury                    | Coordinateur       |

### Gestion des Invitations

| Méthode | Endpoint                              | Description          | Accès        |
| ------- | ------------------------------------- | -------------------- | ------------ |
| `GET`   | `/api/jury/invitation/:token`         | Détails d'invitation | Public       |
| `POST`  | `/api/jury/invitation/:token/accept`  | Accepter invitation  | Public       |
| `POST`  | `/api/jury/:juryId/resend-invitation` | Renvoyer invitation  | Coordinateur |

### Administration

| Méthode | Endpoint                                        | Description               | Accès        |
| ------- | ----------------------------------------------- | ------------------------- | ------------ |
| `POST`  | `/api/programs/:programId/jury/deactivate`      | Désactiver tous les jurys | Coordinateur |
| `POST`  | `/api/jury/auto-deactivate-expired`             | Désactiver jurys expirés  | Admin        |
| `GET`   | `/api/programs/:programId/jury/access-validity` | Vérifier validité accès   | Coordinateur |

---

## 📊 Modèles de Données

### Modèle Jury

```javascript
const jurySchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "users",
      required: true,
    },
    programId: {
      type: Schema.Types.ObjectId,
      ref: "program",
      required: true,
    },
    roles: [
      {
        type: String,
        enum: ["EVALUATEUR", "PRESIDENT", "RAPPORTEUR"],
        required: true,
      },
    ],
    areaOfExpertise: { type: String, default: "" },
    companyName: { type: String, default: "" },
    phoneNumber: { type: String, default: "" },
    isActive: { type: Boolean, default: true },
    invitationSent: { type: Boolean, default: false },
    invitationAccepted: { type: Boolean, default: false },
    invitationToken: { type: String, unique: true, sparse: true },
    invitationSentAt: { type: Date },
    invitationAcceptedAt: { type: Date },
    isNewUser: {
      type: Boolean,
      default: false,
      comment: "Indicates if a new user account was created",
    },
    tempPassword: {
      type: String,
      default: null,
      comment: "Temporary password for new users",
    },
  },
  {
    timestamps: true,
  }
);
```

### Rôles et Permissions

```javascript
const JuryRoles = {
  EVALUATEUR: "EVALUATEUR", // Rôle de base pour tous
  PRESIDENT: "PRESIDENT", // Dirige les délibérations
  RAPPORTEUR: "RAPPORTEUR", // Rédige les rapports
};

// Méthodes virtuelles
jurySchema.virtual("isPresident").get(function () {
  return this.roles && this.roles.includes(JuryRoles.PRESIDENT);
});

jurySchema.virtual("primaryRole").get(function () {
  if (this.roles && this.roles.includes(JuryRoles.PRESIDENT)) {
    return JuryRoles.PRESIDENT;
  } else if (this.roles && this.roles.includes(JuryRoles.RAPPORTEUR)) {
    return JuryRoles.RAPPORTEUR;
  }
  return JuryRoles.EVALUATEUR;
});
```

---

## ⚠️ Gestion des Erreurs

### Erreurs Métier

```javascript
// Exceptions personnalisées
class JuryAlreadyExistsError extends Error {
  constructor() {
    super("Jury member already exists for this program");
    this.code = "JURY_ALREADY_EXISTS";
    this.statusCode = 409;
  }
}

class JuryInvitationNotFoundError extends Error {
  constructor() {
    super("Invitation not found or expired");
    this.code = "JURY_INVITATION_NOT_FOUND";
    this.statusCode = 404;
  }
}

class JuryInvitationAlreadyAcceptedError extends Error {
  constructor() {
    super("Invitation already accepted");
    this.code = "JURY_INVITATION_ALREADY_ACCEPTED";
    this.statusCode = 409;
  }
}
```

### Codes d'Erreur

| Code                               | Status | Description                          |
| ---------------------------------- | ------ | ------------------------------------ |
| `JURY_ALREADY_EXISTS`              | 409    | Jury déjà existant pour ce programme |
| `JURY_CREATION_FAILED`             | 400    | Échec de création du jury            |
| `JURY_NOT_FOUND`                   | 404    | Jury non trouvé                      |
| `JURY_INVITATION_NOT_FOUND`        | 404    | Invitation non trouvée               |
| `JURY_INVITATION_ALREADY_ACCEPTED` | 409    | Invitation déjà acceptée             |
| `JURY_INVITATION_EXPIRED`          | 410    | Invitation expirée                   |

---

## 🔒 Sécurité

### Génération de Mots de Passe Temporaires

```javascript
const generateTempPassword = () => {
  const chars = "ABCDEFGHJKMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789";
  let password = "";
  for (let i = 0; i < 8; i++) {
    password += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return password;
};
```

### Tokens d'Invitation

```javascript
// Génération de token cryptographiquement sécurisé
const invitationToken = crypto.randomBytes(32).toString("hex");
// Résultat : "a1b2c3d4e5f6...64caractères"
```

### Validation des Accès

```javascript
async isJuryAccessValid(programId) {
  const program = await Program.findById(programId);
  if (!program) return false;

  const now = new Date();

  // Vérification des dates du programme
  if (program.startDate && program.endDate) {
    return now >= program.startDate && now <= program.endDate;
  }

  // Vérification du statut
  return program.status === "Open";
}
```

### Nettoyage Automatique

```javascript
// Désactivation automatique des jurys expirés
async autoDeactivateExpiredJury() {
  const now = new Date();
  const expiredPrograms = await Program.find({
    endDate: { $lt: now },
    status: { $ne: "Closed" }
  });

  for (const program of expiredPrograms) {
    await JuryRepository.deactivateByProgram(program._id);
  }
}
```

---

## 🧪 Tests et Exemples

### Test Complet d'Ajout de Jury

```bash
# 1. Ajouter un jury
curl -X POST http://localhost:3000/api/programs/64f8a9b12c5d4e7f8a9b9012/jury \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "name": "Marie Martin",
    "email": "marie.martin@university.fr",
    "phoneNumber": "+33123456789",
    "areaOfExpertise": "Biotechnologies",
    "companyName": "Université de Paris",
    "roles": ["RAPPORTEUR", "EVALUATEUR"]
  }'

# 2. Vérifier l'email envoyé (logs)
# 3. Consulter les détails d'invitation
curl -X GET http://localhost:3000/api/jury/invitation/a1b2c3d4e5f6...

# 4. Accepter l'invitation avec mot de passe
curl -X POST http://localhost:3000/api/jury/invitation/a1b2c3d4e5f6.../accept \
  -H "Content-Type: application/json" \
  -d '{
    "password": "MonMotDePasse123!",
    "confirmPassword": "MonMotDePasse123!"
  }'
```

### Scénarios de Test

#### Scénario 1 : Nouveau Jury

1. ✅ Ajout d'un jury avec email inexistant
2. ✅ Création automatique du compte utilisateur
3. ✅ Génération du mot de passe temporaire
4. ✅ Envoi de l'email avec identifiants
5. ✅ Acceptation avec définition du nouveau mot de passe

#### Scénario 2 : Jury Existant

1. ✅ Ajout d'un jury avec email existant
2. ✅ Réutilisation du compte utilisateur
3. ✅ Envoi de l'email sans identifiants
4. ✅ Acceptation simple de l'invitation

#### Scénario 3 : Gestion des Erreurs

1. ❌ Tentative d'ajout d'un jury déjà existant
2. ❌ Token d'invitation invalide
3. ❌ Invitation déjà acceptée
4. ❌ Mot de passe trop court

### Variables d'Environnement Requises

```env
# Email Configuration
MAIL_HOST=smtp.example.com
MAIL_PORT=587
MAIL_SOURCE=noreply@votreplateforme.com
MAIL_PASSWORD=votre_mot_de_passe_smtp

# Frontend URL pour les liens d'invitation
FRONTEND_URL=https://votreplateforme.com

# Autres configurations
NODE_ENV=development
```

---

## 📈 Monitoring et Logs

### Logs Importants

```javascript
// Ajout de jury
logger.info(`Jury member added successfully: ${juryMember._id}`);

// Envoi d'email
logger.info(`Invitation email sent to: ${user.email}`);

// Acceptation d'invitation
logger.info(`Jury invitation accepted: ${juryMember._id}`);

// Erreurs
logger.error("Error adding jury member:", error);
```

### Métriques à Surveiller

- Nombre de jurys ajoutés par programme
- Taux d'acceptation des invitations
- Temps moyen entre invitation et acceptation
- Emails en échec de livraison
- Jurys expirés automatiquement désactivés

---

## 🚀 Déploiement

### Prérequis

1. **Base de données MongoDB** avec collections :

   - `users` (utilisateurs)
   - `jury` (membres de jury)
   - `program` (programmes)

2. **Serveur SMTP** configuré pour l'envoi d'emails

3. **Frontend** avec pages pour :
   - Gestion des jurys (coordinateur)
   - Acceptation d'invitation (jury)

### Migration des Données

Si vous avez des jurys existants, exécutez :

```javascript
// Migration pour ajouter les nouveaux champs
db.jury.updateMany(
  { isNewUser: { $exists: false } },
  {
    $set: {
      isNewUser: false,
      tempPassword: null,
    },
  }
);
```

---

## 🔄 Évolutions Futures

### Améliorations Prévues

1. **Notifications Push** pour les invitations
2. **Tableau de bord** pour le suivi des jurys
3. **Rappels automatiques** pour les invitations non acceptées
4. **Évaluation en ligne** directement dans la plateforme
5. **Historique** des évaluations par jury
6. **Système de notation** de performance des jurys

### Optimisations Techniques

1. **Cache Redis** pour les tokens d'invitation
2. **Queue système** pour l'envoi d'emails en masse
3. **API GraphQL** pour des requêtes plus flexibles
4. **Tests automatisés** complets
5. **Documentation OpenAPI** interactive

---

## 📞 Support

Pour toute question ou problème concernant le système de gestion des jurys :

- **Email** : support@votreplateforme.com
- **Documentation API** : `/api/docs`
- **Logs système** : Consultez les logs d'application pour le debugging

---

_Dernière mise à jour : Janvier 2024_
_Version : 1.0.0_
