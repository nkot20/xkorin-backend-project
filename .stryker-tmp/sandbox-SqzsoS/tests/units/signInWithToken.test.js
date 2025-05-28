// @ts-nocheck
const KeycloakService = require('../../services/keycloakService');
const User = require('../../models/User');
const authService = require('../../services/AuthService');
const KeycloakServiceUnavailableError = require('../../exceptions/KeycloakServiceUnavailableError');
const AuthInvalidTokenError = require('../../exceptions/AuthInvalidTokenError');
const GeneralInternalServerError = require('../../exceptions/GeneralInternalServerError');

jest.mock('../../services/keycloakService');
jest.mock('../../models/User');

describe('AuthService - signInWithToken', () => {
  it('should return user if token is valid and user exists', async () => {
    const introspectResult = { active: true, sub: 'keycloak123' };
    const user = { email: 'user@example.com', role: ['USER'] };

    KeycloakService.introspectToken.mockResolvedValue(introspectResult);
    User.findOne.mockResolvedValue(user);

    const result = await authService.signInWithToken('validAccessToken');

    expect(result).toEqual({ user });
  });

  it('should throw AuthInvalidTokenError if token is inactive', async () => {
    const introspectResult = { active: false };
    KeycloakService.introspectToken.mockResolvedValue(introspectResult);

    await expect(authService.signInWithToken('invalidAccessToken')).rejects.toThrow(
      AuthInvalidTokenError
    );
  });

  it('should throw GeneralInternalServerError if user is not found', async () => {
    const introspectResult = { active: true, sub: 'keycloak123' };
    KeycloakService.introspectToken.mockResolvedValue(introspectResult);
    User.findOne.mockResolvedValue(null);

    await expect(authService.signInWithToken('validAccessToken')).rejects.toThrow(
      GeneralInternalServerError
    );
  });
});
