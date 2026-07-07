import api from '@/services/api';
import { useOfflineStore } from '@/stores/offlineStore';
import { IndexedDbService } from './indexed-db.service';

class SyncService {
  private isProcessing = false;

  async processQueue(): Promise<void> {
    if (this.isProcessing) return;
    if (!navigator.onLine) return;

    const store = useOfflineStore.getState();
    if (store.pendingQueue.length === 0) return;

    this.isProcessing = true;
    useOfflineStore.getState().setSyncing(true);

    const queue = [...store.pendingQueue];
    const errors: string[] = [];

    for (const request of queue) {
      try {
        await api({
          method: request.method as 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE',
          url: request.url,
          data: request.data,
        });
        useOfflineStore.getState().removeFromQueue(request.id);
      } catch (error: any) {
        if (request.retryCount < 3) {
          useOfflineStore.getState().incrementRetry(request.id);
        } else {
          errors.push(`${request.method} ${request.url}: ${error.message}`);
          useOfflineStore.getState().removeFromQueue(request.id);
        }
      }
    }

    useOfflineStore.getState().setLastSyncAt(new Date().toISOString());
    useOfflineStore.getState().setSyncing(false);
    this.isProcessing = false;

    return errors.length > 0 ? Promise.reject(errors) : Promise.resolve();
  }

  async syncEntity(entityType: string): Promise<void> {
    if (!navigator.onLine) return;

    try {
      const response = await api.get(`/${entityType}`, {
        params: { limit: 100, mode: 'offset' },
      });

      const data = (response as any)?.data || [];
      if (Array.isArray(data) && data.length > 0) {
        await IndexedDbService.putMany(entityType, data);
        await IndexedDbService.setMetadata(
          `${entityType}_synced_at`,
          new Date().toISOString(),
        );
      }
    } catch (error) {
      console.warn(`Sync failed for ${entityType}:`, error);
    }
  }

  async syncAll(): Promise<void> {
    if (!navigator.onLine) return;

    const entities = ['audits', 'documents', 'findings', 'ncrs', 'capa', 'users'];
    await Promise.allSettled(entities.map((e) => this.syncEntity(e)));

    useOfflineStore.getState().setLastSyncAt(new Date().toISOString());
  }

  async getCachedOrFetch<T>(
    entityType: string,
    id: string,
    fetchFn: () => Promise<T>,
  ): Promise<T> {
    if (!navigator.onLine) {
      const cached = await IndexedDbService.getById<T>(entityType, id);
      if (cached) return cached;
    }

    try {
      const data = await fetchFn();
      await IndexedDbService.put(entityType, data as any);
      return data;
    } catch (error) {
      const cached = await IndexedDbService.getById<T>(entityType, id);
      if (cached) return cached;
      throw error;
    }
  }

  queueRequest(url: string, method: string, data?: unknown): void {
    useOfflineStore.getState().addToQueue({ url, method, data });
  }
}

export const syncService = new SyncService();
