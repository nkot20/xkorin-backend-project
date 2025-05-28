// @ts-nocheck
const UsagerRepository = require('../../repositories/UsagerRepository');
const userRepository = require('../../repositories/UserRepository');
const { updateUserAndUsager } = require('../../services/UserService'); 

jest.mock('../../repositories/UsagerRepository');
jest.mock('../../repositories/UserRepository');

describe('updateUserAndUsager', () => {
    const keycloakId = 'valid-keycloak-id';
    const userId = 'valid-user-id';
    const updates = {
      email: 'updated@example.com',
      name: 'Updated Name',
      status: 'Active',
      matrimonial_status: 'Single',
      level_of_education: 'Postgraduate'
    };
  
    const mockUser = { _id: userId, keycloakId };
    const mockUsager = { _id: 'usager-id' };
    const mockUpdatedUser = { ...mockUser, email: updates.email, name: updates.name };
    const mockUpdatedUsager = { ...mockUsager, matrimonial_status: updates.matrimonial_status };
  
    beforeEach(() => {
      jest.clearAllMocks();
    });
  
    it('should throw an error if keycloakId is not provided', async () => {
      await expect(updateUserAndUsager(null, updates, userId)).rejects.toThrow('Keycloak ID is required.');
    });
  
    it('should throw UserNotFoundError if user is not found', async () => {
      UsagerRepository.getUserByKeycloakId.mockResolvedValue(null);
  
      await expect(updateUserAndUsager(keycloakId, updates, userId)).rejects.toThrow('User not found.');
    });
  
    it('should update Keycloak and return updated user and usager', async () => {
      UsagerRepository.getUserByKeycloakId.mockResolvedValue(mockUser);
      UsagerRepository.getUsagerByUserId.mockResolvedValue(mockUsager);
      userRepository.updateUser.mockResolvedValue(mockUpdatedUser);
      UsagerRepository.updateUsager.mockResolvedValue(mockUpdatedUsager);
  
      const service = {
        filterAllowedFields: jest.fn((data, allowedFields) => {
          return Object.keys(data)
            .filter(key => allowedFields.includes(key))
            .reduce((obj, key) => ({ ...obj, [key]: data[key] }), {});
        }),
        updateKeycloak: jest.fn().mockResolvedValue()
      };
  
      const result = await updateUserAndUsager.call(service, keycloakId, updates, userId);
  
      expect(result).toEqual({
        user: mockUpdatedUser,
        usager: mockUpdatedUsager
      });
    });
  
    it('should handle the case when no usager is found', async () => {
      UsagerRepository.getUserByKeycloakId.mockResolvedValue(mockUser);
      UsagerRepository.getUsagerByUserId.mockResolvedValue(null);
      userRepository.updateUser.mockResolvedValue(mockUpdatedUser);
  
      const service = {
        filterAllowedFields: jest.fn((data, allowedFields) => {
          return Object.keys(data)
            .filter(key => allowedFields.includes(key))
            .reduce((obj, key) => ({ ...obj, [key]: data[key] }), {});
        }),
        updateKeycloak: jest.fn().mockResolvedValue()
      };
  
      const result = await updateUserAndUsager.call(service, keycloakId, updates, userId);
  
      expect(result).toEqual({
        user: mockUpdatedUser,
        usager: null
      });
    });
  });