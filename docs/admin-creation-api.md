# Administrator Creation API (Backoffice)

## Overview

This API allows creating, listing, and deleting administrator users with the `ADMIN` role (value 1) to access the backoffice.

## Endpoints

### 1. Create an Administrator

**POST** `/xkorin/api/v1/back-office/auth/create`

#### Request Body

```json
{
  "username": "admin_user",
  "email": "admin@example.com",
  "password": "MyPassword123"
}
```

#### Validation

- **username**: 3-50 characters, required
- **email**: Valid email format, required
- **password**: Minimum 8 characters, required

#### Success Response (201)

```json
{
  "message": "Administrator created successfully",
  "userId": "64f123456789abcdef012345",
  "keycloakId": "kc-user-id-123",
  "email": "admin@example.com",
  "role": "ADMIN"
}
```

#### Error Responses

- **400**: Missing or invalid data
  ```json
  {
    "code": "MISSING_FIELDS",
    "message": "Username, email and password are required"
  }
  ```
- **409**: A user with this email already exists
  ```json
  {
    "code": "USER_ALREADY_EXISTS",
    "message": "A user with this email already exists"
  }
  ```
- **503**: Keycloak Error
  ```json
  {
    "code": "KEYCLOAK_ERROR",
    "message": "Error communicating with authentication service"
  }
  ```

---

### 2. List Administrators

**GET** `/xkorin/api/v1/back-office/auth/list`

#### Success Response (200)

```json
{
  "message": "List of administrators",
  "count": 2,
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

---

### 3. Delete an Administrator

**DELETE** `/xkorin/api/v1/back-office/auth/{adminId}`

#### Parameters

- **adminId**: ID of the administrator to delete (in URL)

#### Success Response (200)

```json
{
  "message": "Administrator deleted successfully",
  "deletedAdmin": {
    "id": "64f123456789abcdef012345",
    "email": "admin@example.com",
    "name": "admin_user"
  }
}
```

#### Error Responses

- **400**: Missing ID or user is not an admin
- **404**: Administrator not found
- **500**: Internal server error

## Features

### Created Admin Characteristics

- **Role**: `ADMIN` (value 1 in `config/role.js`)
- **Status**: Active by default
- **Validation**: Automatically validated (no email confirmation needed)
- **Keycloak Integration**: Automatic creation in Keycloak with admin role assignment

### Error Handling

- **Standardized Error Codes**: Each error has a specific code
- **Automatic Cleanup**: Automatic deletion of partial data in case of failure
- **Detailed Logging**: Complete traceability of operations and errors
- **Server-side Validation**: Validation of emails, passwords, etc.

### Security

- Input data validation with Joi
- User existence verification before creation
- Error handling with automatic cleanup in case of failure
- Complete integration with Keycloak for authentication

## Usage with curl

### Create an Admin

```bash
curl -X POST http://localhost:4005/xkorin/api/v1/back-office/auth/create \
  -H "Content-Type: application/json" \
  -d '{
    "username": "super_admin",
    "email": "superadmin@company.com",
    "password": "SecurePassword123"
  }'
```

### List Admins

```bash
curl -X GET http://localhost:4005/xkorin/api/v1/back-office/auth/list
```

### Delete an Admin

```bash
curl -X DELETE http://localhost:4005/xkorin/api/v1/back-office/auth/64f123456789abcdef012345
```

## Architecture

### Controller

- **File**: `controllers/backoffice.controller.js`
- **Methods**:
  - `createAdmin()`: Admin creation
  - `listAdmins()`: List admins
  - `deleteAdmin()`: Delete admin
  - `handleError()`: Centralized error handling
  - `handleCreateAdminError()`: Cleanup in case of creation error

### Routes

- **File**: `routes/back-office/Auth/auth.routes.js`
- **Integration**: Added in `routes/back-office/index.js` under `/auth`

### Repository

- **Added Method**: `UserRepository.getUsersByRole(role)`

## Important Notes

1. Created administrators have full access to the backoffice
2. The system uses Keycloak for authentication
3. In case of error during creation, automatic cleanup is performed (deletion from Keycloak and MongoDB)
4. Deleting an admin removes them from both MongoDB and Keycloak
5. All error codes are standardized for easy debugging
6. Logs are detailed for traceability
