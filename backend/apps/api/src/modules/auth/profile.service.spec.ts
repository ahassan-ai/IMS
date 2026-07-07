import { Test, TestingModule } from '@nestjs/testing';
import { UnauthorizedException } from '@nestjs/common';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ProfileService } from './profile.service';
import { User } from '../users/entities/user.entity';

describe('ProfileService', () => {
  let service: ProfileService;
  let userRepository: jest.Mocked<Repository<User>>;

  const mockUser = {
    id: 'user-1',
    email: 'test@example.com',
    firstName: 'Test',
    lastName: 'User',
    jobTitle: 'Engineer',
    phone: '+123456789',
    avatarUrl: null,
    departmentId: 'dept-1',
    department: { id: 'dept-1', name: 'Engineering', code: 'ENG' },
    siteId: 'site-1',
    site: { id: 'site-1', name: 'Main', code: 'MAIN' },
    isActive: true,
    lastLogin: new Date(),
    createdAt: new Date(),
    updatedAt: new Date(),
    emailNotifications: true,
    smsNotifications: false,
    whatsappNotifications: true,
    auditReminders: true,
    ncrAlerts: false,
    capaUpdates: true,
    documentApprovals: true,
    roles: [
      {
        id: 'role-1',
        name: 'Admin',
        slug: 'admin',
        description: 'Admin role',
        isSystem: true,
      },
    ],
  } as unknown as User;

  beforeEach(async () => {
    const userRepoMock = {
      findOne: jest.fn(),
      query: jest.fn(),
    } as unknown as jest.Mocked<Repository<User>>;

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProfileService,
        { provide: getRepositoryToken(User), useValue: userRepoMock },
      ],
    }).compile();

    service = module.get<ProfileService>(ProfileService);
    userRepository = module.get(getRepositoryToken(User));
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('getProfile', () => {
    it('should return user profile', async () => {
      userRepository.findOne.mockResolvedValue(mockUser);

      const result = await service.getProfile('user-1');

      expect(result.email).toBe('test@example.com');
      expect(result.firstName).toBe('Test');
      expect(result.roles).toHaveLength(1);
      expect(result.department).toEqual({ id: 'dept-1', name: 'Engineering', code: 'ENG' });
    });

    it('should throw for non-existent user', async () => {
      userRepository.findOne.mockResolvedValue(null);

      await expect(service.getProfile('nonexistent')).rejects.toThrow(UnauthorizedException);
    });
  });

  describe('updateProfile', () => {
    it('should update basic fields', async () => {
      userRepository.findOne.mockResolvedValue(mockUser);
      userRepository.query.mockResolvedValue([]);

      await service.updateProfile('user-1', { firstName: 'Updated' });

      expect(userRepository.query).toHaveBeenCalled();
    });

    it('should update password', async () => {
      userRepository.findOne.mockResolvedValue(mockUser);
      userRepository.query.mockResolvedValue([]);

      await service.updateProfile('user-1', { firstName: 'Updated', password: 'NewPass@123' });

      expect(userRepository.query).toHaveBeenCalledTimes(2);
    });

    it('should throw for non-existent user', async () => {
      userRepository.findOne.mockResolvedValue(null);

      await expect(service.updateProfile('nonexistent', { firstName: 'X' })).rejects.toThrow(UnauthorizedException);
    });
  });
});
