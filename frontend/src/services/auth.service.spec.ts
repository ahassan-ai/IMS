import { describe, it, expect, vi, beforeEach } from 'vitest';
import { authService } from './auth.service';
import api from './api';

vi.mock('./api', () => ({
  default: {
    post: vi.fn(),
    get: vi.fn(),
    patch: vi.fn(),
  },
}));

describe('authService', () => {
  const mockUser = {
    id: '1',
    email: 'admin@ims-system.com',
    firstName: 'Admin',
    lastName: 'User',
  };

  const mockTokens = {
    accessToken: 'access-token',
    refreshToken: 'refresh-token',
    user: mockUser,
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should login and return tokens', async () => {
    vi.mocked(api.post).mockResolvedValue({ data: mockTokens });

    const result = await authService.login('admin@ims-system.com', 'Password@123');

    expect(api.post).toHaveBeenCalledWith('/auth/login', {
      email: 'admin@ims-system.com',
      password: 'Password@123',
    });
    expect(result).toEqual(mockTokens);
  });

  it('should register a new user', async () => {
    const registerData = {
      email: 'new@ims.com',
      password: 'Password@123',
      firstName: 'New',
      lastName: 'User',
    };
    vi.mocked(api.post).mockResolvedValue({ data: mockTokens });

    const result = await authService.register(registerData);

    expect(api.post).toHaveBeenCalledWith('/auth/register', registerData);
    expect(result).toEqual(mockTokens);
  });

  it('should refresh tokens', async () => {
    vi.mocked(api.post).mockResolvedValue({ data: mockTokens });

    const result = await authService.refresh();

    expect(api.post).toHaveBeenCalledWith('/auth/refresh');
    expect(result).toEqual(mockTokens);
  });

  it('should get user profile', async () => {
    vi.mocked(api.get).mockResolvedValue({ data: mockUser });

    const result = await authService.getProfile();

    expect(api.get).toHaveBeenCalledWith('/auth/profile');
    expect(result).toEqual(mockUser);
  });

  it('should logout', async () => {
    vi.mocked(api.post).mockResolvedValue({ data: {} });

    await authService.logout();

    expect(api.post).toHaveBeenCalledWith('/auth/logout');
  });

  it('should update profile', async () => {
    const updateData = { firstName: 'Updated' };
    vi.mocked(api.patch).mockResolvedValue({ data: { ...mockUser, ...updateData } });

    const result = await authService.updateProfile(updateData);

    expect(api.patch).toHaveBeenCalledWith('/auth/profile', updateData);
    expect(result.firstName).toBe('Updated');
  });
});
