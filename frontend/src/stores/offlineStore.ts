import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface PendingRequest {
  id: string;
  url: string;
  method: string;
  data: unknown;
  createdAt: string;
  retryCount: number;
}

interface OfflineState {
  isOnline: boolean;
  pendingQueue: PendingRequest[];
  lastSyncAt: string | null;
  syncing: boolean;
  setOnline: (online: boolean) => void;
  addToQueue: (request: Omit<PendingRequest, 'id' | 'createdAt' | 'retryCount'>) => void;
  removeFromQueue: (id: string) => void;
  incrementRetry: (id: string) => void;
  setSyncing: (syncing: boolean) => void;
  setLastSyncAt: (date: string) => void;
  clearQueue: () => void;
}

export const useOfflineStore = create<OfflineState>()(
  persist(
    (set, _get) => ({
      isOnline: navigator.onLine,
      pendingQueue: [],
      lastSyncAt: null,
      syncing: false,

      setOnline: (online) => set({ isOnline: online }),

      addToQueue: (request) =>
        set((state) => ({
          pendingQueue: [
            ...state.pendingQueue,
            {
              ...request,
              id: crypto.randomUUID(),
              createdAt: new Date().toISOString(),
              retryCount: 0,
            },
          ],
        })),

      removeFromQueue: (id) =>
        set((state) => ({
          pendingQueue: state.pendingQueue.filter((r) => r.id !== id),
        })),

      incrementRetry: (id) =>
        set((state) => ({
          pendingQueue: state.pendingQueue.map((r) =>
            r.id === id ? { ...r, retryCount: r.retryCount + 1 } : r,
          ),
        })),

      setSyncing: (syncing) => set({ syncing }),
      setLastSyncAt: (date) => set({ lastSyncAt: date }),
      clearQueue: () => set({ pendingQueue: [] }),
    }),
    {
      name: 'ims-offline',
      partialize: (state) => ({
        pendingQueue: state.pendingQueue,
        lastSyncAt: state.lastSyncAt,
      }),
    },
  ),
);
