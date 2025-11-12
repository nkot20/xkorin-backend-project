const UserService = require('../../../services/UserService');
const InvalidLocationError = require('../../../exceptions/usager/InvalidLocationError');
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

  describe('validateLocation', () => {
    it('should validate valid coordinates', () => {
      const validLocation = {
        name: 'Paris',
        coordinates: {
          type: 'Point',
          coordinates: [2.3522, 48.8566] // longitude, latitude
        }
      };

      expect(() => {
        UserService.validateLocation(validLocation);
      }).not.toThrow();
    });

    it('should reject coordinates with invalid longitude', () => {
      const invalidLocation = {
        coordinates: {
          type: 'Point',
          coordinates: [200, 48.8566] // longitude > 180
        }
      };

      expect(() => {
        UserService.validateLocation(invalidLocation);
      }).toThrow(InvalidLocationError);
    });

    it('should reject coordinates with invalid latitude', () => {
      const invalidLocation = {
        coordinates: {
          type: 'Point',
          coordinates: [2.3522, 100] // latitude > 90
        }
      };

      expect(() => {
        UserService.validateLocation(invalidLocation);
      }).toThrow(InvalidLocationError);
    });

    it('should reject coordinates with an incorrect number of elements', () => {
      const invalidLocation = {
        coordinates: {
          type: 'Point',
          coordinates: [2.3522] // only 1 element
        }
      };

      expect(() => {
        UserService.validateLocation(invalidLocation);
      }).toThrow(InvalidLocationError);
    });

    it('should reject non-numeric coordinates', () => {
      const invalidLocation = {
        coordinates: {
          type: 'Point',
          coordinates: ['2.3522', 48.8566] // string instead of number
        }
      };

      expect(() => {
        UserService.validateLocation(invalidLocation);
      }).toThrow(InvalidLocationError);
    });

    it('should accept a location without coordinates', () => {
      const locationWithoutCoords = {
        name: 'Paris'
      };

      expect(() => {
        UserService.validateLocation(locationWithoutCoords);
      }).not.toThrow();
    });

    it('should reject a location name that is not a string', () => {
      const invalidLocation = {
        name: 123, // number instead of string
        coordinates: {
          type: 'Point',
          coordinates: [2.3522, 48.8566]
        }
      };

      expect(() => {
        UserService.validateLocation(invalidLocation);
      }).toThrow(InvalidLocationError);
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