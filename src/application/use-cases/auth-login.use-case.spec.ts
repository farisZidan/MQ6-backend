import { AuthLoginUseCase } from './auth-login.use-case';
import { AUTH_SERVICE_TOKEN } from '../ports/auth.service.port';
import type { IAuthService } from '../ports/auth.service.port';
import { Admin } from '../../domain/entities/admin.entity';
import { InvalidCredentialsError } from '../../domain/errors/invalid-credentials.error';

describe('AuthLoginUseCase', () => {
  it('returns a token for valid credentials', async () => {
    const admin = new Admin('1', 'admin', 'hash');
    const authService: jest.Mocked<IAuthService> = {
      validateCredentials: jest.fn().mockResolvedValue(admin),
      generateToken: jest.fn().mockResolvedValue('jwt-token'),
    };
    const useCase = new AuthLoginUseCase(authService);

    await expect(useCase.execute('admin', 'password')).resolves.toEqual({
      accessToken: 'jwt-token',
    });
  });

  it('rejects invalid credentials', async () => {
    const authService: jest.Mocked<IAuthService> = {
      validateCredentials: jest.fn().mockResolvedValue(null),
      generateToken: jest.fn(),
    };
    const useCase = new AuthLoginUseCase(authService);

    await expect(useCase.execute('admin', 'wrong')).rejects.toBeInstanceOf(
      InvalidCredentialsError,
    );
  });
});
