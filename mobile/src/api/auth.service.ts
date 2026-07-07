import api, { tokenStorage } from './client';
import type { User, AuthTokens } from '@/types/api';
import type { ApiResponse } from '@/types/api';

export const authService = {
  login: async (email: string, password: string) => {
    const response = await api.post<ApiResponse<{ user: User; tokens: AuthTokens }>>('/auth/login', { email, password });
    const { user, tokens } = response.data;
    await tokenStorage.setToken(tokens.accessToken);
    if (tokens.refreshToken) {
      await tokenStorage.setRefreshToken(tokens.refreshToken);
    }
    return user;
  },

  getProfile: async () => {
    const response = await api.get<ApiResponse<User>>('/auth/profile');
    return response.data;
  },

  updateProfile: async (data: { firstName?: string; lastName?: string; jobTitle?: string; phone?: string }) => {
    const response = await api.patch<ApiResponse<User>>('/auth/profile', data);
    return response.data;
  },

  logout: async () => {
    try { await api.post('/auth/logout'); } catch (_) { /* ignore */ }
    await tokenStorage.clearTokens();
  },
};
