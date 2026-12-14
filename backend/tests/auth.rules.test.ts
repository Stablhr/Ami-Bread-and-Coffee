import express from 'express';
import request from 'supertest';
import {authService} from '../api/services/auth.service';
import {authLimiter, loginLimiter} from '../api/middleware/rateLimit';
import {refreshSessionRepository} from '../api/repositories/refreshSession.repository';
import {userRepository} from '../api/repositories/user.repository';
import {emailService} from '../api/services/email.service';

jest.mock('../api/repositories/refreshSession.repository', () => ({
  refreshSessionRepository: {revokeAllForUser: jest.fn()}
}));

jest.mock('../api/repositories/user.repository', () => ({
  userRepository: {
    findByEmail: jest.fn(),
    create: jest.fn(),
    updatePassword: jest.fn(),
    clearResetCode: jest.fn()
  }
}));

jest.mock('../api/services/email.service', () => ({
  emailService: {sendEmail: jest.fn()}
}));

jest.mock('../api/logging/logger', () => ({logger: {error: jest.fn()}}));

const users = jest.mocked(userRepository);
const sessions = jest.mocked(refreshSessionRepository);
const email = jest.mocked(emailService);

const newCustomer = {
  firstName: 'Ana',
  lastName: 'Cruz',
  email: 'ana@example.com',
  password: 'Secret123!',
  phone: '09171234567',
  address: {street: '1 Main', barangay: 'San Agustin', city: 'Trece Martires', province: 'Cavite', landmark: ''}
};

function resetUser(code: string, minutesLeft: number) {
  return {
    id: 'user-1',
    resetCode: code,
    resetExpiry: new Date(Date.now() + minutesLeft * 60 * 1000)
  };
}

beforeEach(() => jest.clearAllMocks());

describe('register', () => {
  it('still succeeds when the verification email fails, so the customer can press Resend', async () => {
    users.findByEmail.mockResolvedValue(null as never);
    users.create.mockResolvedValue({id: 'user-1', email: newCustomer.email} as never);
    email.sendEmail.mockRejectedValue(new Error('SMTP down'));

    await expect(authService.register(newCustomer)).resolves.toEqual({id: 'user-1', email: newCustomer.email});
  });

  it('sends a 6-digit code', async () => {
    users.findByEmail.mockResolvedValue(null as never);
    users.create.mockResolvedValue({id: 'user-1', email: newCustomer.email} as never);

    await authService.register(newCustomer);

    expect(users.create.mock.calls[0][0].verificationCode).toMatch(/^\d{6}$/);
  });
});

describe('resetPassword', () => {
  it('rejects a wrong code and changes nothing', async () => {
    users.findByEmail.mockResolvedValue(resetUser('123456', 5) as never);

    await expect(authService.resetPassword('ana@example.com', '000000', 'NewSecret1!')).rejects.toThrow();
    expect(users.updatePassword).not.toHaveBeenCalled();
  });

  it('rejects an expired code', async () => {
    users.findByEmail.mockResolvedValue(resetUser('123456', -1) as never);

    await expect(authService.resetPassword('ana@example.com', '123456', 'NewSecret1!')).rejects.toThrow();
    expect(users.updatePassword).not.toHaveBeenCalled();
  });

  it('signs the account out everywhere after a successful reset', async () => {
    users.findByEmail.mockResolvedValue(resetUser('123456', 5) as never);

    await authService.resetPassword('ana@example.com', '123456', 'NewSecret1!');

    expect(users.updatePassword).toHaveBeenCalledWith('user-1', expect.any(String));
    expect(sessions.revokeAllForUser).toHaveBeenCalledWith('user-1', 'user');
  });
});

describe('auth rate limits', () => {
  it('counts each auth route on its own', async () => {
    const app = express();
    app.post('/register', authLimiter(), (_req, res) => res.sendStatus(200));
    app.post('/verify', authLimiter(), (_req, res) => res.sendStatus(200));

    for (let i = 0; i < 5; i++) await request(app).post('/register').expect(200);
    await request(app).post('/register').expect(429);
    await request(app).post('/verify').expect(200);
  });

  it('does not count successful logins', async () => {
    let ok = true;
    const app = express();
    app.post('/login', loginLimiter, (_req, res) => res.sendStatus(ok ? 200 : 401));

    for (let i = 0; i < 12; i++) await request(app).post('/login').expect(200);
    ok = false;
    for (let i = 0; i < 10; i++) await request(app).post('/login').expect(401);
    await request(app).post('/login').expect(429);
  });
});
