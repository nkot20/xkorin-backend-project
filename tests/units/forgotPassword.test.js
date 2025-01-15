const AuthService = require('../../services/AuthService');
const UserRepository = require('../../repositories/UserRepository');
const emailService = require('../../services/emailService');
const logger = require('../../logger');
const crypto = require('crypto');
const path = require('path');
const PasswordResetUserNotFoundError = require('../../exceptions/PasswordResetUserNotFoundError');
const GeneralInternalServerError = require('../../exceptions/GeneralInternalServerError');
const Helper = require('../../common/Helper');

jest.mock('../../repositories/UserRepository');
jest.mock('../../services/emailService', () => ({
  sendMailForgotPassword: jest.fn(),
}));
jest.mock('../../logger', () => ({
  info: jest.fn(),
  warn: jest.fn(),
  error: jest.fn(),
}));
jest.mock('crypto', () => ({
  randomUUID: jest.fn(),
}));
jest.mock('../../common/Helper', () => ({
  imageToBase64: jest.fn(),
}));
describe('AuthService - requestPasswordReset', () => {
    beforeEach(() => {
      process.env.FORGOT_PASSWORD_LINK = 'http://example.com/reset-forgot';
      crypto.randomUUID.mockReturnValue('mock-token'); // Mock constant
    });
  
    afterEach(() => {
      jest.clearAllMocks();
    });
  
    it('should throw an error if user is not found', async () => {
      UserRepository.getUserByEmail.mockResolvedValue(null);
  
      const email = 'nonexistent@example.com';
  
      await expect(AuthService.requestPasswordReset(email)).rejects.toThrow(GeneralInternalServerError);
expect(UserRepository.getUserByEmail).toHaveBeenCalledWith(email.toLowerCase());
expect(logger.error).toHaveBeenCalledWith('Error during password reset request:', 'No account is associated with this email.');

    });
  
    it('should successfully send a password reset email', async () => {
        const mockUser = {
          name: 'John Doe',
          email: 'user@example.com',
          save: jest.fn().mockResolvedValue(),
        };
        const mockBase64Logo = 'mock-base64-image';
      
        UserRepository.getUserByEmail.mockResolvedValue(mockUser);
        Helper.imageToBase64.mockResolvedValue(mockBase64Logo);
        emailService.sendMailForgotPassword.mockResolvedValue();
      
        const result = await AuthService.requestPasswordReset(mockUser.email);
      
        expect(UserRepository.getUserByEmail).toHaveBeenCalledWith(mockUser.email.toLowerCase());
        expect(mockUser.save).toHaveBeenCalled();
        
        // Vérification plus flexible grâce à expect.objectContaining
        expect(emailService.sendMailForgotPassword).toHaveBeenCalledWith(
            expect.objectContaining({
              name: mockUser.name,
              email: mockUser.email,
              resetLink: expect.stringContaining(process.env.FORGOT_PASSWORD_LINK),
              logoXkorin: mockBase64Logo,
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
        expect.any(String)
      );
    });
  });