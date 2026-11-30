import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from './auth.service';
import { JwtAuthService } from './jwt/jwt_auth.service';
import appConfig from '../../config/app.config';

describe('AuthService', () => {
  let service: AuthService;
  const res = { cookie: jest.fn(), redirect: jest.fn() };
  const user = { id: '1', email: 'a@b.c', userType: 'USER' };

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [AuthService],
    })
      .useMocker((token) => {
        if (token === JwtAuthService) {
          return {
            generateTokens: () => ({ refreshToken: 'r', accessToken: 'a' }),
          };
        }
        if (token === appConfig.KEY) {
          return { frontend_origin: 'http://front.test' };
        }
        return { refresh_ttl: 10 };
      })
      .compile();

    service = module.get<AuthService>(AuthService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('redirects Google sign-in started from SSR pages to the cabinet', async () => {
    await service.googleCallback(
      { user, query: { state: 'web' } } as any,
      res as any,
    );
    expect(res.cookie).toHaveBeenCalled();
    expect(res.redirect).toHaveBeenCalledWith('/cabinet');
  });

  it('redirects Google sign-in started from the frontend back to the frontend', async () => {
    await service.googleCallback(
      { user, query: { state: 'frontend' } } as any,
      res as any,
    );
    expect(res.redirect).toHaveBeenCalledWith(
      'http://front.test/auth/google/callback',
    );
  });

  it('ignores unknown state values', async () => {
    await service.googleCallback(
      { user, query: { state: 'http://evil.test' } } as any,
      res as any,
    );
    expect(res.redirect).toHaveBeenCalledWith('/cabinet');
  });
});
