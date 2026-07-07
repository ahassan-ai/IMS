import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';
import { predictiveAnalyticsService } from '@/services/predictive-analytics.service';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Area, AreaChart, Legend } from 'recharts';

export function ForecastWidget() {
  const { t } = useTranslation();

  const { data, isLoading } = useQuery({
    queryKey: ['predictive-analytics', 'forecast', '12'],
    queryFn: () => predictiveAnalyticsService.getForecast({ months: 12 }),
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-48">
        <div className="animate-pulse space-y-3 w-full">
          <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4 mx-auto" />
          <div className="h-32 bg-gray-200 dark:bg-gray-700 rounded w-full" />
        </div>
      </div>
    );
  }

  if (!data || data.forecast.length === 0) {
    return <p className="text-sm text-gray-400 text-center py-8">{t('common.noData')}</p>;
  }

  const chartData = data.forecast.map(f => ({
    month: f.month,
    Predicted: f.predicted,
    'Upper Bound': f.upperBound,
    'Lower Bound': f.lowerBound,
  }));

  return (
    <div className="h-48">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis dataKey="month" tick={{ fontSize: 10 }} interval={2} />
          <YAxis tick={{ fontSize: 10 }} allowDecimals={false} />
          <Tooltip />
          <Legend wrapperStyle={{ fontSize: 10 }} />
          <Area type="monotone" dataKey="Upper Bound" stroke="#93c5fd" fill="#93c5fd" fillOpacity={0.1} />
          <Area type="monotone" dataKey="Lower Bound" stroke="#93c5fd" fill="#93c5fd" fillOpacity={0.1} />
          <Area type="monotone" dataKey="Predicted" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.3} strokeWidth={2} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
