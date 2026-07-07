vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (k: string) => k, i18n: { language: 'en', dir: () => 'ltr' } }),
}));

vi.mock('react-hot-toast', () => ({ default: { success: vi.fn(), error: vi.fn() } }));

vi.mock('@/services/auth.service', () => ({
  authService: {
    login: vi.fn(),
    register: vi.fn(),
    logout: vi.fn(),
    getProfile: vi.fn(),
    updateProfile: vi.fn(),
  },
}));

import { createElement, type ReactNode } from 'react';
import { renderHook, act } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import toast from 'react-hot-toast';
import { authService } from '@/services/auth.service';
import { useAuthStore } from '@/stores/authStore';
import { useAuth } from './useAuth';

function TestWrapper({ children }: { children: ReactNode }) {
  return createElement(BrowserRouter, null, children);
}

function renderAuthHook() {
  return renderHook(() => useAuth(), { wrapper: TestWrapper });
}

const mockUser = { id: '1', email: 'test@test.com', firstName: 'Test', lastName: 'User', roles: [], permissions: [] };
const mockToken = 'mock-token';

describe('useAuth', () => {
  beforeEach(() => {
    useAuthStore.setState(useAuthStore.getInitialState());
    vi.clearAllMocks();
  });

  it('should return unauthenticated state initially', () => {
    const { result } = renderAuthHook();
    expect(result.current.isAuthenticated).toBe(false);
    expect(result.current.user).toBeNull();
  });

  it('should login successfully', async () => {
    vi.mocked(authService.login).mockResolvedValue({ user: mockUser, accessToken: mockToken } as unknown as Awaited<ReturnType<typeof authService.login>>);
    vi.mocked(authService.getProfile).mockResolvedValue(mockUser as unknown as Awaited<ReturnType<typeof authService.getProfile>>);

    const { result } = renderAuthHook();
    await act(async () => {
      await result.current.login('test@test.com', 'password');
    });

    expect(authService.login).toHaveBeenCalledWith('test@test.com', 'password');
    expect(result.current.isAuthenticated).toBe(true);
    expect(result.current.user).toEqual(mockUser);
    expect(toast.success).toHaveBeenCalledWith('auth.loginSuccess');
  });

  it('should handle login failure', async () => {
    vi.mocked(authService.login).mockRejectedValue({
      response: { data: { message: 'Invalid credentials' } },
    });

    const { result } = renderAuthHook();
    await act(async () => {
      try { await result.current.login('test@test.com', 'wrong'); }
      catch { /* expected */ }
    });

    expect(toast.error).toHaveBeenCalledWith('Invalid credentials');
    expect(result.current.isAuthenticated).toBe(false);
  });

  it('should register successfully', async () => {
    vi.mocked(authService.register).mockResolvedValue({ user: mockUser, accessToken: mockToken } as unknown as Awaited<ReturnType<typeof authService.register>>);
    vi.mocked(authService.getProfile).mockResolvedValue(mockUser as unknown as Awaited<ReturnType<typeof authService.getProfile>>);

    const { result } = renderAuthHook();
    const regData = { email: 'test@test.com', password: 'password', firstName: 'Test', lastName: 'User' };
    await act(async () => {
      await result.current.register(regData);
    });

    expect(authService.register).toHaveBeenCalledWith(regData);
    expect(result.current.isAuthenticated).toBe(true);
    expect(toast.success).toHaveBeenCalledWith('auth.registerSuccess');
  });

  it('should logout', async () => {
    vi.mocked(authService.logout).mockResolvedValue(undefined);

    const { result } = renderAuthHook();
    await act(async () => {
      await result.current.logout();
    });

    expect(authService.logout).toHaveBeenCalled();
    expect(result.current.isAuthenticated).toBe(false);
    expect(toast.success).toHaveBeenCalledWith('auth.logoutSuccess');
  });

  it('should check permissions', () => {
    const authData: Record<string, unknown> = { ...mockUser, roles: [], permissions: [{ id: '1', name: 'Read', slug: 'users:read', module: 'users', action: 'read' }] };
    useAuthStore.getState().setAuth(authData as never, mockToken);

    const { result } = renderAuthHook();
    expect(result.current.hasPermission('users', 'read')).toBe(true);
    expect(result.current.hasPermission('users', 'write')).toBe(false);
  });

  it('should check roles', () => {
    const authData: Record<string, unknown> = { ...mockUser, roles: [{ id: '1', name: 'Admin', slug: 'admin', description: '', isSystem: true, permissions: [] }], permissions: [] };
    useAuthStore.getState().setAuth(authData as never, mockToken);

    const { result } = renderAuthHook();
    expect(result.current.hasRole('admin')).toBe(true);
    expect(result.current.hasRole('auditor')).toBe(false);
  });

  it('should update profile', async () => {
    vi.mocked(authService.updateProfile).mockResolvedValue(mockUser as unknown as Awaited<ReturnType<typeof authService.updateProfile>>);

    const { result } = renderAuthHook();
    await act(async () => {
      await result.current.updateProfile({ firstName: 'Updated' });
    });

    expect(authService.updateProfile).toHaveBeenCalledWith({ firstName: 'Updated' });
  });

  it('should refresh profile', async () => {
    vi.mocked(authService.getProfile).mockResolvedValue(mockUser as unknown as Awaited<ReturnType<typeof authService.getProfile>>);

    const { result } = renderAuthHook();
    await act(async () => {
      await result.current.refreshProfile();
    });

    expect(authService.getProfile).toHaveBeenCalled();
  });
});
