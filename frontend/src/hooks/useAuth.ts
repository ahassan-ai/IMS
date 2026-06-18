import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuthStore } from '@/stores/authStore';
import { authService } from '@/services/auth.service';
import { useTranslation } from 'react-i18next';

export function useAuth() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const {
    user,
    isAuthenticated,
    setAuth,
    setUser,
    logout: storeLogout,
    hasPermission,
    hasRole,
  } = useAuthStore();

  const login = useCallback(
    async (email: string, password: string, rememberMe?: boolean) => {
      try {
        const data = await authService.login(email, password);
        setAuth(data.user, data.accessToken);
        authService.getProfile().then((profile) => setUser(profile)).catch(() => {});
        toast.success(t('auth.loginSuccess'));
        if (rememberMe) {
          localStorage.setItem('rememberedEmail', email);
        }
        navigate('/dashboard');
      } catch (error: unknown) {
        const message =
          (error as { response?: { data?: { message?: string } } })?.response?.data
            ?.message || t('error.generic');
        toast.error(message);
        throw error;
      }
    },
    [navigate, setAuth, setUser, t]
  );

  const register = useCallback(
    async (data: { email: string; password: string; firstName: string; lastName: string }) => {
      try {
        const response = await authService.register(data);
        setAuth(response.user, response.accessToken);
        authService.getProfile().then((profile) => setUser(profile)).catch(() => {});
        toast.success(t('auth.registerSuccess'));
        navigate('/dashboard');
        return response;
      } catch (error: unknown) {
        const message =
          (error as { response?: { data?: { message?: string } } })?.response?.data
            ?.message || t('error.generic');
        toast.error(message);
        throw error;
      }
    },
    [navigate, setAuth, setUser, t]
  );

  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } catch {
      // ignore
    }
    storeLogout();
    toast.success(t('auth.logoutSuccess'));
    navigate('/login');
  }, [navigate, storeLogout, t]);

  const checkPermission = useCallback(
    (module: string, action: string) => hasPermission(module, action),
    [hasPermission]
  );

  const checkRole = useCallback(
    (roleName: string) => hasRole(roleName),
    [hasRole]
  );

  const refreshProfile = useCallback(async () => {
    try {
      const profile = await authService.getProfile();
      setUser(profile);
    } catch {
      // ignore
    }
  }, [setUser]);

  const updateProfile = useCallback(async (data: {
    firstName?: string;
    lastName?: string;
    jobTitle?: string;
    phone?: string;
    password?: string;
    avatarUrl?: string;
  }) => {
    const profile = await authService.updateProfile(data);
    setUser(profile);
    return profile;
  }, [setUser]);

  return {
    user,
    isAuthenticated,
    login,
    register,
    logout,
    refreshProfile,
    updateProfile,
    hasPermission: checkPermission,
    hasRole: checkRole,
  };
}
