// @ts-nocheck
// tests/services/userService.test.js

const UserService = require('../../services/UserService'); 
const UserRepository = require('../../repositories/UserRepository')
const KeycloakService = require('../../services/keycloakService');

// Importer les exceptions individuellement
const UserNotFoundError = require('../../exceptions/UserNotFoundError'); 
const ServerInternalError = require('../../exceptions/ServerInternalError'); 

jest.mock('../../repositories/UserRepository'); 
jest.mock('../../services/KeycloakService'); 

describe('UserService.updateUser', () => {
  const keycloakId = '12345';
  const updates = {
    email: 'newemail@example.com',
    name: 'New Name',
    status: 'Active',
    avatar: 'http://example.com/new-avatar.png',
    role: ['admin'],
    isValided: true,
    alreadyLogin: true,
  };

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should throw error if keycloakId is missing', async () => {
    await expect(UserService.updateUser(null, updates)).rejects.toThrow(
      'Keycloak ID is required.'
    );
  });

  it('should throw UserNotFoundError if user does not exist', async () => {
    UserRepository.getUserByKeycloakId.mockResolvedValue(null);

    await expect(UserService.updateUser(keycloakId, updates)).rejects.toThrow(
      UserNotFoundError
    );

    expect(UserRepository.getUserByKeycloakId).toHaveBeenCalledWith(keycloakId);
  });

  it('should update user without Keycloak updates when email and name are not provided', async () => {
    const filteredUpdates = {
      status: 'Active',
      avatar: 'http://example.com/new-avatar.png',
      role: ['admin'],
      isValided: true,
      alreadyLogin: true,
    };
    const existingUser = { _id: 'mongoId', keycloakId, ...filteredUpdates };
    UserRepository.getUserByKeycloakId.mockResolvedValue(existingUser);
    UserRepository.updateUser.mockResolvedValue(existingUser);

    const result = await UserService.updateUser(keycloakId, filteredUpdates);

    expect(UserRepository.getUserByKeycloakId).toHaveBeenCalledWith(keycloakId);
    expect(KeycloakService.getAdminAccessToken).not.toHaveBeenCalled();
    expect(KeycloakService.updateUserInKeycloak).not.toHaveBeenCalled();
    expect(UserRepository.updateUser).toHaveBeenCalledWith('mongoId', filteredUpdates);
    expect(result).toEqual(existingUser);
  });

  it('should update user and Keycloak when email and/or name are provided', async () => {
    const dataKeycloak = {
      email: updates.email,
      firstName: updates.name,
    };
    const existingUser = { _id: 'mongoId', keycloakId, ...updates };
    UserRepository.getUserByKeycloakId.mockResolvedValue(existingUser);
    KeycloakService.getAdminAccessToken.mockResolvedValue('adminToken');
    KeycloakService.updateUserInKeycloak.mockResolvedValue();

    UserRepository.updateUser.mockResolvedValue(existingUser);

    const result = await UserService.updateUser(keycloakId, updates);

    expect(UserRepository.getUserByKeycloakId).toHaveBeenCalledWith(keycloakId);
    expect(KeycloakService.getAdminAccessToken).toHaveBeenCalled();
    expect(KeycloakService.updateUserInKeycloak).toHaveBeenCalledWith(
      keycloakId,
      dataKeycloak,
      'adminToken'
    );
    expect(UserRepository.updateUser).toHaveBeenCalledWith('mongoId', updates);
    expect(result).toEqual(existingUser);
  });

  it('should throw ServerInternalError if Keycloak update fails', async () => {
    const existingUser = { _id: 'mongoId', keycloakId, ...updates };
    UserRepository.getUserByKeycloakId.mockResolvedValue(existingUser);
    KeycloakService.getAdminAccessToken.mockResolvedValue('adminToken');
    KeycloakService.updateUserInKeycloak.mockRejectedValue(new Error('Keycloak Error'));

    await expect(UserService.updateUser(keycloakId, updates)).rejects.toThrow(
      ServerInternalError
    );

    expect(UserRepository.getUserByKeycloakId).toHaveBeenCalledWith(keycloakId);
    expect(KeycloakService.getAdminAccessToken).toHaveBeenCalled();
    expect(KeycloakService.updateUserInKeycloak).toHaveBeenCalledWith(
      keycloakId,
      {
        email: updates.email,
        firstName: updates.name,
      },
      'adminToken'
    );
    expect(UserRepository.updateUser).not.toHaveBeenCalled();
  });

  it('should throw ServerInternalError if MongoDB update fails', async () => {
    const dataKeycloak = {
      email: updates.email,
      firstName: updates.name,
    };
    const existingUser = { _id: 'mongoId', keycloakId, ...updates };
    UserRepository.getUserByKeycloakId.mockResolvedValue(existingUser);
    KeycloakService.getAdminAccessToken.mockResolvedValue('adminToken');
    KeycloakService.updateUserInKeycloak.mockResolvedValue();

    UserRepository.updateUser.mockRejectedValue(new Error('DB Error'));

    await expect(UserService.updateUser(keycloakId, updates)).rejects.toThrow(
      ServerInternalError
    );

    expect(UserRepository.updateUser).toHaveBeenCalledWith('mongoId', updates);
  });
});
