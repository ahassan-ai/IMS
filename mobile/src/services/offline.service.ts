import AsyncStorage from '@react-native-async-storage/async-storage';

interface QueueItem {
  id: string;
  url: string;
  method: 'POST' | 'PATCH' | 'PUT' | 'DELETE';
  data?: any;
  createdAt: string;
  retries: number;
}

const QUEUE_KEY = '@ims/offline_queue';
const MAX_RETRIES = 3;

export const offlineService = {
  addToQueue: async (item: Omit<QueueItem, 'id' | 'createdAt' | 'retries'>) => {
    try {
      const queue = await offlineService.getQueue();
      queue.push({
        ...item,
        id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
        createdAt: new Date().toISOString(),
        retries: 0,
      });
      await AsyncStorage.setItem(QUEUE_KEY, JSON.stringify(queue));
    } catch { /* silent */ }
  },

  getQueue: async (): Promise<QueueItem[]> => {
    try {
      const raw = await AsyncStorage.getItem(QUEUE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch { return []; }
  },

  removeFromQueue: async (id: string) => {
    try {
      const queue = await offlineService.getQueue();
      await AsyncStorage.setItem(
        QUEUE_KEY,
        JSON.stringify(queue.filter((q) => q.id !== id)),
      );
    } catch { /* silent */ }
  },

  incrementRetry: async (id: string) => {
    try {
      const queue = await offlineService.getQueue();
      const updated = queue.map((q) =>
        q.id === id ? { ...q, retries: q.retries + 1 } : q,
      );
      await AsyncStorage.setItem(QUEUE_KEY, JSON.stringify(updated));
    } catch { /* silent */ }
  },

  getQueueSize: async (): Promise<number> => {
    const queue = await offlineService.getQueue();
    return queue.length;
  },

  clearQueue: async () => {
    await AsyncStorage.removeItem(QUEUE_KEY);
  },
};
