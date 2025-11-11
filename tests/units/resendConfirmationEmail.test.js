const User = require('../../models/User');
const logger = require('../../logger');
const KeycloakService = require('../../services/keycloakService');
const emailService = require('../../services/emailService');
const { UserNotFoundError } = require('../../exceptions/UserNotFoundError');
const { resendConfirmationEmail } = require('../../services/AuthService');

jest.mock('../../models/User');
jest.mock('../../logger', () => ({
  warn: jest.fn(),
  error: jest.fn(),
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

    const mockToken = 'new-validation-token';

    User.findOne
      .mockResolvedValueOnce(mockUser) // Initial find
      .mockResolvedValueOnce(mockUpdatedUser); // Updated user

    KeycloakService.getUserAccessTokenById.mockResolvedValue(mockToken);
    emailService.sendMailForValidateEmail.mockResolvedValue();

    const email = 'test@example.com';

    await resendConfirmationEmail(email);

    expect(User.findOne).toHaveBeenCalledWith({ email: email.toLowerCase() });
    expect(KeycloakService.getUserAccessTokenById).toHaveBeenCalledWith(mockUser.keycloakId);
    expect(mockUser.save).toHaveBeenCalled();
    expect(emailService.sendMailForValidateEmail).toHaveBeenCalledWith({
      name: mockUpdatedUser.name,
      email: mockUpdatedUser.email,
      validLink: `${process.env.CONFIRM_ACCOUNT_LINK}/${mockToken}`,
      currentYear: expect.any(Number),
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