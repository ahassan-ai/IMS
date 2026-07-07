import { Test, TestingModule } from '@nestjs/testing';
import { UnauthorizedException } from '@nestjs/common';
import { getRepositoryToken } from '@nestjs/typeorm';
import { ConfigService } from '@nestjs/config';
import { Repository } from 'typeorm';
import { SsoService } from './sso.service';
import { TokenService } from './token.service';
import { DepartmentsService } from '../departments/departments.service';
import { User } from '../users/entities/user.entity';
import { SystemSetting } from '../system-settings/entities/system-setting.entity';

jest.mock('axios');
jest.mock('jwks-rsa', () => ({
  JwksClient: jest.fn().mockImplementation(() => ({
    getSigningKey: jest.fn().mockResolvedValue({ getPublicKey: () => 'mock-public-key' }),
  })),
}));
jest.mock('jsonwebtoken', () => ({
  decode: jest.fn(),
  verify: jest.fn(),
}));

const mockJwt = jest.requireMock('jsonwebtoken');
const mockAxios = jest.requireMock('axios');

describe('SsoService', () => {
  let service: SsoService;
  let userRepository: jest.Mocked<Repository<User>>;
  let systemSettingRepository: jest.Mocked<Repository<SystemSetting>>;
  let tokenService: jest.Mocked<TokenService>;
  let departmentsService: jest.Mocked<DepartmentsService>;

  const mockUser = {
    id: 'user-1',
    email: 'test@example.com',
    firstName: 'Test',
    lastName: 'User',
    isActive: true,
    roles: [{ id: 'role-1', name: 'Admin', slug: 'admin', permissions: [] }],
  } as unknown as User;

  const mockTokens = { accessToken: 'access-token', refreshToken: 'refresh-token' };

  beforeEach(async () => {
    const userRepoMock = {
      findOne: jest.fn(),
      create: jest.fn(),
      save: jest.fn(),
    } as unknown as jest.Mocked<Repository<User>>;

    const settingRepoMock = {
      findOne: jest.fn(),
      create: jest.fn(),
      save: jest.fn(),
    } as unknown as jest.Mocked<Repository<SystemSetting>>;

    const tokenMock = {
      generateTokens: jest.fn().mockResolvedValue(mockTokens),
    } as unknown as jest.Mocked<TokenService>;

    const deptMock = {
      findByName: jest.fn(),
    } as unknown as jest.Mocked<DepartmentsService>;

    jest.clearAllMocks();

    const configMock = { get: jest.fn((key: string, defaultVal?: string) => process.env[key] || defaultVal || '') };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SsoService,
        { provide: getRepositoryToken(User), useValue: userRepoMock },
        { provide: getRepositoryToken(SystemSetting), useValue: settingRepoMock },
        { provide: TokenService, useValue: tokenMock },
        { provide: DepartmentsService, useValue: deptMock },
        { provide: ConfigService, useValue: configMock },
      ],
    }).compile();

    service = module.get<SsoService>(SsoService);
    userRepository = module.get(getRepositoryToken(User));
    systemSettingRepository = module.get(getRepositoryToken(SystemSetting));
    tokenService = module.get(TokenService);
    departmentsService = module.get(DepartmentsService);
  });

  describe('ssoLdapLogin', () => {
    it('should return tokens for existing active user', async () => {
      userRepository.findOne.mockResolvedValue(mockUser);

      const result = await service.ssoLdapLogin({ email: 'test@example.com', displayName: 'Test User' });

      expect(result).toEqual(mockTokens);
      expect(userRepository.findOne).toHaveBeenCalledWith({
        where: { email: 'test@example.com' },
        relations: { roles: { permissions: true } },
      });
      expect(userRepository.save).toHaveBeenCalled();
      expect(tokenService.generateTokens).toHaveBeenCalledWith(mockUser);
    });

    it('should create user if not found', async () => {
      userRepository.findOne
        .mockResolvedValueOnce(null)
        .mockResolvedValueOnce(mockUser);
      userRepository.create.mockReturnValue(mockUser);

      const result = await service.ssoLdapLogin({ email: 'test@example.com', displayName: 'New User' });

      expect(result).toEqual(mockTokens);
      expect(userRepository.create).toHaveBeenCalled();
      expect(userRepository.save).toHaveBeenCalled();
    });

    it('should create user with department if department found', async () => {
      userRepository.findOne
        .mockResolvedValueOnce(null)
        .mockResolvedValueOnce(mockUser);
      userRepository.create.mockReturnValue(mockUser);
      departmentsService.findByName.mockResolvedValue({ id: 'dept-1', name: 'Engineering' } as any);

      await service.ssoLdapLogin({ email: 'test@example.com', displayName: 'User', department: 'Engineering' });

      expect(userRepository.create).toHaveBeenCalledWith(
        expect.objectContaining({ departmentId: 'dept-1' }),
      );
    });

    it('should throw UnauthorizedException for inactive user', async () => {
      userRepository.findOne.mockResolvedValue({ ...mockUser, isActive: false } as unknown as User);

      await expect(service.ssoLdapLogin({ email: 'inactive@example.com' })).rejects.toThrow(UnauthorizedException);
    });
  });

  describe('ssoAzureAdLogin', () => {
    beforeEach(() => {
      process.env.AZURE_AD_CLIENT_ID = 'mock-client-id';
      process.env.AZURE_AD_CLIENT_SECRET = 'mock-client-secret';
    });

    it('should return tokens for existing user', async () => {
      mockAxios.post.mockResolvedValue({ data: { id_token: 'mock-id-token' } });
      mockJwt.decode.mockReturnValue({ header: { kid: 'mock-kid' }, payload: { email: 'test@example.com' } });
      mockJwt.verify.mockReturnValue({ preferred_username: 'test@example.com', given_name: 'Test', family_name: 'User' });
      userRepository.findOne.mockResolvedValue(mockUser);

      const result = await service.ssoAzureAdLogin('auth-code');

      expect(result).toEqual(mockTokens);
      expect(mockAxios.post).toHaveBeenCalled();
      expect(tokenService.generateTokens).toHaveBeenCalledWith(mockUser);
    });

    it('should create user if not found in Azure AD login', async () => {
      mockAxios.post.mockResolvedValue({ data: { id_token: 'mock-id-token' } });
      mockJwt.decode.mockReturnValue({ header: { kid: 'mock-kid' }, payload: {} });
      mockJwt.verify.mockReturnValue({ preferred_username: 'new@example.com', given_name: 'New', family_name: 'User' });
      userRepository.findOne
        .mockResolvedValueOnce(null)
        .mockResolvedValueOnce(mockUser);
      userRepository.create.mockReturnValue(mockUser);

      const result = await service.ssoAzureAdLogin('auth-code');

      expect(result).toEqual(mockTokens);
      expect(userRepository.create).toHaveBeenCalled();
    });

    it('should throw UnauthorizedException if no id_token', async () => {
      mockAxios.post.mockResolvedValue({ data: {} });

      await expect(service.ssoAzureAdLogin('auth-code')).rejects.toThrow(UnauthorizedException);
    });

    it('should throw UnauthorizedException if no email in token', async () => {
      mockAxios.post.mockResolvedValue({ data: { id_token: 'mock-id-token' } });
      mockJwt.decode.mockReturnValue({ header: { kid: 'mock-kid' }, payload: {} });
      mockJwt.verify.mockReturnValue({});

      await expect(service.ssoAzureAdLogin('auth-code')).rejects.toThrow(UnauthorizedException);
    });

    it('should throw UnauthorizedException when Azure AD not configured', async () => {
      delete process.env.AZURE_AD_CLIENT_ID;
      delete process.env.AZURE_AD_CLIENT_SECRET;

      await expect(service.ssoAzureAdLogin('auth-code')).rejects.toThrow(UnauthorizedException);
    });

    it('should throw UnauthorizedException when Azure AD request fails', async () => {
      mockAxios.post.mockRejectedValue(new Error('Network error'));

      await expect(service.ssoAzureAdLogin('auth-code')).rejects.toThrow(UnauthorizedException);
    });
  });

  describe('getSsoConfig', () => {
    beforeEach(() => {
      delete process.env.AZURE_AD_CLIENT_ID;
      delete process.env.AZURE_AD_CLIENT_SECRET;
    });

    it('should return SSO config with masked secrets', async () => {
      systemSettingRepository.findOne.mockImplementation((opts: any) => {
        const key = (opts as { where: { key: string } }).where.key;
        if (key === 'sso_ldap_url') return Promise.resolve({ key, value: 'ldap://localhost' } as SystemSetting);
        if (key === 'sso_ldap_base_dn') return Promise.resolve({ key, value: 'dc=example' } as SystemSetting);
        if (key === 'sso_ldap_bind_dn') return Promise.resolve({ key, value: 'cn=admin' } as SystemSetting);
        return Promise.resolve(null);
      });

      const config = await service.getSsoConfig();

      expect(config.ldap.enabled).toBe(true);
      expect(config.ldap.url).toBe('ldap://localhost');
      expect(config.ldap.bindDn).toBe('********');
      expect(config.azureAd.enabled).toBe(false);
    });

    it('should return empty config when no settings found', async () => {
      systemSettingRepository.findOne.mockResolvedValue(null);

      const config = await service.getSsoConfig();

      expect(config.ldap.enabled).toBe(false);
      expect(config.azureAd.enabled).toBe(false);
    });
  });

  describe('updateSsoConfig', () => {
    beforeEach(() => {
      delete process.env.AZURE_AD_CLIENT_ID;
      delete process.env.AZURE_AD_CLIENT_SECRET;
    });

    it('should update SSO settings and return config', async () => {
      systemSettingRepository.findOne.mockResolvedValue(null);
      systemSettingRepository.create.mockReturnValue({} as SystemSetting);

      const result = await service.updateSsoConfig({
        ldap_url: 'ldap://new',
        ldap_base_dn: 'dc=new',
        azure_ad_client_id: 'new-client-id',
      });

      expect(result).toBeDefined();
      expect(systemSettingRepository.create).toHaveBeenCalledTimes(3);
      expect(systemSettingRepository.save).toHaveBeenCalledTimes(3);
    });

    it('should skip masked secret values', async () => {
      systemSettingRepository.findOne.mockResolvedValue(null);
      systemSettingRepository.create.mockReturnValue({} as SystemSetting);

      await service.updateSsoConfig({
        ldap_bind_dn: '********',
        azure_ad_client_secret: '********',
      });

      expect(systemSettingRepository.create).not.toHaveBeenCalled();
    });
  });
});
