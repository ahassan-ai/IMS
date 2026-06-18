import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import request from 'supertest';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { ResponseEnvelopeInterceptor } from '../../common/interceptors/response-envelope.interceptor';
import { GlobalExceptionFilter } from '../../common/filters/global-exception.filter';
import { CorrelationIdMiddleware } from '../../common/middleware/correlation-id.middleware';

describe('AuthController (integration)', () => {
  let app: INestApplication;
  const authService = {
    login: jest.fn(),
    register: jest.fn(),
    refreshToken: jest.fn(),
    getProfile: jest.fn(),
    updateProfile: jest.fn(),
  };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [{ provide: AuthService, useValue: authService }],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue({ canActivate: jest.fn((ctx) => true) })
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
      authService.getProfile.mockResolvedValue(profile);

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
