# API de Soumission de Ressources

## Structure des données

### 1. Ressources Matérielles

```json
{
  "programProjectId": "60d5ecb54c5d1c001f5e4b1a",
  "variableId": "60d5ecb54c5d1c001f5e4b1b",
  "imprintId": "60d5ecb54c5d1c001f5e4b1c",
  "description": "Besoins en équipement informatique pour le projet",
  "resourceType": "material",
  "materialItems": [
    {
      "name": "Laptop",
      "quantity": 10,
      "priceRangeId": "60d5ecb54c5d1c001f5e4b1d"
    },
    {
      "name": "Imprimante",
      "quantity": 2,
      "priceRangeId": "60d5ecb54c5d1c001f5e4b1e"
    }
  ]
}
```

### 2. Ressources Financières

```json
{
  "programProjectId": "60d5ecb54c5d1c001f5e4b1a",
  "variableId": "60d5ecb54c5d1c001f5e4b1b",
  "imprintId": "60d5ecb54c5d1c001f5e4b1c",
  "description": "Besoins financiers pour le développement",
  "resourceType": "financial",
  "financialItems": [
    {
      "description": "Salaire développeur",
      "price": 2000
    },
    {
      "description": "Frais de formation",
      "price": 500
    }
  ]
}
```

### 3. Ressources Mixtes (Matériel + Financier)

```json
{
  "programProjectId": "60d5ecb54c5d1c001f5e4b1a",
  "variableId": "60d5ecb54c5d1c001f5e4b1b",
  "imprintId": "60d5ecb54c5d1c001f5e4b1c",
  "description": "Besoins complets pour le projet",
  "resourceType": "both",
  "materialItems": [
    {
      "name": "Laptop",
      "quantity": 5,
      "priceRangeId": "60d5ecb54c5d1c001f5e4b1d"
    }
  ],
  "financialItems": [
    {
      "description": "Consultance externe",
      "price": 3000
    }
  ]
}
```

## Routes disponibles

1. **POST** `/xkorin/api/v1/front-office/resources` - Soumettre des besoins en ressources
2. **GET** `/xkorin/api/v1/front-office/resources/program-project/:programProjectId` - Récupérer tous les besoins d'un programme-projet
3. **GET** `/xkorin/api/v1/front-office/resources/program-project/:programProjectId/variable/:variableId` - Récupérer les besoins d'une variable spécifique
4. **PUT** `/xkorin/api/v1/front-office/resources/program-project/:programProjectId/variable/:variableId` - Mettre à jour les besoins d'une variable
5. **DELETE** `/xkorin/api/v1/front-office/resources/program-project/:programProjectId/variable/:variableId` - Supprimer les besoins d'une variable

> **Note**: Pour récupérer les fourchettes de prix, utilisez: `/xkorin/api/v1/front-office/need-range`

## Utilisation

### Soumission de ressources matérielles

Correspondant à l'interface utilisateur où l'utilisateur sélectionne "Material only", renseigne le nom du matériel, la quantité et sélectionne une fourchette de prix.

### Soumission de ressources financières

Correspondant à l'interface utilisateur où l'utilisateur sélectionne "Financial only", renseigne la description et le prix.

### Validation des données

- `programProjectId`, `variableId` et `resourceType` sont requis
- Pour `resourceType: "material"`, au moins un élément dans `materialItems` est requis
- Pour `resourceType: "financial"`, au moins un élément dans `financialItems` est requis
- Pour `resourceType: "both"`, les deux types d'éléments sont requis
