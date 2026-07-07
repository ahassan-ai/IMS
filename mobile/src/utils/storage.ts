import AsyncStorage from '@react-native-async-storage/async-storage';

const KEYS = {
  AUTH_TOKEN: '@ims/auth_token',
  REFRESH_TOKEN: '@ims/refresh_token',
  USER_CACHE: '@ims/user_cache',
} as const;

export const storage = {
  get: async <T>(key: string): Promise<T | null> => {
    try {
      const val = await AsyncStorage.getItem(key);
      return val ? JSON.parse(val) : null;
    } catch { return null; }
  },

  set: async <T>(key: string, value: T): Promise<void> => {
    try { await AsyncStorage.setItem(key, JSON.stringify(value)); } catch { /* ignore */ }
  },

  remove: async (key: string): Promise<void> => {
    try { await AsyncStorage.removeItem(key); } catch { /* ignore */ }
  },

  clearAll: async (): Promise<void> => {
    try { await AsyncStorage.multiRemove(Object.values(KEYS)); } catch { /* ignore */ }
  },
};
