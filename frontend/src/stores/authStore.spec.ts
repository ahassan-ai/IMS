import { describe, it, expect, beforeEach } from 'vitest';
import { useAuthStore } from './authStore';
import type { User } from '@/types';

describe('useAuthStore', () => {
  beforeEach(() => {
    useAuthStore.setState(useAuthStore.getInitialState?.() ?? {
      user: null,
      accessToken: null,
      isAuthenticated: false,
      permissionSet: new Set<string>(),
      roleSet: new Set<string>(),
      _hydrated: true,
    });
    window.localStorage.clear();
  });

  const mockUser = {
    id: '1',
    email: 'admin@ims-system.com',
    firstName: 'Admin',
    lastName: 'User',
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    roles: [{ id: '1', name: 'Admin', slug: 'admin', description: '', isSystem: true, permissions: [] }],
    permissions: [{ id: '1', name: 'Read Users', slug: 'users:read', module: 'users', action: 'read' }],
  } as unknown as User;

  it('should start unauthenticated', () => {
    const state = useAuthStore.getState();
    expect(state.isAuthenticated).toBe(false);
    expect(state.user).toBeNull();
    expect(state.accessToken).toBeNull();
  });

  it('should authenticate and build permission/role sets', () => {
    useAuthStore.getState().setAuth(mockUser, 'test-token');

    const state = useAuthStore.getState();
    expect(state.isAuthenticated).toBe(true);
    expect(state.accessToken).toBe('test-token');
    expect(state.user?.email).toBe('admin@ims-system.com');
    expect(state.hasPermission('users', 'read')).toBe(true);
    expect(state.hasPermission('users', 'write')).toBe(false);
    expect(state.hasRole('admin')).toBe(true);
    expect(state.hasRole('auditor')).toBe(false);
  });

  it('should update user and rebuild sets', () => {
    useAuthStore.getState().setAuth(mockUser, 'test-token');
    useAuthStore.getState().setUser({
      ...mockUser,
      permissions: [
        { id: '2', name: 'Update Users', slug: 'users:write', module: 'users', action: 'write' },
      ],
    } as unknown as User);

    expect(useAuthStore.getState().hasPermission('users', 'write')).toBe(true);
    expect(useAuthStore.getState().hasPermission('users', 'read')).toBe(false);
  });

  it('should preserve existing permissions when setUser receives user without permissions', () => {
    useAuthStore.getState().setAuth(mockUser, 'test-token');
    expect(useAuthStore.getState().hasPermission('users', 'read')).toBe(true);

    useAuthStore.getState().setUser({
      ...mockUser,
      permissions: [],
      roles: [],
    } as unknown as User);

    expect(useAuthStore.getState().hasPermission('users', 'read')).toBe(true);
  });

  it('should update access token', () => {
    useAuthStore.getState().setAccessToken('new-token');
    expect(useAuthStore.getState().accessToken).toBe('new-token');
  });

  it('should logout and clear state', () => {
    useAuthStore.getState().setAuth(mockUser, 'test-token');
    useAuthStore.getState().logout();

    const state = useAuthStore.getState();
    expect(state.isAuthenticated).toBe(false);
    expect(state.user).toBeNull();
    expect(state.accessToken).toBeNull();
    expect(state.hasPermission('users', 'read')).toBe(false);
  });
});
