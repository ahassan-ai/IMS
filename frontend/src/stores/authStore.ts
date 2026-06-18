import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User, Permission } from '@/types';

function buildPermissionSet(user: User | null): Set<string> {
  if (!user?.permissions) return new Set();
  return new Set(user.permissions.map((p: Permission) => `${p.module}:${p.action}`));
}

function buildRoleSet(user: User | null): Set<string> {
  if (!user?.roles) return new Set();
  return new Set(user.roles.map((r) => r.slug || r.name));
}

interface AuthState {
  user: User | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  permissionSet: Set<string>;
  roleSet: Set<string>;
  setAuth: (user: User, accessToken: string) => void;
  setUser: (user: User) => void;
  setAccessToken: (token: string) => void;
  logout: () => void;
  hasPermission: (module: string, action: string) => boolean;
  hasRole: (roleName: string) => boolean;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      accessToken: null,
      isAuthenticated: false,
      permissionSet: new Set<string>(),
      roleSet: new Set<string>(),
      setAuth: (user, accessToken) =>
        set({
          user,
          accessToken,
          isAuthenticated: true,
          permissionSet: buildPermissionSet(user),
          roleSet: buildRoleSet(user),
        }),
      setUser: (user) => set({
        user,
        permissionSet: buildPermissionSet(user),
        roleSet: buildRoleSet(user),
      }),
      setAccessToken: (token) => set({ accessToken: token }),
      logout: () =>
        set({
          user: null,
          accessToken: null,
          isAuthenticated: false,
          permissionSet: new Set<string>(),
          roleSet: new Set<string>(),
        }),
      hasPermission: (module, action) => {
        return get().permissionSet.has(`${module}:${action}`);
      },
      hasRole: (roleName) => {
        return get().roleSet.has(roleName);
      },
    }),
    {
      name: 'ims-auth',
      partialize: (state) => ({
        user: state.user,
        accessToken: state.accessToken,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);

const state = useAuthStore.getState();
if (state.user) {
  useAuthStore.setState({
    permissionSet: buildPermissionSet(state.user),
    roleSet: buildRoleSet(state.user),
  });
}