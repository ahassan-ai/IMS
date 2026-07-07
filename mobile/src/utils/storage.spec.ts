jest.mock('@react-native-async-storage/async-storage', () => ({
  setItem: jest.fn(),
  getItem: jest.fn(),
  removeItem: jest.fn(),
  multiRemove: jest.fn(),
  clear: jest.fn(),
}));

import AsyncStorage from '@react-native-async-storage/async-storage';
import { storage } from './storage';

const mockedAsyncStorage = AsyncStorage as jest.Mocked<typeof AsyncStorage>;

beforeEach(() => {
  jest.clearAllMocks();
});

describe('storage', () => {
  describe('get', () => {
    it('returns parsed value when key exists', async () => {
      mockedAsyncStorage.getItem.mockResolvedValue('{"token":"abc"}');
      const result = await storage.get<{ token: string }>('@key');
      expect(result).toEqual({ token: 'abc' });
    });

    it('returns null when key does not exist', async () => {
      mockedAsyncStorage.getItem.mockResolvedValue(null);
      const result = await storage.get<string>('@key');
      expect(result).toBeNull();
    });

    it('returns null on error', async () => {
      mockedAsyncStorage.getItem.mockRejectedValue(new Error('fail'));
      const result = await storage.get<string>('@key');
      expect(result).toBeNull();
    });
  });

  describe('set', () => {
    it('stringifies and stores value', async () => {
      await storage.set('@key', { a: 1 });
      expect(mockedAsyncStorage.setItem).toHaveBeenCalledWith('@key', '{"a":1}');
    });

    it('does not throw on error', async () => {
      mockedAsyncStorage.setItem.mockRejectedValue(new Error('fail'));
      await expect(storage.set('@key', 'val')).resolves.toBeUndefined();
    });
  });

  describe('remove', () => {
    it('calls removeItem with key', async () => {
      await storage.remove('@key');
      expect(mockedAsyncStorage.removeItem).toHaveBeenCalledWith('@key');
    });

    it('does not throw on error', async () => {
      mockedAsyncStorage.removeItem.mockRejectedValue(new Error('fail'));
      await expect(storage.remove('@key')).resolves.toBeUndefined();
    });
  });

  describe('clearAll', () => {
    it('calls multiRemove with known keys', async () => {
      await storage.clearAll();
      expect(mockedAsyncStorage.multiRemove).toHaveBeenCalledWith([
        '@ims/auth_token',
        '@ims/refresh_token',
        '@ims/user_cache',
      ]);
    });

    it('does not throw on error', async () => {
      mockedAsyncStorage.multiRemove.mockRejectedValue(new Error('fail'));
      await expect(storage.clearAll()).resolves.toBeUndefined();
    });
  });
});
