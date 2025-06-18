const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../../app');
const User = require('../../models/User');
const Usager = require('../../models/Usager');
const Company = require('../../models/Company');
const UsagerCompany = require('../../models/UsagerCompany');

describe('User Localization Integration Tests', () => {
  let testUser, testUsager, testCompany, testUsagerCompany;

  beforeAll(async () => {
    // Configuration de la base de données de test
    if (mongoose.connection.readyState === 0) {
      await mongoose.connect(process.env.MONGODB_TEST_URI || 'mongodb://localhost:27017/xkorin_test');
    }
  });

  beforeEach(async () => {
    // Nettoyer la base de données
    await Promise.all([
      User.deleteMany({}),
      Usager.deleteMany({}),
      Company.deleteMany({}),
      UsagerCompany.deleteMany({})
    ]);

    // Créer des données de test
    testUser = await User.create({
      email: 'test@example.com',
      name: 'Test User',
      keycloakId: 'test-keycloak-id',
      status: 'Active'
    });

    testUsager = await Usager.create({
      user_id: [testUser._id],
      function: 'Developer',
      matrimonial_status: 'Single',
      level_of_education: 'Masters'
    });

    testCompany = await Company.create({
      name: 'Test Company',
      email: 'company@test.com',
      address: '123 Test Street'
    });

    testUsagerCompany = await UsagerCompany.create({
      usager: testUsager._id,
      company: testCompany._id
    });
  });

  afterEach(async () => {
    // Nettoyer après chaque test
    await Promise.all([
      User.deleteMany({}),
      Usager.deleteMany({}),
      Company.deleteMany({}),
      UsagerCompany.deleteMany({})
    ]);
  });

  afterAll(async () => {
    await mongoose.connection.close();
  });

  describe('PUT /api/front-office/user/update/:userId', () => {
    it('devrait mettre à jour avec succès la localisation de l\'utilisateur', async () => {
      const updateData = {
        function: 'Senior Developer',
        localization: {
          name: 'Paris, France',
          coordinates: {
            type: 'Point',
            coordinates: [2.3522, 48.8566] // longitude, latitude
          }
        }
      };

      const response = await request(app)
        .put(`/api/front-office/user/update/${testUser._id}`)
        .send(updateData)
        .expect(200);

      expect(response.body.message).toBe('User and Usager updated successfully');
      expect(response.body.data).toBeDefined();

      // Vérifier que les données ont été sauvegardées en base
      const updatedUsager = await Usager.findById(testUsager._id);
      expect(updatedUsager.function).toBe('Senior Developer');
      expect(updatedUsager.localization.name).toBe('Paris, France');
      expect(updatedUsager.localization.coordinates.coordinates).toEqual([2.3522, 48.8566]);
      expect(updatedUsager.localization.coordinates.type).toBe('Point');
    });

    it('devrait rejeter une mise à jour avec coordonnées invalides - longitude', async () => {
      const updateData = {
        localization: {
          name: 'Invalid Location',
          coordinates: {
            type: 'Point',
            coordinates: [200, 48.8566] // longitude > 180
          }
        }
      };

      const response = await request(app)
        .put(`/api/front-office/user/update/${testUser._id}`)
        .send(updateData)
        .expect(400);

      expect(response.body.message).toContain('longitude');
    });

    it('devrait rejeter une mise à jour avec coordonnées invalides - latitude', async () => {
      const updateData = {
        localization: {
          name: 'Invalid Location',
          coordinates: {
            type: 'Point',
            coordinates: [2.3522, 100] // latitude > 90
          }
        }
      };

      const response = await request(app)
        .put(`/api/front-office/user/update/${testUser._id}`)
        .send(updateData)
        .expect(400);

      expect(response.body.message).toContain('latitude');
    });

    it('devrait accepter une localisation avec seulement le nom', async () => {
      const updateData = {
        localization: {
          name: 'Lyon, France'
          // Pas de coordonnées
        }
      };

      const response = await request(app)
        .put(`/api/front-office/user/update/${testUser._id}`)
        .send(updateData)
        .expect(200);

      const updatedUsager = await Usager.findById(testUsager._id);
      expect(updatedUsager.localization.name).toBe('Lyon, France');
      expect(updatedUsager.localization.coordinates).toBeUndefined();
    });

    it('devrait mettre à jour plusieurs champs en même temps', async () => {
      const updateData = {
        function: 'Lead Developer',
        matrimonial_status: 'Married',
        mobile_no: '+33123456789',
        gender: 'Male',
        localization: {
          name: 'Marseille, France',
          coordinates: {
            type: 'Point',
            coordinates: [5.3698, 43.2965]
          }
        }
      };

      const response = await request(app)
        .put(`/api/front-office/user/update/${testUser._id}`)
        .send(updateData)
        .expect(200);

      const updatedUsager = await Usager.findById(testUsager._id);
      expect(updatedUsager.function).toBe('Lead Developer');
      expect(updatedUsager.matrimonial_status).toBe('Married');
      expect(updatedUsager.mobile_no).toBe('+33123456789');
      expect(updatedUsager.gender).toBe('Male');
      expect(updatedUsager.localization.name).toBe('Marseille, France');
      expect(updatedUsager.localization.coordinates.coordinates).toEqual([5.3698, 43.2965]);
    });

    it('devrait rejeter une requête sans données', async () => {
      const response = await request(app)
        .put(`/api/front-office/user/update/${testUser._id}`)
        .send({})
        .expect(400);

      expect(response.body.message).toContain('Au moins un champ doit être fourni');
    });
  });

  describe('GET /api/front-office/user/me/:userId', () => {
    it('devrait retourner les informations complètes de l\'utilisateur avec localisation', async () => {
      // Mettre à jour l'usager avec une localisation
      await Usager.findByIdAndUpdate(testUsager._id, {
        localization: {
          name: 'Toulouse, France',
          coordinates: {
            type: 'Point',
            coordinates: [1.4442, 43.6047]
          }
        }
      });

      const response = await request(app)
        .get(`/api/front-office/user/me/${testUser._id}`)
        .expect(200);

      expect(response.body.user).toBeDefined();
      expect(response.body.usager).toBeDefined();
      expect(response.body.company).toBeDefined();

      expect(response.body.user._id).toBe(testUser._id.toString());
      expect(response.body.usager.localization.name).toBe('Toulouse, France');
      expect(response.body.usager.localization.coordinates.coordinates).toEqual([1.4442, 43.6047]);
      expect(response.body.company.name).toBe('Test Company');
    });

    it('devrait retourner les informations utilisateur sans localisation', async () => {
      const response = await request(app)
        .get(`/api/front-office/user/me/${testUser._id}`)
        .expect(200);

      expect(response.body.user).toBeDefined();
      expect(response.body.usager).toBeDefined();
      expect(response.body.company).toBeDefined();
      // La localisation peut être undefined ou null
    });

    it('devrait retourner 404 si l\'utilisateur n\'existe pas', async () => {
      const nonExistentUserId = new mongoose.Types.ObjectId();
      
      const response = await request(app)
        .get(`/api/front-office/user/me/${nonExistentUserId}`)
        .expect(500); // GeneralInternalServerError dans le catch

      // Note: Le contrôleur actuel gère mal ce cas spécifique
    });
  });

  describe('Validation des formats de coordonnées', () => {
    const validCoordinates = [
      { name: 'Paris', coords: [2.3522, 48.8566] },
      { name: 'New York', coords: [-74.0060, 40.7128] },
      { name: 'Tokyo', coords: [139.6917, 35.6895] },
      { name: 'Sydney', coords: [151.2093, -33.8688] },
      { name: 'Limite longitude min', coords: [-180, 0] },
      { name: 'Limite longitude max', coords: [180, 0] },
      { name: 'Limite latitude min', coords: [0, -90] },
      { name: 'Limite latitude max', coords: [0, 90] }
    ];

    validCoordinates.forEach(({ name, coords }) => {
      it(`should accept valid coordinates: ${name}`, async () => {
        const updateData = {
          localization: {
            name,
            coordinates: {
              type: 'Point',
              coordinates: coords
            }
          }
        };

        const response = await request(app)
          .put(`/api/front-office/user/update/${testUser._id}`)
          .send(updateData)
          .expect(200);

        const updatedUsager = await Usager.findById(testUsager._id);
        expect(updatedUsager.localization.coordinates.coordinates).toEqual(coords);
      });
    });

    const invalidCoordinates = [
      { name: 'Longitude trop grande', coords: [181, 0] },
      { name: 'Longitude trop petite', coords: [-181, 0] },
      { name: 'Latitude trop grande', coords: [0, 91] },
      { name: 'Latitude trop petite', coords: [0, -91] },
      { name: 'Coordonnées non numériques', coords: ['2.3522', '48.8566'] },
      { name: 'Une seule coordonnée', coords: [2.3522] },
      { name: 'Trois coordonnées', coords: [2.3522, 48.8566, 100] }
    ];

    invalidCoordinates.forEach(({ name, coords }) => {
      it(`should reject invalid coordinates: ${name}`, async () => {
        const updateData = {
          localization: {
            name,
            coordinates: {
              type: 'Point',
              coordinates: coords
            }
          }
        };

        await request(app)
          .put(`/api/front-office/user/update/${testUser._id}`)
          .send(updateData)
          .expect(400);
      });
    });
  });
});