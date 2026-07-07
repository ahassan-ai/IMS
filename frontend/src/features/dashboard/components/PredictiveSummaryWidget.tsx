import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';
import { predictiveAnalyticsService } from '@/services/predictive-analytics.service';
import { TrendingUp, TrendingDown, Minus, AlertTriangle } from 'lucide-react';

export function PredictiveSummaryWidget() {
  const { t } = useTranslation();

  const { data: forecast, isLoading } = useQuery({
    queryKey: ['predictive-analytics', 'forecast'],
    queryFn: () => predictiveAnalyticsService.getForecast({ months: 3 }),
  });

  if (isLoading) {
    return (
      <div className="space-y-3 animate-pulse">
        <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-24" />
        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-full" />
      </div>
    );
  }

  if (!forecast || forecast.forecast.length === 0) {
    return <p className="text-sm text-gray-400 text-center py-4">{t('common.noData')}</p>;
  }

  const TrendIcon = forecast.trend === 'increasing' ? TrendingUp
    : forecast.trend === 'decreasing' ? TrendingDown : Minus;
  const trendColor = forecast.trend === 'increasing' ? 'text-red-500'
    : forecast.trend === 'decreasing' ? 'text-green-500' : 'text-gray-500';

  const nextMonth = forecast.forecast[0];
  const totalPredicted = forecast.forecast.reduce((a, f) => a + f.predicted, 0);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <TrendIcon className={`h-5 w-5 ${trendColor}`} />
          <span className={`text-lg font-bold ${trendColor}`}>
            {forecast.trend === 'increasing' ? t('common.increasing')
              : forecast.trend === 'decreasing' ? t('common.decreasing') : t('common.stable')}
          </span>
        </div>
        <span className="text-xs text-gray-400">{forecast.confidence}% {t('common.confidence')}</span>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div className="rounded-lg bg-blue-50 dark:bg-blue-900/20 p-2 text-center">
          <p className="text-lg font-bold text-blue-600 dark:text-blue-400">{nextMonth?.predicted || 0}</p>
          <p className="text-[10px] text-blue-500">{t('common.nextMonth')}</p>
        </div>
        <div className="rounded-lg bg-purple-50 dark:bg-purple-900/20 p-2 text-center">
          <p className="text-lg font-bold text-purple-600 dark:text-purple-400">{totalPredicted}</p>
          <p className="text-[10px] text-purple-500">{t('common.nextQuarter')}</p>
        </div>
      </div>

      {forecast.recommendations.length > 0 && (
        <div className="space-y-1">
          {forecast.recommendations.slice(0, 2).map((rec, i) => (
            <div key={i} className="flex items-start gap-1.5 text-xs text-gray-500">
              <AlertTriangle className="h-3 w-3 text-amber-500 mt-0.5 shrink-0" />
              <span>{rec}</span>
            </div>
          ))}
        </div>
      )}

      <div className="pt-2 border-t dark:border-gray-700">
        <p className="text-xs text-gray-400">
          {forecast.changePercent > 0 ? '+' : ''}{forecast.changePercent}% {t('dashboard.changeVsHistorical')}
        </p>
      </div>
    </div>
  );
}
