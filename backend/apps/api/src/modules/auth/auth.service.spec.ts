import { Test, TestingModule } from '@nestjs/testing';
import { UnauthorizedException } from '@nestjs/common';
import { getRepositoryToken } from '@nestjs/typeorm';
import { JwtService } from '@nestjs/jwt';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { AuthService } from './auth.service';
import { User } from '../users/entities/user.entity';
import { SystemSettingsService } from '../system-settings/system-settings.service';

describe('AuthService', () => {
  let service: AuthService;
  let userRepository: jest.Mocked<Repository<User>>;
  let jwtService: jest.Mocked<JwtService>;
  let settingsService: jest.Mocked<SystemSettingsService>;

  const mockUser = {
    id: 'test-id',
    email: 'admin@ims-system.com',
    passwordHash: bcrypt.hashSync('Password@123', 12),
    firstName: 'Admin',
    lastName: 'User',
    jobTitle: 'System Admin',
    phone: '',
    avatarUrl: null,
    isActive: true,
    lastLogin: null,
    loginAttempts: 0,
    lockedUntil: null as Date | null,
    emailNotifications: true,
    smsNotifications: true,
    whatsappNotifications: true,
    auditReminders: true,
    ncrAlerts: true,
    capaUpdates: true,
    documentApprovals: true,
    roles: [],
    departmentId: null,
    siteId: null,
    createdAt: new Date(),
    updatedAt: new Date(),
  } as unknown as User;

  beforeEach(async () => {
    const userRepoMock = {
      findOne: jest.fn(),
      save: jest.fn().mockImplementation((u) => Promise.resolve(u as User)),
      create: jest.fn(),
    } as unknown as jest.Mocked<Repository<User>>;

    const jwtMock = {
      sign: jest.fn().mockReturnValue('mock-access-token'),
    } as unknown as jest.Mocked<JwtService>;

    const settingsMock = {
      getNumberValue: jest.fn().mockResolvedValue(5),
    } as unknown as jest.Mocked<SystemSettingsService>;

    process.env.JWT_REFRESH_SECRET = 'test-refresh-secret';

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: getRepositoryToken(User), useValue: userRepoMock },
        { provide: JwtService, useValue: jwtMock },
        { provide: SystemSettingsService, useValue: settingsMock },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
    userRepository = module.get(getRepositoryToken(User));
    jwtService = module.get(JwtService);
    settingsService = module.get(SystemSettingsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('login', () => {
    it('should return tokens for valid credentials', async () => {
      userRepository.findOne.mockResolvedValue(mockUser);

      const result = await service.login({
        email: 'admin@ims-system.com',
        password: 'Password@123',
      });

      expect(result.accessToken).toBe('mock-access-token');
      expect(result.refreshToken).toBeDefined();
      expect(result.user.email).toBe('admin@ims-system.com');
      expect(userRepository.save).toHaveBeenCalledWith(
        expect.objectContaining({ loginAttempts: 0, lockedUntil: null }),
      );
    });

    it('should throw UnauthorizedException for non-existent user', async () => {
      userRepository.findOne.mockResolvedValue(null);

      await expect(
        service.login({ email: 'missing@ims.com', password: 'any' }),
      ).rejects.toThrow(UnauthorizedException);
    });

    it('should throw UnauthorizedException for inactive account', async () => {
      userRepository.findOne.mockResolvedValue({ ...mockUser, isActive: false });

      await expect(
        service.login({ email: 'admin@ims-system.com', password: 'Password@123' }),
      ).rejects.toThrow('Account is inactive');
    });

    it('should throw UnauthorizedException for locked account', async () => {
      const lockedUser = {
        ...mockUser,
        lockedUntil: new Date(Date.now() + 15 * 60 * 1000),
      };
      userRepository.findOne.mockResolvedValue(lockedUser);

      await expect(
        service.login({ email: 'admin@ims-system.com', password: 'Password@123' }),
      ).rejects.toThrow('Account is locked');
    });

    it('should increment loginAttempts on wrong password', async () => {
      userRepository.findOne.mockResolvedValue(mockUser);

      await expect(
        service.login({ email: 'admin@ims-system.com', password: 'wrong-password' }),
      ).rejects.toThrow(UnauthorizedException);

      expect(userRepository.save).toHaveBeenCalledWith(
        expect.objectContaining({ loginAttempts: 1 }),
      );
    });
  });
});
