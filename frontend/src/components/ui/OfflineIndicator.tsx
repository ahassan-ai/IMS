import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useOfflineStore } from '@/stores/offlineStore';
import { syncService } from '@/services/offline/sync.service';
import { Wifi, WifiOff, RefreshCw, Clock } from 'lucide-react';

export default function OfflineIndicator() {
  const { t } = useTranslation();
  const { isOnline, pendingQueue, syncing, lastSyncAt } = useOfflineStore();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!isOnline || pendingQueue.length > 0) {
      setVisible(true);
    } else {
      const timer = setTimeout(() => setVisible(false), 3000);
      return () => clearTimeout(timer);
    }
  }, [isOnline, pendingQueue.length]);

  const handleSync = () => {
    syncService.processQueue();
  };

  if (!visible && isOnline && pendingQueue.length === 0) return null;

  return (
    <div
      className={`fixed bottom-4 left-4 z-50 flex items-center gap-3 px-4 py-2.5 rounded-lg shadow-lg border transition-all duration-300 ${
        isOnline
          ? 'bg-green-50 border-green-200 text-green-800'
          : 'bg-amber-50 border-amber-200 text-amber-800'
      }`}
    >
      {isOnline ? (
        <Wifi className="h-4 w-4 text-green-600" />
      ) : (
        <WifiOff className="h-4 w-4 text-amber-600" />
      )}
      <span className="text-sm font-medium">
        {isOnline
          ? t('offline.online')
          : t('offline.offline')}
      </span>
      {!isOnline && pendingQueue.length > 0 && (
        <span className="text-xs opacity-75">
          ({pendingQueue.length} {t('offline.pending')})
        </span>
      )}
      {isOnline && pendingQueue.length > 0 && (
        <button
          onClick={handleSync}
          disabled={syncing}
          className="ml-2 flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-800 disabled:opacity-50"
        >
          <RefreshCw className={`h-3 w-3 ${syncing ? 'animate-spin' : ''}`} />
          {syncing ? t('offline.syncing') : t('offline.sync')}
        </button>
      )}
      {isOnline && lastSyncAt && pendingQueue.length === 0 && (
        <span className="flex items-center gap-1 text-xs opacity-60">
          <Clock className="h-3 w-3" />
          {new Date(lastSyncAt).toLocaleTimeString()}
        </span>
      )}
    </div>
  );
}
