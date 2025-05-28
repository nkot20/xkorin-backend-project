// @ts-nocheck
const authService = require('../../services/AuthService');
const KeycloakService = require('../../services/keycloakService');
const KeycloakServiceUnavailableError = require('../../exceptions/KeycloakServiceUnavailableError');
const { ERROR_CATALOG } = require('../../utils/errorCatalog');

jest.mock('../../services/keycloakService');

describe('AuthService - refreshToken', () => {
  it('should return tokens if Keycloak refresh is successful', async () => {
    const responseData = { access_token: 'newAccessToken', refresh_token: 'newRefreshToken' };
    KeycloakService.refreshToken.mockResolvedValue(responseData);

    const tokens = await authService.refreshToken('validRefreshToken');

    expect(tokens).toEqual(responseData);
  });

  it('should throw KeycloakServiceUnavailableError if Keycloak fails', async () => {
    KeycloakService.refreshToken.mockRejectedValue(new Error('Keycloak service unavailable'));

    await expect(authService.refreshToken('invalidRefreshToken')).rejects.toThrow(
      KeycloakServiceUnavailableError
    );
  });

  it('should return the correct error message when Keycloak fails', async () => {
    const expectedMessage = ERROR_CATALOG.KEYCLOAK_SERVICE_UNAVAILABLE.messages.en;

    KeycloakService.refreshToken.mockRejectedValue(new Error('Keycloak service unavailable'));

    await expect(authService.refreshToken('invalidRefreshToken')).rejects.toThrow(expectedMessage);
  });

  it('should throw an error if no refresh token is provided', async () => {
    await expect(authService.refreshToken(undefined)).rejects.toThrow(
      'Refresh token not provided'
    );
  });
});
