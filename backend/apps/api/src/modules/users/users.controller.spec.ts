import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';

describe('UsersController (integration)', () => {
  let app: INestApplication;
  const usersService = {
    findAll: jest.fn(),
    findOne: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
    assignRoles: jest.fn(),
    removeRole: jest.fn(),
  };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      controllers: [UsersController],
      providers: [{ provide: UsersService, useValue: usersService }],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue({ canActivate: jest.fn(() => true) })
      .overrideGuard(RolesGuard)
      .useValue({ canActivate: jest.fn(() => true) })
      .compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('GET /users', () => {
    it('should return users list', () => {
      const users = [{ id: '1', email: 'a@b.com' }];
      usersService.findAll.mockResolvedValue(users);

      return request(app.getHttpServer())
        .get('/users')
        .expect(200)
        .expect((res) => {
          expect(res.body).toEqual(users);
        });
    });
  });

  describe('GET /users/:id', () => {
    it('should return a user', () => {
      const user = { id: '1', email: 'a@b.com' };
      usersService.findOne.mockResolvedValue(user);

      return request(app.getHttpServer())
        .get('/users/1')
        .expect(200)
        .expect((res) => {
          expect(res.body.email).toBe('a@b.com');
        });
    });
  });

  describe('POST /users', () => {
    it('should create a user', () => {
      const dto = { email: 'new@b.com', password: 'Pass@1234', firstName: 'New', lastName: 'User' };
      usersService.create.mockResolvedValue({ id: '2', ...dto });

      return request(app.getHttpServer())
        .post('/users')
        .send(dto)
        .expect(201)
        .expect((res) => {
          expect(res.body.email).toBe('new@b.com');
        });
    });
  });

  describe('DELETE /users/:id', () => {
    it('should delete a user', () => {
      usersService.remove.mockResolvedValue({ deleted: true });

      return request(app.getHttpServer())
        .delete('/users/1')
        .expect(200);
    });
  });
});
