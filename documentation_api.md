# Documentation des API pour le Dashboard Xkorin

## Bloc 1: Statistiques des Projets

### Route: GET /api/statistics/user-projects/:usagerId

Récupère le nombre de projets d'un usager et les pourcentages par statut.

**Paramètres d'entrée:**

```json
{
  "usagerId": "60d21b4667d0d8992e610c85"
}
```

**Données de sortie:**

```json
{
  "totalProjects": 3,
  "statusDistribution": [
    {
      "status": "completed",
      "count": 2,
      "percentage": 67
    },
    {
      "status": "in_progress",
      "count": 1,
      "percentage": 33
    },
    {
      "status": "todo",
      "count": 0,
      "percentage": 0
    }
  ]
}
```

### Route: GET /api/statistics/global-projects

Récupère les statistiques globales pour tous les projets Xkorin.

**Paramètres d'entrée:** Aucun

**Données de sortie:**

```json
{
  "totalProjects": 6,
  "statusDistribution": [
    {
      "status": "completed",
      "count": 3,
      "percentage": 50
    },
    {
      "status": "in_progress",
      "count": 2,
      "percentage": 33
    },
    {
      "status": "todo",
      "count": 1,
      "percentage": 17
    }
  ]
}
```

## Bloc 2: Indices de Confiance

### Route: GET /api/indices/user/:usagerId/program/:programId

Récupère les indices de confiance d'un usager pour un programme spécifique.

**Paramètres d'entrée:**

```json
{
  "usagerId": "60d21b4667d0d8992e610c85",
  "programId": "61a23c4d67d0d8992e610c86"
}
```

**Données de sortie:**

```json
{
  "initialIndex": {
    "examId": "62c34d5667d0d8992e610c87",
    "score": 3567
  },
  "auditedIndex": {
    "examId": "62c34d7867d0d8992e610c88",
    "score": 3843
  },
  "lastIndex": {
    "examId": "62c34d9a67d0d8992e610c89",
    "score": 3900
  },
  "growthRate": {
    "fromInitial": 7.7,
    "fromLastToAudited": 2.5
  }
}
```

### Route: GET /api/indices/community/program/:programId

Récupère les indices de confiance communautaires pour un programme spécifique.

**Paramètres d'entrée:**

```json
{
  "programId": "61a23c4d67d0d8992e610c86"
}
```

**Données de sortie:**

```json
{
  "initialIndex": {
    "average": 2560,
    "count": 45
  },
  "auditedIndex": {
    "average": 2500,
    "count": 42
  },
  "growthRate": {
    "percentage": -2.3
  }
}
```

## Bloc 3: Applications aux Programmes

### Route: GET /api/applications/:usagerId

Récupère la liste des programmes auxquels l'usager a candidaté.

**Paramètres d'entrée:**

```json
{
  "usagerId": "60d21b4667d0d8992e610c85"
}
```

**Données de sortie:**

```json
{
  "total": 7,
  "applications": [
    {
      "programId": "61a23c4d67d0d8992e610c86",
      "programName": "Programs of Diaspora Kitchen (PDK)",
      "status": "in_progress",
      "step": "Selection",
      "applicationDate": "2023-04-15T10:30:00Z"
    },
    {
      "programId": "61a23c4d67d0d8992e610c87",
      "programName": "Programs of Diaspora Kitchen (PDK)",
      "status": "rejected",
      "step": "Candidacy",
      "applicationDate": "2023-03-10T14:20:00Z"
    },
    {
      "programId": "61a23c4d67d0d8992e610c88",
      "programName": "Programs of Diaspora Kitchen (PDK)",
      "status": "eligible",
      "step": "Candidacy",
      "applicationDate": "2023-05-22T09:15:00Z"
    }
  ]
}
```

## Bloc 4: Évolution des Indices

### Route: GET /api/indices/evolution/project/:projectId/program/:programId

Récupère l'évolution des indices de confiance pour un projet et un programme spécifiques.

**Paramètres d'entrée:**

```json
{
  "projectId": "60e34c5667d0d8992e610c90",
  "programId": "61a23c4d67d0d8992e610c86"
}
```

**Données de sortie:**

```json
{
  "monthly": [
    {
      "month": "JAN",
      "min": 2100,
      "max": 4200,
      "avg": 3150,
      "user": 3400
    },
    {
      "month": "FEB",
      "min": 2250,
      "max": 4300,
      "avg": 3200,
      "user": 3450
    },
    {
      "month": "MAR",
      "min": 2300,
      "max": 4350,
      "avg": 3250,
      "user": 3300
    },
    {
      "month": "APR",
      "min": 2350,
      "max": 4380,
      "avg": 3300,
      "user": 3350
    },
    {
      "month": "MAY",
      "min": 2400,
      "max": 4400,
      "avg": 3400,
      "user": 3500
    },
    {
      "month": "JUN",
      "min": 2450,
      "max": 4450,
      "avg": 3450,
      "user": 3600
    },
    {
      "month": "JUL",
      "min": 2500,
      "max": 4500,
      "avg": 3600,
      "user": 3550
    },
    {
      "month": "AUG",
      "min": 2550,
      "max": 4600,
      "avg": 3650,
      "user": 3700
    },
    {
      "month": "SEP",
      "min": 2600,
      "max": 4650,
      "avg": 3500,
      "user": 3750
    },
    {
      "month": "OCT",
      "min": 2650,
      "max": 4700,
      "avg": 3450,
      "user": 3900
    },
    {
      "month": "NOV",
      "min": 2700,
      "max": 4800,
      "avg": 3400,
      "user": 4000
    },
    {
      "month": "DEC",
      "min": 2750,
      "max": 4850,
      "avg": 3400,
      "user": 4100
    }
  ]
}
```
