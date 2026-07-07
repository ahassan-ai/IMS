import { useEffect, useCallback } from 'react';
import { useOfflineStore } from '@/stores/offlineStore';
import { syncService } from '@/services/offline/sync.service';

export function useOnlineStatus() {
  const { isOnline, setOnline, pendingQueue } = useOfflineStore();

  const handleOnline = useCallback(() => {
    setOnline(true);
    if (pendingQueue.length > 0) {
      syncService.processQueue();
    }
  }, [setOnline, pendingQueue]);

  const handleOffline = useCallback(() => {
    setOnline(false);
  }, [setOnline]);

  useEffect(() => {
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [handleOnline, handleOffline]);

  return { isOnline, pendingCount: pendingQueue.length };
}
