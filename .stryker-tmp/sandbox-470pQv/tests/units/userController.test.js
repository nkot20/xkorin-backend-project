// @ts-nocheck
const UserController = require('../../controllers/user.controller'); // Ajustez le chemin
const userService = require('../../services/UserService'); // Ajustez le chemin
const httpMocks = require('node-mocks-http');
const GeneralInternalServerError = require('../../exceptions/GeneralInternalServerError'); // Importation directe

jest.mock('../../services/UserService');

describe('UserController.updateUser', () => {
    let req, res, next;

    beforeEach(() => {
        req = httpMocks.createRequest({
            method: 'PATCH',
            url: '/update/12345',
            params: { keycloakId: '12345' },
            body: {
                email: 'test@example.com',
                name: 'Test User',
                status: 'Active',
                avatar: 'http://example.com/avatar.png',
                role: ['user'],
                isValided: true,
                alreadyLogin: false,
            },
        });
        res = httpMocks.createResponse();
        next = jest.fn();
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    it('should update user successfully and return 200', async () => {
        const updatedUser = { id: '12345', ...req.body };
        userService.updateUser.mockResolvedValue(updatedUser);

        await UserController.updateUser(req, res, next);

        expect(userService.updateUser).toHaveBeenCalledWith('12345', req.body);
        expect(res.statusCode).toBe(200);
        const data = res._getJSONData();
        expect(data).toEqual({
            message: 'User successfully updated.',
            user: updatedUser,
        });
    });

    it('should handle service errors and call next with error', async () => {
        const error = new GeneralInternalServerError();
        userService.updateUser.mockRejectedValue(error);

        await UserController.updateUser(req, res, next);

        expect(userService.updateUser).toHaveBeenCalledWith('12345', req.body);
        expect(next).toHaveBeenCalledWith(error);
    });
});
