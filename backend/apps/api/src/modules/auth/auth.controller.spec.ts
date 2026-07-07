jest.mock('jwks-rsa', () => ({
  JwksClient: jest.fn().mockReturnValue({
    getSigningKey: jest.fn(),
    getKeys: jest.fn(),
  }),
}));

import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Reflector } from '@nestjs/core';
import request from 'supertest';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { TokenService } from './token.service';
import { ProfileService } from './profile.service';
import { SsoService } from './sso.service';
import { CsrfService } from '../../common/csrf/csrf.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { ResponseEnvelopeInterceptor } from '../../common/interceptors/response-envelope.interceptor';
import { GlobalExceptionFilter } from '../../common/filters/global-exception.filter';
import { CorrelationIdMiddleware } from '../../common/middleware/correlation-id.middleware';

describe('AuthController (integration)', () => {
  let app: INestApplication;
  const authService = {
    login: jest.fn(),
    register: jest.fn(),
    refreshToken: jest.fn(),
  };

  const tokenService = {
    generateTokens: jest.fn(),
    refreshToken: jest.fn(),
  };

  const profileService = {
    getProfile: jest.fn(),
    updateProfile: jest.fn(),
  };

  const ssoService = {
    ssoLdapLogin: jest.fn(),
    ssoAzureAdLogin: jest.fn(),
    getSsoConfig: jest.fn(),
    setSsoConfig: jest.fn(),
  };

  const csrfService = {
    generateToken: jest.fn().mockReturnValue('mock-csrf-token'),
    validateToken: jest.fn().mockReturnValue(true),
  };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [
        { provide: AuthService, useValue: authService },
        { provide: TokenService, useValue: tokenService },
        { provide: ProfileService, useValue: profileService },
        { provide: SsoService, useValue: ssoService },
        { provide: CsrfService, useValue: csrfService },
        { provide: ConfigService, useValue: { get: jest.fn((key: string, defaultVal?: string) => process.env[key] || defaultVal) } },
      ],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue({ canActivate: jest.fn((ctx) => true) })
      .overrideGuard(PermissionsGuard)
      .useValue({ canActivate: () => true })
      .compile();

    app = moduleFixture.createNestApplication();
    app.use(new CorrelationIdMiddleware().use.bind(new CorrelationIdMiddleware()));
    app.useGlobalPipes(new ValidationPipe({ transform: true, whitelist: true }));
    app.useGlobalInterceptors(new ResponseEnvelopeInterceptor(app.get(Reflector)));
    app.useGlobalFilters(new GlobalExceptionFilter());
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('POST /auth/register', () => {
    it('should register and return tokens in envelope', () => {
      const result = { accessToken: 'at', refreshToken: 'rt', user: { id: '1', email: 'a@b.com' } };
      authService.register.mockResolvedValue(result);

      return request(app.getHttpServer())
        .post('/auth/register')
        .send({ email: 'a@b.com', password: 'Pass@1234', firstName: 'A', lastName: 'B' })
        .expect(201)
        .expect((res) => {
          expect(res.body.success).toBe(true);
          expect(res.body.data.accessToken).toBe('at');
        });
    });

    it('should propagate service errors in envelope', () => {
      authService.register.mockRejectedValue(new Error('Service error'));

      return request(app.getHttpServer())
        .post('/auth/register')
        .send({ email: 'dup@b.com', password: 'Pass@1234', firstName: 'A', lastName: 'B' })
        .expect(500)
        .expect((res) => {
          expect(res.body.success).toBe(false);
          expect(res.body.data).toBeNull();
          expect(res.body.message).toBe('Internal server error');
        });
    });
  });

  describe('POST /auth/login', () => {
    it('should login and return tokens in envelope', () => {
      const result = { accessToken: 'at', refreshToken: 'rt', user: { id: '1', email: 'a@b.com' } };
      authService.login.mockResolvedValue(result);

      return request(app.getHttpServer())
        .post('/auth/login')
        .send({ email: 'a@b.com', password: 'Pass@1234' })
        .expect(201)
        .expect((res) => {
          expect(res.body.success).toBe(true);
          expect(res.body.data.accessToken).toBe('at');
        });
    });
  });

  describe('GET /auth/profile', () => {
    it('should return profile in envelope', () => {
      const profile = { id: '1', email: 'a@b.com', firstName: 'A', lastName: 'B' };
      profileService.getProfile.mockResolvedValue(profile);

      return request(app.getHttpServer())
        .get('/auth/profile')
        .expect(200)
        .expect((res) => {
          expect(res.body.success).toBe(true);
          expect(res.body.data.email).toBe('a@b.com');
        });
    });
  });
});
