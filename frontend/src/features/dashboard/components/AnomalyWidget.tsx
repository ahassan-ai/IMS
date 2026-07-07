import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';
import { predictiveAnalyticsService } from '@/services/predictive-analytics.service';
import { AlertTriangle, AlertCircle, CheckCircle } from 'lucide-react';

export function AnomalyWidget() {
  const { t } = useTranslation();

  const { data, isLoading } = useQuery({
    queryKey: ['predictive-analytics', 'anomalies'],
    queryFn: () => predictiveAnalyticsService.getAnomalies(),
  });

  if (isLoading) {
    return (
      <div className="space-y-2 animate-pulse">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="h-12 bg-gray-200 dark:bg-gray-700 rounded" />
        ))}
      </div>
    );
  }

  if (!data) {
    return <p className="text-sm text-gray-400 text-center py-4">{t('common.noData')}</p>;
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between text-sm">
        <span className="text-gray-500">{t('dashboard.anomaliesFound')}</span>
        <span className="font-bold text-lg">{data.summary.anomaliesFound}</span>
      </div>

      <div className="flex items-center justify-between text-sm">
        <span className="text-gray-500">{t('dashboard.totalAnalyzed')}</span>
        <span className="font-medium">{data.summary.totalAnalyzed}</span>
      </div>

      <div className="flex items-center justify-between text-sm">
        <span className="text-gray-500">{t('dashboard.anomalyRate')}</span>
        <span className={`font-medium ${data.summary.anomalyRate > 10 ? 'text-red-500' : 'text-green-500'}`}>
          {data.summary.anomalyRate}%
        </span>
      </div>

      {data.anomalies.length > 0 && (
        <div className="space-y-1 max-h-32 overflow-y-auto">
          <p className="text-xs font-medium text-gray-400 uppercase">{t('dashboard.recentAnomalies')}</p>
          {data.anomalies.slice(0, 3).map((a) => (
            <div key={a.id} className="flex items-start gap-1.5 text-xs p-1.5 rounded bg-red-50 dark:bg-red-900/10">
              <AlertCircle className="h-3 w-3 text-red-500 mt-0.5 shrink-0" />
              <div>
                <span className="font-mono text-red-600 dark:text-red-400">{a.ncrNumber}</span>
                <p className="text-gray-500 truncate">{a.reason}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {data.summary.commonPatterns.length > 0 && (
        <div className="space-y-1 pt-2 border-t dark:border-gray-700">
          {data.summary.commonPatterns.map((pattern, i) => (
            <div key={i} className="flex items-start gap-1.5 text-xs text-gray-500">
              <CheckCircle className="h-3 w-3 text-blue-500 mt-0.5 shrink-0" />
              <span>{pattern}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
