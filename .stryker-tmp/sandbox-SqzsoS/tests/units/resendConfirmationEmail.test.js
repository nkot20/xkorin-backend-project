// @ts-nocheck
const User = require('../../models/User');
const logger = require('../../logger');
const Helper = require('../../common/Helper');
const KeycloakService = require('../../services/keycloakService');
const emailService = require('../../services/emailService');
const { UserNotFoundError } = require('../../exceptions/UserNotFoundError');
const { resendConfirmationEmail } = require('../../services/AuthService');
const path = require('path'); 
jest.mock('../../models/User');
jest.mock('../../logger', () => ({
  warn: jest.fn(),
  error: jest.fn(),
}));
jest.mock('../../common/Helper', () => ({
  imageToBase64: jest.fn(),
}));
jest.mock('../../services/keycloakService', () => ({
  getUserAccessTokenById: jest.fn(),
}));
jest.mock('../../services/emailService', () => ({
  sendMailForValidateEmail: jest.fn(),
}));


describe('resendConfirmationEmail', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should resend confirmation email successfully', async () => {
    const mockUser = {
      keycloakId: '1234',
      email: 'test@example.com',
      name: 'Test User',
      isValided: false,
      save: jest.fn(),
    };

    const mockUpdatedUser = {
      ...mockUser,
      validationToken: 'new-validation-token',
      validationExpirationToken: new Date(Date.now() + 3600000),
    };

    const mockImageBase64 = 'base64string';
    const mockToken = 'new-validation-token';

    User.findOne
      .mockResolvedValueOnce(mockUser) // Initial find
      .mockResolvedValueOnce(mockUpdatedUser); // Updated user

    Helper.imageToBase64.mockResolvedValue(mockImageBase64);
    KeycloakService.getUserAccessTokenById.mockResolvedValue(mockToken);
    emailService.sendMailForValidateEmail.mockResolvedValue();

    const email = 'test@example.com';

    await resendConfirmationEmail(email);

    expect(User.findOne).toHaveBeenCalledWith({ email: email.toLowerCase() });
    expect(Helper.imageToBase64).toHaveBeenCalledWith(
      expect.stringContaining(path.normalize('public/logos/xkorin.PNG')) // Utilise `path.normalize` pour gérer les différences de chemin
    );
    expect(KeycloakService.getUserAccessTokenById).toHaveBeenCalledWith(mockUser.keycloakId);
    expect(mockUser.save).toHaveBeenCalled();
    expect(emailService.sendMailForValidateEmail).toHaveBeenCalledWith({
      name: mockUpdatedUser.name,
      email: mockUpdatedUser.email,
      validLink: `${process.env.RECONFIRM_ACCOUNT_LINK}/${mockToken}`,
      logoXkorin: mockImageBase64,
    });
  });

  it('should log an error if an exception occurs', async () => {
    User.findOne.mockRejectedValue(new Error('Database error'));

    const email = 'test@example.com';

    await resendConfirmationEmail(email);

    expect(logger.error).toHaveBeenCalledWith(
      'Error during resendConfirmation',
      expect.any(Error)
    );
  });
});