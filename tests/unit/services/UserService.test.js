const UserService = require('../../../services/UserService');
const InvalidLocalizationError = require('../../../exceptions/usager/InvalidLocalizationError');
const UserNotFoundError = require('../../../exceptions/UserNotFoundError');
const UserRepository = require('../../../repositories/UserRepository');
const UsagerRepository = require('../../../repositories/UsagerRepository');

// Mock dependencies
jest.mock('../../../repositories/UserRepository');
jest.mock('../../../repositories/UsagerRepository');
jest.mock('../../../services/keycloakService');

describe('UserService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('validateLocalization', () => {
    it('should validate valid coordinates', () => {
      const validLocalization = {
        name: 'Paris',
        coordinates: {
          type: 'Point',
          coordinates: [2.3522, 48.8566] // longitude, latitude
        }
      };

      expect(() => {
        UserService.validateLocalization(validLocalization);
      }).not.toThrow();
    });

    it('should reject coordinates with invalid longitude', () => {
      const invalidLocalization = {
        coordinates: {
          type: 'Point',
          coordinates: [200, 48.8566] // longitude > 180
        }
      };

      expect(() => {
        UserService.validateLocalization(invalidLocalization);
      }).toThrow(InvalidLocalizationError);
    });

    it('should reject coordinates with invalid latitude', () => {
      const invalidLocalization = {
        coordinates: {
          type: 'Point',
          coordinates: [2.3522, 100] // latitude > 90
        }
      };

      expect(() => {
        UserService.validateLocalization(invalidLocalization);
      }).toThrow(InvalidLocalizationError);
    });

    it('should reject coordinates with an incorrect number of elements', () => {
      const invalidLocalization = {
        coordinates: {
          type: 'Point',
          coordinates: [2.3522] // only 1 element
        }
      };

      expect(() => {
        UserService.validateLocalization(invalidLocalization);
      }).toThrow(InvalidLocalizationError);
    });

    it('should reject non-numeric coordinates', () => {
      const invalidLocalization = {
        coordinates: {
          type: 'Point',
          coordinates: ['2.3522', 48.8566] // string instead of number
        }
      };

      expect(() => {
        UserService.validateLocalization(invalidLocalization);
      }).toThrow(InvalidLocalizationError);
    });

    it('should accept a localization without coordinates', () => {
      const localizationWithoutCoords = {
        name: 'Paris'
      };

      expect(() => {
        UserService.validateLocalization(localizationWithoutCoords);
      }).not.toThrow();
    });

    it('should reject a localization name that is not a string', () => {
      const invalidLocalization = {
        name: 123, // number instead of string
        coordinates: {
          type: 'Point',
          coordinates: [2.3522, 48.8566]
        }
      };

      expect(() => {
        UserService.validateLocalization(invalidLocalization);
      }).toThrow(InvalidLocalizationError);
    });
  });

  describe('updateUserAndUsager', () => {
    const mockUser = {
      _id: 'user123',
      keycloakId: 'keycloak123',
      email: 'test@example.com'
    };

    const mockUsager = {
      _id: 'usager123',
      function: 'Developer'
    };

    beforeEach(() => {
      UsagerRepository.getUserByKeycloakId = jest.fn().mockResolvedValue(mockUser);
      UsagerRepository.getUsagerByUserId = jest.fn().mockResolvedValue(mockUsager);
      UserRepository.updateUser = jest.fn().mockResolvedValue(mockUser);
      UsagerRepository.updateUsager = jest.fn().mockResolvedValue(mockUsager);
    });

    it('should update an usager with valid localization', async () => {
      const updates = {
        function: 'Senior Developer',
        localization: {
          name: 'Lyon',
          coordinates: {
            type: 'Point',
            coordinates: [4.8357, 45.7640]
          }
        }
      };

      const result = await UserService.updateUserAndUsager('keycloak123', updates, 'user123');

      expect(result).toBeDefined();
      expect(result.user).toEqual(mockUser);
      expect(result.usager).toEqual(mockUsager);
      expect(UsagerRepository.updateUsager).toHaveBeenCalledWith(
        mockUsager._id,
        expect.objectContaining({
          function: 'Senior Developer',
          localization: updates.localization
        })
      );
    });

    it('devrait lever une erreur avec une localisation invalide', async () => {
      const updates = {
        function: 'Senior Developer',
        localization: {
          coordinates: {
            type: 'Point',
            coordinates: [200, 48.8566] // longitude invalide
          }
        }
      };

      await expect(
        UserService.updateUserAndUsager('keycloak123', updates, 'user123')
      ).rejects.toThrow(InvalidLocalizationError);
    });

    it('should update with standard fields without localization', async () => {
      const updates = {
        function: 'Senior Developer',
        matrimonial_status: 'Married',
        mobile_no: '+33123456789'
      };

      const result = await UserService.updateUserAndUsager('keycloak123', updates, 'user123');

      expect(result).toBeDefined();
      expect(UsagerRepository.updateUsager).toHaveBeenCalledWith(
        mockUsager._id,
        expect.objectContaining({
          function: 'Senior Developer',
          matrimonial_status: 'Married',
          mobile_no: '+33123456789'
        })
      );
    });

    it('should throw UserNotFoundError if the user does not exist', async () => {
      UsagerRepository.getUserByKeycloakId = jest.fn().mockResolvedValue(null);

      await expect(
        UserService.updateUserAndUsager('invalid_keycloak', {}, 'user123')
      ).rejects.toThrow(UserNotFoundError);
    });
  });

  describe('filterAllowedFields', () => {
    it('should filter allowed fields correctly', () => {
      const updates = {
        email: 'new@example.com',
        name: 'New Name',
        unauthorizedField: 'should be filtered',
        function: 'Developer'
      };

      const allowedFields = ['email', 'name', 'function'];
      const result = UserService.filterAllowedFields(updates, allowedFields);

      expect(result).toEqual({
        email: 'new@example.com',
        name: 'New Name',
        function: 'Developer'
      });
      expect(result.unauthorizedField).toBeUndefined();
    });

    it('should ignore undefined fields', () => {
      const updates = {
        email: 'new@example.com',
        name: undefined,
        function: 'Developer'
      };

      const allowedFields = ['email', 'name', 'function'];
      const result = UserService.filterAllowedFields(updates, allowedFields);

      expect(result).toEqual({
        email: 'new@example.com',
        function: 'Developer'
      });
      expect(result.name).toBeUndefined();
    });
  });
}); 