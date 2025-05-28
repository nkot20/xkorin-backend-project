// @ts-nocheck
const AuthController = require('../../controllers/auth/auth.controller');
const authService = require('../../services/AuthService');
const userRepository = require('../../repositories/UserRepository');
const KeycloakService = require('../../services/keycloakService');
const AuthInvalidCredentialsError = require('../../exceptions/AuthInvalidCredentialsError');
const AuthInvalidTokenError = require('../../exceptions/AuthInvalidTokenError');
const UserNotFoundError = require('../../exceptions/UserNotFoundError');

jest.mock('../../services/AuthService', () => ({
  resetPassword: jest.fn(),
  isTokenValid: jest.fn(),
}));
jest.mock('../../repositories/UserRepository', () => ({
  getUserByEmail: jest.fn(),
}));
jest.mock('../../services/KeycloakService', () => ({
  sendResetPasswordEmail: jest.fn(),
}));

describe('AuthController', () => {
    let req, res, next;

    beforeEach(() => {
        req = { body: {}, headers: {}, lang: 'en' };
        res = {
            status: jest.fn().mockReturnThis(),
            json: jest.fn(),
        };
        next = jest.fn();
        jest.clearAllMocks();
    });

    // describe('forgotPassword', () => {
    //     it('should send reset password email successfully', async () => {
    //         const mockEmail = 'user@example.com';
    //         req.body.email = mockEmail;
    //         const mockUser = { email: mockEmail, keycloakId: 'kc12345' };

    //         userRepository.getUserByEmail.mockResolvedValue(mockUser);
    //         KeycloakService.sendResetPasswordEmail.mockResolvedValue();

    //         await AuthController.forgotPassword(req, res, next);

    //         expect(userRepository.getUserByEmail).toHaveBeenCalledWith(mockEmail);
    //         expect(KeycloakService.sendResetPasswordEmail).toHaveBeenCalledWith(mockUser.keycloakId);
    //         expect(res.status).toHaveBeenCalledWith(200);
    //         expect(res.json).toHaveBeenCalledWith({ message: 'Reset password email sent successfully.' });
    //     });
    // });

    describe('resetPassword', () => {
        it('should reset password successfully', async () => {
            const mockEmail = 'user@example.com';
            const mockOldPassword = 'oldPassword123';
            const mockNewPassword = 'newPassword456';
            req.body = { email: mockEmail, oldPassword: mockOldPassword, newPassword: mockNewPassword };
            const mockResponse = { message: 'Password reset successfully' };

            authService.resetPassword.mockResolvedValue(mockResponse);

            await AuthController.resetPassword(req, res);

            expect(authService.resetPassword).toHaveBeenCalledWith(mockEmail, mockOldPassword, mockNewPassword);
            expect(res.status).toHaveBeenCalledWith(200);
            expect(res.json).toHaveBeenCalledWith(mockResponse);
        });
    });

    describe('isTokenValid', () => {
        it('should validate the token and return user information successfully', async () => {
            const mockToken = 'validAccessToken123';
            req.headers['x-access-token'] = mockToken;
            const mockUser = { _id: 'user123', email: 'user@example.com', role: ['user'] };

            authService.isTokenValid.mockResolvedValue(mockUser);

            await AuthController.isTokenValid(req, res);

            expect(authService.isTokenValid).toHaveBeenCalledWith(mockToken);
            expect(res.status).toHaveBeenCalledWith(200);
            expect(res.json).toHaveBeenCalledWith({
                message: 'Token is valid',
                user: mockUser,
            });
        });
    });
});
