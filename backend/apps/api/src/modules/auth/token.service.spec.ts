import { Test, TestingModule } from '@nestjs/testing';
import { UnauthorizedException } from '@nestjs/common';
import { getRepositoryToken } from '@nestjs/typeorm';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { Repository } from 'typeorm';
import { TokenService } from './token.service';
import { User } from '../users/entities/user.entity';

describe('TokenService', () => {
  let service: TokenService;
  let userRepository: jest.Mocked<Repository<User>>;
  let jwtService: jest.Mocked<JwtService>;

  const mockUser = {
    id: 'user-1',
    email: 'test@example.com',
    firstName: 'Test',
    lastName: 'User',
    departmentId: 'dept-1',
    siteId: 'site-1',
    isActive: true,
    roles: [
      {
        id: 'role-1',
        name: 'Admin',
        slug: 'admin',
        description: 'Admin role',
        isSystem: true,
        permissions: [
          { id: 'perm-1', name: 'read:users', slug: 'read-users', module: 'users', action: 'read' },
        ],
      },
    ],
  } as unknown as User;

  beforeEach(async () => {
    const userRepoMock = {
      findOne: jest.fn(),
    } as unknown as jest.Mocked<Repository<User>>;

    const jwtMock = {
      sign: jest.fn().mockReturnValue('mock-token'),
      verify: jest.fn(),
    } as unknown as jest.Mocked<JwtService>;

    process.env.JWT_EXPIRES_IN = '1d';
    process.env.JWT_REFRESH_EXPIRES_IN = '7d';

    const configMock = { get: jest.fn((key: string, defaultVal?: string) => process.env[key] || defaultVal) };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TokenService,
        { provide: getRepositoryToken(User), useValue: userRepoMock },
        { provide: JwtService, useValue: jwtMock },
        { provide: ConfigService, useValue: configMock },
      ],
    }).compile();

    service = module.get<TokenService>(TokenService);
    userRepository = module.get(getRepositoryToken(User));
    jwtService = module.get(JwtService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('generateTokens', () => {
    it('should generate access and refresh tokens', () => {
      const result = service.generateTokens(mockUser);

      expect(result.accessToken).toBe('mock-token');
      expect(result.refreshToken).toBe('mock-token');
      expect(jwtService.sign).toHaveBeenCalledTimes(2);
      expect(result.user.email).toBe('test@example.com');
      expect(result.user.roles).toHaveLength(1);
      expect(result.user.permissions).toHaveLength(1);
    });

    it('should handle user with no roles', () => {
      const userNoRoles = { ...mockUser, roles: [] } as unknown as User;
      const result = service.generateTokens(userNoRoles);

      expect(result.user.roles).toHaveLength(0);
      expect(result.user.permissions).toHaveLength(0);
    });
  });

  describe('refreshToken', () => {
    it('should return new tokens for valid refresh token', async () => {
      jwtService.verify.mockReturnValue({ sub: 'user-1', email: 'test@example.com' });
      userRepository.findOne.mockResolvedValue(mockUser);

      const result = await service.refreshToken('valid-refresh-token');

      expect(result.accessToken).toBeDefined();
      expect(result.refreshToken).toBeDefined();
      expect(jwtService.verify).toHaveBeenCalledWith('valid-refresh-token');
    });

    it('should throw UnauthorizedException for inactive user', async () => {
      jwtService.verify.mockReturnValue({ sub: 'user-1' });
      userRepository.findOne.mockResolvedValue({ ...mockUser, isActive: false } as User);

      await expect(service.refreshToken('token')).rejects.toThrow(UnauthorizedException);
    });

    it('should throw UnauthorizedException for invalid token', async () => {
      jwtService.verify.mockImplementation(() => { throw new Error('jwt expired'); });

      await expect(service.refreshToken('expired-token')).rejects.toThrow(UnauthorizedException);
    });
  });
});
