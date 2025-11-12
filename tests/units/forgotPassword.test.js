const AuthService = require('../../services/AuthService');
const UserRepository = require('../../repositories/UserRepository');
const emailService = require('../../services/emailService');
const logger = require('../../logger');
const crypto = require('crypto');
const PasswordResetUserNotFoundError = require('../../exceptions/PasswordResetUserNotFoundError');
const GeneralInternalServerError = require('../../exceptions/GeneralInternalServerError');
const AuthMissingFieldError = require('../../exceptions/AuthMissingFieldError');

jest.mock('../../repositories/UserRepository');
jest.mock('../../services/emailService', () => ({
  sendMailForgotPassword: jest.fn(),
}));
jest.mock('../../logger', () => ({
  info: jest.fn(),
  warn: jest.fn(),
  error: jest.fn(),
}));
jest.mock('crypto', () => {
  const actualCrypto = jest.requireActual('crypto');
  return {
    ...actualCrypto,
    randomBytes: jest.fn(),
  };
});
describe('AuthService - requestPasswordReset', () => {
    beforeEach(() => {
      process.env.FORGOT_PASSWORD_LINK = 'http://example.com/reset-forgot';
      const mockBuffer = {
        toString: jest.fn().mockReturnValue('mock-token'),
      };
      crypto.randomBytes.mockReturnValue(mockBuffer);
    });
  
    afterEach(() => {
      jest.clearAllMocks();
    });
  
    it('should throw an error if email format is invalid', async () => {
      const invalidEmail = 'invalid-email';

      await expect(AuthService.requestPasswordReset(invalidEmail)).rejects.toThrow(
        AuthMissingFieldError
      );
      expect(UserRepository.getUserByEmail).not.toHaveBeenCalled();
    });

    it('should throw an error if user is not found', async () => {
      UserRepository.getUserByEmail.mockResolvedValue(null);

      const email = 'nonexistent@example.com';

      await expect(AuthService.requestPasswordReset(email)).rejects.toThrow(PasswordResetUserNotFoundError);
      expect(UserRepository.getUserByEmail).toHaveBeenCalledWith(email.toLowerCase());
    });
  
    it('should successfully send a password reset email', async () => {
        const mockUser = {
          name: 'John Doe',
          email: 'user@example.com',
          save: jest.fn().mockResolvedValue(),
        };

        UserRepository.getUserByEmail.mockResolvedValue(mockUser);
        emailService.sendMailForgotPassword.mockResolvedValue();
      
        const result = await AuthService.requestPasswordReset(mockUser.email);
      
        expect(UserRepository.getUserByEmail).toHaveBeenCalledWith(mockUser.email.toLowerCase());
        expect(mockUser.save).toHaveBeenCalled();
        expect(mockUser.resetPasswordToken).toBe('mock-token');
        expect(typeof mockUser.resetPasswordExpires).toBe('number');
        
        expect(emailService.sendMailForgotPassword).toHaveBeenCalledWith(
            expect.objectContaining({
              name: mockUser.name,
              email: mockUser.email,
              resetLink: expect.stringContaining(process.env.FORGOT_PASSWORD_LINK),
              currentYear: expect.any(Number),
            })
          );
          
      
        expect(logger.info).toHaveBeenCalledWith(`Password reset requested for user: ${mockUser.email}`);
        expect(result).toEqual({ message: 'Password reset email sent.' });
      });
      ;
      
  
    it('should handle unexpected errors', async () => {
      UserRepository.getUserByEmail.mockRejectedValue(new Error('Unexpected error'));

      const email = 'user@example.com';

      await expect(AuthService.requestPasswordReset(email)).rejects.toThrow(GeneralInternalServerError);
      expect(logger.error).toHaveBeenCalledWith(
        'Error during password reset request:',
        expect.any(Error)
      );
    });
  });
