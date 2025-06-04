# API de création d'administrateurs (Backoffice)

## Vue d'ensemble

Cette API permet de créer des utilisateurs administrateurs avec le rôle `ADMIN` (valeur 1) pour accéder au backoffice.

## Endpoints

### 1. Créer un administrateur

**POST** `/xkorin/api/v1/back-office/auth/create`

#### Corps de la requête

```json
{
  "username": "admin_user",
  "email": "admin@example.com",
  "password": "MonMotDePasse123"
}
```

#### Validation

- **username** : 3-50 caractères, requis
- **email** : Format email valide, requis
- **password** : Minimum 8 caractères avec au moins une minuscule, une majuscule et un chiffre, requis

#### Réponse de succès (201)

```json
{
  "message": "Administrateur créé avec succès",
  "userId": "64f123456789abcdef012345",
  "keycloakId": "kc-user-id-123",
  "email": "admin@example.com",
  "role": "ADMIN"
}
```

#### Réponses d'erreur

- **400** : Données manquantes ou invalides
- **409** : Un utilisateur avec cet email existe déjà
- **500** : Erreur serveur interne

---

### 2. Lister les administrateurs

**GET** `/xkorin/api/v1/back-office/auth/list`

#### Réponse de succès (200)

```json
{
  "message": "Liste des administrateurs",
  "admins": [
    {
      "id": "64f123456789abcdef012345",
      "name": "admin_user",
      "email": "admin@example.com",
      "status": "Active",
      "isValided": true,
      "createdAt": "2024-01-15T10:30:00.000Z",
      "updatedAt": "2024-01-15T10:30:00.000Z"
    }
  ]
}
```

## Fonctionnalités

### Caractéristiques de l'admin créé

- **Rôle** : `ADMIN` (valeur 1 dans `config/role.js`)
- **Statut** : Actif par défaut
- **Validation** : Validé automatiquement (pas besoin de confirmation email)
- **Intégration Keycloak** : Création automatique dans Keycloak avec assignation du rôle admin

### Sécurité

- Validation des données d'entrée avec Joi
- Vérification de l'existence de l'utilisateur avant création
- Gestion des erreurs avec nettoyage automatique en cas d'échec
- Intégration complète avec Keycloak pour l'authentification

## Utilisation avec curl

### Créer un admin

```bash
curl -X POST http://localhost:3000/xkorin/api/v1/back-office/auth/create \
  -H "Content-Type: application/json" \
  -d '{
    "username": "super_admin",
    "email": "superadmin@company.com",
    "password": "SecurePassword123"
  }'
```

### Lister les admins

```bash
curl -X GET http://localhost:3000/xkorin/api/v1/back-office/auth/list
```

## Architecture

### Controller

- **Fichier** : `controllers/backoffice.controller.js`
- **Méthodes** : `createAdmin()`, `listAdmins()`

### Routes

- **Fichier** : `routes/back-office/Auth/auth.routes.js`
- **Intégration** : Ajouté dans `routes/back-office/index.js` sous `/auth`

### Repository

- **Méthode ajoutée** : `UserRepository.getUsersByRole(role)`

## Notes importantes

1. Les administrateurs créés ont accès complet au backoffice
2. Le système utilise Keycloak pour l'authentification
3. En cas d'erreur pendant la création, un nettoyage automatique est effectué (suppression de Keycloak et MongoDB)
4. Les mots de passe doivent respecter la politique de sécurité définie
