# Documentation du Projet XKORIN

## Architecture Globale

XKORIN est une application backend Node.js utilisant Express et MongoDB. L'architecture suit un modèle en couches avec une séparation claire des responsabilités :

```
xkorin-backend/
├── models/             # Schémas et modèles Mongoose
├── controllers/        # Contrôleurs pour gérer les requêtes HTTP
├── services/           # Logique métier
├── repositories/       # Accès aux données
├── routes/             # Définition des routes API
├── exceptions/         # Classes d'erreurs personnalisées
├── middlewares/        # Middlewares Express
├── utils/              # Utilitaires et fonctions communes
├── common/             # Fonctionnalités partagées
├── config/             # Configurations
├── tests/              # Tests unitaires et d'intégration
└── app.js              # Point d'entrée de l'application
```

## Conventions de Code

### Modèles (Models)

Les modèles définissent la structure des données dans MongoDB en utilisant Mongoose. Chaque modèle est défini dans un fichier séparé dans le répertoire `models/`.

**Exemple de modèle :**

```javascript
const mongoose = require("mongoose");
const { Schema } = mongoose;
const { EnumType } = require("../utils/enum");

const exampleSchema = Schema({
  field1: { type: String, required: true },
  field2: { type: Number },
  enumField: {
    type: String,
    enum: Object.values(EnumType),
  },
  refField: { type: Schema.Types.ObjectId, ref: "otherModel" },
  createdAt: { type: Date, default: Date.now },
});

// Plugins
exampleSchema.plugin(aggregatePaginate);

// Méthodes statiques
exampleSchema.statics.findByField = function (value) {
  return this.find({ field1: value });
};

// Méthodes d'instance
exampleSchema.methods.customMethod = function () {
  return this.field1 + this.field2;
};

const Example = mongoose.model("example", exampleSchema);

module.exports = Example;
```

### Repositories

Les repositories encapsulent la logique d'accès aux données et fournissent une abstraction au-dessus des modèles Mongoose. Ils sont responsables des opérations CRUD et des requêtes complexes.

**Exemple de repository :**

```javascript
const ExampleModel = require("../models/Example");
const mongoose = require("mongoose");

class ExampleRepository {
  async create(payload) {
    return await ExampleModel.create(payload);
  }

  async findById(id) {
    return await ExampleModel.findById(id).exec();
  }

  async findAll() {
    return await ExampleModel.find().exec();
  }

  async update(id, data) {
    return await ExampleModel.findByIdAndUpdate(id, data, { new: true }).exec();
  }

  async delete(id) {
    return await ExampleModel.findByIdAndDelete(id).exec();
  }

  async findByCustomQuery(criteria) {
    return await ExampleModel.find(criteria).exec();
  }

  async aggregate(pipeline) {
    return await ExampleModel.aggregate(pipeline);
  }
}

module.exports = new ExampleRepository();
```

### Services

Les services contiennent la logique métier de l'application. Ils utilisent les repositories pour accéder aux données et implémentent les règles métier.

**Exemple de service :**

```javascript
const exampleRepository = require("../repositories/ExampleRepository");
const logger = require("../logger");
const CustomError = require("../exceptions/CustomError");
const ExampleNotFoundError = require("../exceptions/example/ExampleNotFoundError");
const { getCache, setCache } = require("../common/cache");

class ExampleService {
  async createExample(payload) {
    try {
      const example = await exampleRepository.create(payload);
      return example;
    } catch (error) {
      logger.error(`Error creating example: ${error.message}`);
      throw new ExampleCreationFailedError();
    }
  }

  async getExampleById(id) {
    try {
      const example = await exampleRepository.findById(id);
      if (!example) throw new ExampleNotFoundError();
      return example;
    } catch (error) {
      logger.error(`Error in getExampleById: ${error.message}`);
      throw error; // Laisser remonter l'erreur personnalisée
    }
  }

  async updateExample(id, data) {
    try {
      const example = await exampleRepository.update(id, data);
      if (!example) throw new ExampleNotFoundError();
      return example;
    } catch (error) {
      logger.error(`Error updating example: ${error.message}`);
      throw error;
    }
  }

  async deleteExample(id) {
    try {
      const example = await exampleRepository.delete(id);
      if (!example) throw new ExampleNotFoundError();
      return { success: true };
    } catch (error) {
      logger.error(`Error deleting example: ${error.message}`);
      throw error;
    }
  }

  // Méthodes avec cache
  async getExampleWithCache(id) {
    const cacheKey = `example_${id}`;

    // Vérifier le cache
    const cachedData = await getCache(cacheKey);
    if (cachedData) {
      return cachedData;
    }

    // Si pas en cache, récupérer et mettre en cache
    const example = await this.getExampleById(id);
    await setCache(cacheKey, example);
    return example;
  }
}

module.exports = new ExampleService();
```

### Contrôleurs (Controllers)

Les contrôleurs gèrent les requêtes HTTP, appellent les services appropriés et renvoient les réponses. Ils sont responsables de la validation des entrées et de la gestion des erreurs.

**Exemple de contrôleur :**

```javascript
const CustomError = require("../exceptions/CustomError");
const GeneralInternalServerError = require("../exceptions/GeneralInternalServerError");
const logger = require("../logger");
const ExampleService = require("../services/ExampleService");

class ExampleController {
  async createExample(req, res) {
    try {
      const exampleData = req.body;
      const createdExample = await ExampleService.createExample(exampleData);
      res.status(201).json(createdExample);
    } catch (error) {
      logger.error("Error in createExample controller:", error.message);
      if (error instanceof CustomError) {
        res.status(error.status).json({
          code: error.code,
          message: error.getMessage(req.lang),
        });
      } else {
        throw new GeneralInternalServerError();
      }
    }
  }

  async getExampleById(req, res) {
    try {
      const id = req.params.id;
      const example = await ExampleService.getExampleById(id);
      res.status(200).json(example);
    } catch (error) {
      logger.error("Error in getExampleById controller:", error.message);
      if (error instanceof CustomError) {
        res.status(error.status).json({
          code: error.code,
          message: error.getMessage(req.lang),
        });
      } else {
        throw new GeneralInternalServerError();
      }
    }
  }

  async updateExample(req, res) {
    try {
      const id = req.params.id;
      const data = req.body;
      const updatedExample = await ExampleService.updateExample(id, data);
      res.status(200).json(updatedExample);
    } catch (error) {
      logger.error("Error in updateExample controller:", error.message);
      if (error instanceof CustomError) {
        res.status(error.status).json({
          code: error.code,
          message: error.getMessage(req.lang),
        });
      } else {
        throw new GeneralInternalServerError();
      }
    }
  }

  async deleteExample(req, res) {
    try {
      const id = req.params.id;
      await ExampleService.deleteExample(id);
      res.status(204).send();
    } catch (error) {
      logger.error("Error in deleteExample controller:", error.message);
      if (error instanceof CustomError) {
        res.status(error.status).json({
          code: error.code,
          message: error.getMessage(req.lang),
        });
      } else {
        throw new GeneralInternalServerError();
      }
    }
  }
}

module.exports = new ExampleController();
```

### Routes

Les routes définissent les points d'entrée de l'API et associent les méthodes HTTP aux contrôleurs. Elles sont organisées par domaine fonctionnel.

**Exemple de routes :**

```javascript
const express = require("express");
const router = express.Router();
const Joi = require("joi");
const exampleController = require("../../../controllers/example.controller");
const validateSchema = require("../../../middlewares/validationSchema");
const asyncHandler = require("../../../middlewares/asyncHandler");
const authMiddleware = require("../../../middlewares/authenticate.middleware");

const exampleCreateSchema = Joi.object({
  field1: Joi.string().required(),
  field2: Joi.number().optional(),
  enumField: Joi.string().valid("VALUE1", "VALUE2").required(),
});

/**
 * @route POST /create
 * @desc Create a new example
 * @access Private
 */
router.post(
  "/create",
  authMiddleware,
  validateSchema(exampleCreateSchema),
  asyncHandler(exampleController.createExample)
);

/**
 * @route GET /:id
 * @desc Get example by ID
 * @access Public
 */
router.get("/:id", asyncHandler(exampleController.getExampleById));

/**
 * @route PUT /:id
 * @desc Update example by ID
 * @access Private
 */
router.put(
  "/:id",
  authMiddleware,
  asyncHandler(exampleController.updateExample)
);

/**
 * @route DELETE /:id
 * @desc Delete example by ID
 * @access Private
 */
router.delete(
  "/:id",
  authMiddleware,
  asyncHandler(exampleController.deleteExample)
);

module.exports = router;
```

### Exceptions

Les exceptions personnalisées permettent une gestion cohérente des erreurs dans toute l'application. Elles héritent d'une classe de base `CustomError`.

**Exemple de classe d'erreur de base :**

```javascript
class CustomError extends Error {
  constructor(code, status, messages) {
    super(messages["en"]);
    this.code = code;
    this.status = status;
    this.messages = messages;

    Object.setPrototypeOf(this, new.target.prototype);
  }

  getMessage(lang = "en") {
    return this.messages[lang] || this.messages["en"];
  }
}

module.exports = CustomError;
```

**Exemple d'erreur spécifique :**

```javascript
const CustomError = require("../CustomError");
const errorCatalog = require("../../utils/errorCatalog");

class ExampleNotFoundError extends CustomError {
  constructor(lang = "en") {
    const { code, status, messages } = errorCatalog.EXAMPLE_NOT_FOUND;
    super(code, status, messages);
  }
}

module.exports = ExampleNotFoundError;
```

## Fonctionnalités Principales

### Authentification et Autorisation

L'application utilise Keycloak pour l'authentification et l'autorisation. Les routes protégées utilisent le middleware `authMiddleware`.

### Internationalisation

L'application prend en charge plusieurs langues. Les messages d'erreur et autres textes sont disponibles en plusieurs langues, et la langue préférée de l'utilisateur est détectée via le middleware `languageMiddleware`.

### Mise en Cache

L'application utilise un système de cache pour améliorer les performances, notamment pour les calculs coûteux comme les scores d'empreinte.

### Logging

Un système de logging complet est mis en place avec Winston pour enregistrer les événements importants et les erreurs.

## Fonctionnalités Spécifiques à XKORIN

### Système d'Évaluation (Exams)

Le système d'évaluation est au cœur de l'application XKORIN. Il permet de :

- Créer des évaluations pour les usagers
- Suivre le statut des évaluations (todo, in_progress, completed, audited)
- Calculer des scores d'empreinte (CCI - Confidence Index)
- Générer des graphiques d'évolution des empreintes

### Calcul des Empreintes (Imprints)

Les empreintes sont calculées à partir de réponses à des questions organisées en catégories et sous-catégories. Le processus comprend :

1. Collecte des réponses aux questions
2. Pondération des réponses selon leur importance
3. Agrégation des scores par catégorie
4. Calcul du score global (CCI)

### Visualisation des Données

L'application fournit plusieurs API pour visualiser les données :

- Évolution des scores CCI sur 12 mois
- Comparaison avec les scores minimaux, maximaux et moyens de la population
- Répartition des évaluations par statut
- Statistiques d'audit

### Internationalisation

Le système prend en charge plusieurs langues pour :

- Les messages d'erreur
- Les questions et réponses
- Les catégories et sous-catégories
- Les descriptions des empreintes

### Système d'Audit

Les évaluations peuvent être auditées pour garantir leur qualité. Le processus d'audit comprend :

- Marquage des évaluations comme auditées
- Suivi des statistiques d'audit
- Permissions spéciales pour les auditeurs

## Modèles de Données Principaux

### Exam

Représente une évaluation avec des informations sur le programme, l'utilisateur, le statut, etc.

### Imprint

Représente une empreinte avec un nom, une couleur, un numéro et un préambule.

### Program

Représente un programme avec des informations sur l'institution, le statut, etc.

### User/Usager

Représente un utilisateur du système avec différents rôles et permissions.

## Flux de Données Typiques

1. Une requête HTTP arrive sur une route spécifique
2. Le middleware valide la requête et l'authentification si nécessaire
3. Le contrôleur traite la requête et appelle le service approprié
4. Le service implémente la logique métier et utilise les repositories pour accéder aux données
5. Le repository interagit avec la base de données via les modèles Mongoose
6. Les données sont renvoyées au service, puis au contrôleur, qui formate la réponse HTTP
7. En cas d'erreur, une exception personnalisée est levée et gérée par le middleware d'erreur

## Bonnes Pratiques

1. Utiliser les exceptions personnalisées pour une gestion cohérente des erreurs
2. Mettre en cache les résultats de calculs coûteux
3. Utiliser les agrégations MongoDB pour les requêtes complexes
4. Séparer clairement les responsabilités entre les couches
5. Documenter les routes API avec des commentaires JSDoc
6. Valider les entrées utilisateur avec Joi
7. Utiliser le middleware asyncHandler pour éviter les try/catch répétitifs
8. Logger les erreurs et les événements importants
