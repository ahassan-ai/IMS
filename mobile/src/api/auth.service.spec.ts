jest.mock('@react-native-async-storage/async-storage', () => ({
  setItem: jest.fn(),
  getItem: jest.fn(),
  removeItem: jest.fn(),
  multiRemove: jest.fn(),
  clear: jest.fn(),
}));

let mockAxiosInstance: {
  get: jest.Mock;
  post: jest.Mock;
  patch: jest.Mock;
  delete: jest.Mock;
  interceptors: { request: { use: jest.Mock }; response: { use: jest.Mock } };
};

jest.mock('axios', () => {
  const instance = {
    get: jest.fn(),
    post: jest.fn(),
    patch: jest.fn(),
    delete: jest.fn(),
    interceptors: {
      request: { use: jest.fn() },
      response: { use: jest.fn() },
    },
  };
  mockAxiosInstance = instance;
  return {
    create: jest.fn(() => instance),
  };
});

import AsyncStorage from '@react-native-async-storage/async-storage';
import { authService } from './auth.service';
import type { User } from '@/types';

const mockedAsyncStorage = AsyncStorage as jest.Mocked<typeof AsyncStorage>;

const mockUser: User = {
  id: '1',
  email: 'test@test.com',
  firstName: 'John',
  lastName: 'Doe',
  roles: [],
  permissions: [],
  isActive: true,
  createdAt: '2025-01-01T00:00:00Z',
  updatedAt: '2025-01-01T00:00:00Z',
};

beforeEach(() => {
  jest.clearAllMocks();
});

describe('authService', () => {
  describe('login', () => {
    it('posts credentials, stores tokens and returns user', async () => {
      mockAxiosInstance.post.mockResolvedValue({
        data: {
          user: mockUser,
          tokens: { accessToken: 'access123', refreshToken: 'refresh123' },
        },
      });

      const result = await authService.login('test@test.com', 'pass');

      expect(mockAxiosInstance.post).toHaveBeenCalledWith('/auth/login', {
        email: 'test@test.com',
        password: 'pass',
      });
      expect(mockedAsyncStorage.setItem).toHaveBeenCalledWith(
        '@ims/auth_token',
        'access123',
      );
      expect(mockedAsyncStorage.setItem).toHaveBeenCalledWith(
        '@ims/refresh_token',
        'refresh123',
      );
      expect(result).toEqual(mockUser);
    });

    it('handles missing refresh token', async () => {
      mockAxiosInstance.post.mockResolvedValue({
        data: {
          user: mockUser,
          tokens: { accessToken: 'access123' },
        },
      });

      await authService.login('test@test.com', 'pass');

      expect(mockedAsyncStorage.setItem).toHaveBeenCalledTimes(1);
      expect(mockedAsyncStorage.setItem).toHaveBeenCalledWith(
        '@ims/auth_token',
        'access123',
      );
    });
  });

  describe('getProfile', () => {
    it('fetches and returns user profile', async () => {
      mockAxiosInstance.get.mockResolvedValue({ data: mockUser });

      const result = await authService.getProfile();

      expect(mockAxiosInstance.get).toHaveBeenCalledWith('/auth/profile');
      expect(result).toEqual(mockUser);
    });
  });

  describe('updateProfile', () => {
    it('patches and returns updated profile', async () => {
      const updates = { firstName: 'Jane' };
      mockAxiosInstance.patch.mockResolvedValue({ data: { data: { ...mockUser, firstName: 'Jane' } } });

      const result = await authService.updateProfile(updates);

      expect(mockAxiosInstance.patch).toHaveBeenCalledWith('/auth/profile', updates);
      expect(result.data.firstName).toBe('Jane');
    });
  });

  describe('logout', () => {
    it('posts to logout endpoint and clears tokens', async () => {
      mockAxiosInstance.post.mockResolvedValue({ data: {} });

      await authService.logout();

      expect(mockAxiosInstance.post).toHaveBeenCalledWith('/auth/logout');
      expect(mockedAsyncStorage.multiRemove).toHaveBeenCalledWith([
        '@ims/auth_token',
        '@ims/refresh_token',
      ]);
    });

    it('clears tokens even when logout API call fails', async () => {
      mockAxiosInstance.post.mockRejectedValue(new Error('network error'));

      await authService.logout();

      expect(mockedAsyncStorage.multiRemove).toHaveBeenCalledWith([
        '@ims/auth_token',
        '@ims/refresh_token',
      ]);
    });
  });
});