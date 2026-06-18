import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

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
    app.useGlobalPipes(new ValidationPipe({ transform: true, whitelist: true }));
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('POST /auth/register', () => {
    it('should register and return tokens', () => {
      const result = { accessToken: 'at', refreshToken: 'rt', user: { id: '1', email: 'a@b.com' } };
      authService.register.mockResolvedValue(result);

      return request(app.getHttpServer())
        .post('/auth/register')
        .send({ email: 'a@b.com', password: 'Pass@1234', firstName: 'A', lastName: 'B' })
        .expect(201)
        .expect((res) => {
          expect(res.body.accessToken).toBe('at');
        });
    });

    it('should propagate service errors', () => {
      authService.register.mockRejectedValue(new Error('Service error'));

      return request(app.getHttpServer())
        .post('/auth/register')
        .send({ email: 'dup@b.com', password: 'Pass@1234', firstName: 'A', lastName: 'B' })
        .expect(500);
    });
  });

  describe('POST /auth/login', () => {
    it('should login and return tokens', () => {
      const result = { accessToken: 'at', refreshToken: 'rt', user: { id: '1', email: 'a@b.com' } };
      authService.login.mockResolvedValue(result);

      return request(app.getHttpServer())
        .post('/auth/login')
        .send({ email: 'a@b.com', password: 'Pass@1234' })
        .expect(201)
        .expect((res) => {
          expect(res.body.accessToken).toBe('at');
        });
    });
  });

  describe('GET /auth/profile', () => {
    it('should return profile', () => {
      const profile = { id: '1', email: 'a@b.com', firstName: 'A', lastName: 'B' };
      authService.getProfile.mockResolvedValue(profile);

      return request(app.getHttpServer())
        .get('/auth/profile')
        .expect(200)
        .expect((res) => {
          expect(res.body.email).toBe('a@b.com');
        });
    });
  });
});
