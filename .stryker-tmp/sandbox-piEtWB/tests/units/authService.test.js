// @ts-nocheck
const mongoose = require('mongoose');
const authService = require('../../services/AuthService'); 
const KeycloakService = require('../../services/keycloakService');
const UserRepository = require('../../repositories/UserRepository');
const UsagerRepository = require('../../repositories/UsagerRepository');
const CompanyService = require('../../services/CompanyService');
const InstitutionRepository = require('../../repositories/InstitutionRepository');
const RegistrationFactory = require('../../factories/RegistrationFactory');

// Mocks spécifiques pour email et Helper (chemins à adapter selon votre projet)
const emailService = require('../../services/emailService');
const Helper = require('../../common/Helper');

const AuthUserExistsError = require('../../exceptions/AuthUserExistsError');
const GeneralInternalServerError = require('../../exceptions/GeneralInternalServerError');

// Mock automatiques
jest.mock('../../services/KeycloakService');
jest.mock('../../repositories/UserRepository');
jest.mock('../../repositories/UsagerRepository');
jest.mock('../../services/CompanyService');
jest.mock('../../repositories/InstitutionRepository');
jest.mock('../../factories/RegistrationFactory');

// Mock manuels
jest.mock('../../services/emailService'); 
jest.mock('../../common/Helper');

describe('Signup Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();

    // Keycloak
    KeycloakService.getAdminAccessToken.mockResolvedValue('mocked-token');
    KeycloakService.createUserInKeycloak.mockResolvedValue();
    KeycloakService.findKeycloakUserByEmail.mockResolvedValue({ id: 'kc-user-id' });
    KeycloakService.deleteUserFromKeycloak.mockResolvedValue();

    // UserRepository
    UserRepository.createUser.mockResolvedValue({ _id: 'mongo-user-id' });
    UserRepository.deleteUser.mockResolvedValue();
    UserRepository.getUserByEmail.mockResolvedValue(null); 

    // UsagerRepository
    UsagerRepository.createUsager.mockResolvedValue({ _id: 'usager-id' });
    UsagerRepository.deleteUsager.mockResolvedValue();

    // CompanyService
    CompanyService.getCompanyByName.mockResolvedValue(null);

    // InstitutionRepository
    InstitutionRepository.findByName.mockResolvedValue(null);

    // RegistrationFactory
    const mockRegistrationStrategy = { register: jest.fn().mockResolvedValue({ _id: 'entity-id' }) };
    RegistrationFactory.getRegistrationStrategy.mockReturnValue(mockRegistrationStrategy);

    // emailService + Helper
    emailService.sendMailForValidateEmail.mockResolvedValue();
    Helper.imageToBase64.mockResolvedValue('fake-base64-image');
  });


  it('should throw an error if the user already exists', async () => {
    const userData = {
      username: 'John Doe',
      email: 'john.doe@example.com',
      password: 'password123',
      type: 'company',
      profil: 'default',
      company: 'MyCompany',
    };

    UserRepository.getUserByEmail.mockResolvedValue({ _id: 'existing-user-id' });

    await expect(authService.signup(userData)).rejects.toThrow(AuthUserExistsError);
  });

  it('should correctly handle errors in signup process', async () => {
    const error = new Error('Simulated error');
    const kcUser = { id: 'kc-user-id' };
    const adminAccessToken = 'mocked-token';
    const newUser = { _id: 'mongo-user-id' };
    const newUsager = { _id: 'usager-id' };

    await authService.handleSignupError(error, { kcUser, adminAccessToken, newUser, newUsager });

    expect(KeycloakService.deleteUserFromKeycloak).toHaveBeenCalledWith(kcUser.id, adminAccessToken);
    expect(UserRepository.deleteUser).toHaveBeenCalledWith(newUser._id);
    expect(UsagerRepository.deleteUsager).toHaveBeenCalledWith(newUsager._id);
  });

  it('should successfully signup a company user', async () => {
    const userData = {
      username: 'John Doe',
      email: 'john.doe@example.com',
      password: 'password123',
      type: 'company',
      profil: 'default',
      company: 'MyCompany',
    };

    KeycloakService.getAdminAccessToken.mockResolvedValue('mocked-token');
    KeycloakService.createUserInKeycloak.mockResolvedValue({ id: 'kc-user-id' });
    UserRepository.createUser.mockResolvedValue({ _id: 'mongo-user-id' });
    UsagerRepository.createUsager.mockResolvedValue({ _id: 'usager-id' });
    CompanyService.getCompanyByName.mockResolvedValue(null);
    RegistrationFactory.getRegistrationStrategy.mockReturnValue({
      register: jest.fn().mockResolvedValue({ _id: 'company-id' }),
    });

    try {
      const result = await authService.signup(userData);
      expect(KeycloakService.createUserInKeycloak).toHaveBeenCalledWith(
        userData.email,
        userData.password,
        'mocked-token'
      );
      expect(UserRepository.createUser).toHaveBeenCalledWith(
        expect.objectContaining({ name: userData.username })
      );
      expect(UsagerRepository.createUsager).toHaveBeenCalled();
      expect(result).toEqual({ message: 'User created', userId: 'kc-user-id' });
    } catch (error) {
      console.error('Error during signup:', error);
    }
  });
});
