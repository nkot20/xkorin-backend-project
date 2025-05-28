// @ts-nocheck
const UserRepository = require('../../repositories/UserRepository');
const KeycloakService = require('../../services/keycloakService');
const { confirmPasswordReset } = require('../../services/AuthService');
const PasswordResetUserNotFoundError = require('../../exceptions/PasswordResetUserNotFoundError');
const GeneralInternalServerError = require('../../exceptions/GeneralInternalServerError');

jest.mock('../../repositories/UserRepository');
jest.mock('../../services/keycloakService');
jest.mock('../../logger', () => ({
  warn: jest.fn(),
  info: jest.fn(),
  error: jest.fn(),
}));

describe('confirmPasswordReset', () => {
    beforeEach(() => {
        jest.spyOn(Date, 'now').mockReturnValue(1737061023000); 
      });
    
      afterEach(() => {
        jest.clearAllMocks();
        jest.restoreAllMocks(); 
      });

  it('should throw PasswordResetUserNotFoundError if no user is found', async () => {
    UserRepository.findOne.mockResolvedValue(null);

    const token = 'invalid-token';
    const newPassword = 'newPassword123';

    await expect(confirmPasswordReset(token, newPassword)).rejects.toThrow(PasswordResetUserNotFoundError);

    expect(UserRepository.findOne).toHaveBeenCalledWith({
      resetPasswordToken: token,
      resetPasswordExpires: { $gt: 1737061023000 },
    });
    expect(KeycloakService.getAdminAccessToken).not.toHaveBeenCalled();
  });

  it('should reset password successfully for a valid user', async () => {
    const mockUser = {
      keycloakId: '1234',
      email: 'user@example.com',
      resetPasswordToken: 'valid-token',
      resetPasswordExpires: Date.now() + 3600 * 1000,
      save: jest.fn(),
    };

    UserRepository.findOne.mockResolvedValue(mockUser);
    KeycloakService.getAdminAccessToken.mockResolvedValue('admin-token');
    KeycloakService.updatePassword.mockResolvedValue();

    const token = 'valid-token';
    const newPassword = 'newPassword123';

    const result = await confirmPasswordReset(token, newPassword);

    expect(UserRepository.findOne).toHaveBeenCalledWith({
      resetPasswordToken: token,
      resetPasswordExpires: { $gt: Date.now() },
    });
    expect(KeycloakService.getAdminAccessToken).toHaveBeenCalled();
    expect(KeycloakService.updatePassword).toHaveBeenCalledWith(
      mockUser.keycloakId,
      newPassword,
      'admin-token'
    );
    expect(mockUser.save).toHaveBeenCalled();
    expect(result).toEqual({ message: 'Password reset successfully' });
  });

  it('should handle errors during password reset', async () => {
    UserRepository.findOne.mockRejectedValue(new Error('Database error'));

    const token = 'some-token';
    const newPassword = 'newPassword123';

    await expect(confirmPasswordReset(token, newPassword)).rejects.toThrow(GeneralInternalServerError);

    expect(UserRepository.findOne).toHaveBeenCalledWith({
      resetPasswordToken: token,
      resetPasswordExpires: { $gt: 1737061023000 },
    });
    expect(KeycloakService.getAdminAccessToken).not.toHaveBeenCalled();
    expect(KeycloakService.updatePassword).not.toHaveBeenCalled();
  });

  it('should log and rethrow PasswordResetUserNotFoundError', async () => {
    UserRepository.findOne.mockResolvedValue(null);

    const token = 'invalid-token';
    const newPassword = 'newPassword123';

    await expect(confirmPasswordReset(token, newPassword)).rejects.toThrow(PasswordResetUserNotFoundError);

    expect(UserRepository.findOne).toHaveBeenCalledWith({
      resetPasswordToken: token,
      resetPasswordExpires: { $gt: Date.now() },
    });
  });
});
