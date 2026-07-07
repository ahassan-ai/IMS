import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';
import {
  TrendingUp, TrendingDown, AlertTriangle, Shield, BarChart3, LineChart,
  Activity, AlertOctagon, Download, RefreshCw, Calendar,
} from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Select';
import { Skeleton } from '@/components/ui/Skeleton';
import { predictiveAnalyticsService } from '@/services/predictive-analytics.service';
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend, PieChart, Pie, Cell,
} from 'recharts';

const RISK_COLORS = { low: '#22c55e', medium: '#eab308', high: '#f97316', critical: '#ef4444' };
const TREND_ICONS = { improving: TrendingDown, stable: Activity, declining: TrendingUp };

export default function PredictiveAnalyticsPage() {
  const { t } = useTranslation();
  const [months, setMonths] = useState(6);

  const { data: forecast, isLoading: forecastLoading, refetch: refetchForecast } = useQuery({
    queryKey: ['predictive-analytics', 'forecast', months],
    queryFn: () => predictiveAnalyticsService.getForecast({ months }),
  });

  const { data: trends, isLoading: trendsLoading } = useQuery({
    queryKey: ['predictive-analytics', 'trends'],
    queryFn: () => predictiveAnalyticsService.getTrends(),
  });

  const { data: anomalies, isLoading: anomLoading } = useQuery({
    queryKey: ['predictive-analytics', 'anomalies'],
    queryFn: () => predictiveAnalyticsService.getAnomalies(),
  });

  const { data: deptRisks, isLoading: risksLoading } = useQuery({
    queryKey: ['predictive-analytics', 'department-risks'],
    queryFn: () => predictiveAnalyticsService.getDepartmentRisks(),
  });

  const forecastChartData = forecast?.forecast.map(f => ({
    month: f.month,
    Predicted: f.predicted,
    'Upper Bound': f.upperBound,
    'Lower Bound': f.lowerBound,
  })) || [];

  const riskLevelData = trends?.byRiskLevel
    ? Object.entries(trends.byRiskLevel).map(([name, value]) => ({ name, value }))
    : [];

  return (
    <PageHeader
      actions={
        <div className="flex items-center gap-2">
          <Select
            value={String(months)}
            onChange={(e) => setMonths(Number(e.target.value))}
            options={[
              { value: '3', label: '3 Months' },
              { value: '6', label: '6 Months' },
              { value: '12', label: '12 Months' },
            ]}
            className="w-32"
          />
          <Button variant="outline" size="sm" onClick={() => refetchForecast()}>
            <RefreshCw className="h-4 w-4" />
          </Button>
        </div>
      }
    >
      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <Card
          title={t('predictive.forecastTrend')}
          value={forecast?.trend === 'increasing' ? t('common.increasing')
            : forecast?.trend === 'decreasing' ? t('common.decreasing') : t('common.stable')}
          icon={<LineChart className="h-5 w-5" />}
          trend={{
            value: forecast?.changePercent || 0,
            label: t('predictive.vsHistorical'),
            positive: (forecast?.changePercent || 0) <= 0,
          }}
        />
        <Card
          title={t('predictive.predictedNcrs')}
          value={forecast?.forecast.reduce((a, f) => a + f.predicted, 0) || 0}
          icon={<BarChart3 className="h-5 w-5" />}
        />
        <Card
          title={t('predictive.anomaliesDetected')}
          value={anomalies?.summary.anomaliesFound || 0}
          icon={<AlertOctagon className="h-5 w-5" />}
          trend={{
            value: anomalies?.summary.anomalyRate || 0,
            label: t('predictive.anomalyRate'),
            positive: (anomalies?.summary.anomalyRate || 0) < 10,
          }}
        />
        <Card
          title={t('predictive.highRiskDepts')}
          value={deptRisks?.filter(d => d.riskLevel === 'high' || d.riskLevel === 'critical').length || 0}
          icon={<Shield className="h-5 w-5" />}
        />
      </div>

      {/* Forecast Chart + Risk Level Pie */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <div className="lg:col-span-2 bg-white dark:bg-gray-900 rounded-xl border dark:border-gray-800 p-6">
          <h3 className="font-semibold text-gray-900 dark:text-gray-100 mb-4">{t('predictive.ncrForecast')}</h3>
          {forecastLoading ? (
            <div className="h-64 flex items-center justify-center"><Skeleton className="w-full h-48" /></div>
          ) : forecastChartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={forecastChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.2} />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                <Tooltip />
                <Legend />
                <Area type="monotone" dataKey="Upper Bound" stroke="#93c5fd" fill="#93c5fd" fillOpacity={0.1} name="Upper" />
                <Area type="monotone" dataKey="Lower Bound" stroke="#93c5fd" fill="#93c5fd" fillOpacity={0.1} name="Lower" />
                <Area type="monotone" dataKey="Predicted" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.3} strokeWidth={2} name="Predicted" />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-gray-400 text-center py-16">{t('common.noData')}</p>
          )}

          {forecast?.recommendations && forecast.recommendations.length > 0 && (
            <div className="mt-4 space-y-2 bg-blue-50 dark:bg-blue-900/10 rounded-lg p-4">
              <h4 className="text-sm font-medium text-blue-700 dark:text-blue-400">{t('predictive.recommendations')}</h4>
              {forecast.recommendations.map((rec, i) => (
                <div key={i} className="flex items-start gap-2 text-sm text-blue-600 dark:text-blue-300">
                  <span className="mt-0.5">•</span>
                  <span>{rec}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white dark:bg-gray-900 rounded-xl border dark:border-gray-800 p-6">
          <h3 className="font-semibold text-gray-900 dark:text-gray-100 mb-4">{t('predictive.ncrsByRisk')}</h3>
          {trendsLoading ? <Skeleton className="h-48 w-48 mx-auto rounded-full" /> : riskLevelData.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie data={riskLevelData} cx="50%" cy="50%" innerRadius={50} outerRadius={90} dataKey="value" label={({ name, value }) => `${name}: ${value}`}>
                  {riskLevelData.map((entry) => (
                    <Cell key={entry.name} fill={RISK_COLORS[entry.name.toLowerCase() as keyof typeof RISK_COLORS] || '#6b7280'} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-gray-400 text-center py-16">{t('common.noData')}</p>
          )}

          {trends && (
            <div className="mt-4 space-y-2">
              <div className="flex justify-between text-sm"><span className="text-gray-500">{t('predictive.totalNcrs')}</span><span className="font-medium">{trends.totalNcrs}</span></div>
              <div className="flex justify-between text-sm"><span className="text-gray-500">{t('predictive.openNcrs')}</span><span className="font-medium text-amber-600">{trends.openNcrs}</span></div>
              <div className="flex justify-between text-sm"><span className="text-gray-500">{t('predictive.avgClosureDays')}</span><span className="font-medium">{trends.avgClosureDays}d</span></div>
            </div>
          )}
        </div>
      </div>

      {/* Department Risks */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div className="bg-white dark:bg-gray-900 rounded-xl border dark:border-gray-800 p-6">
          <h3 className="font-semibold text-gray-900 dark:text-gray-100 mb-4">{t('predictive.departmentRiskScores')}</h3>
          {risksLoading ? (
            <div className="space-y-3">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}</div>
          ) : deptRisks && deptRisks.length > 0 ? (
            <div className="space-y-3">
              {deptRisks.slice(0, 6).map((dept) => {
                const TrendIcon = TREND_ICONS[dept.trend];
                const barColor = RISK_COLORS[dept.riskLevel];
                return (
                  <div key={dept.departmentId} className="space-y-1">
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2 min-w-0">
                        <TrendIcon className={`h-3.5 w-3.5 shrink-0 ${dept.trend === 'declining' ? 'text-red-500' : dept.trend === 'improving' ? 'text-green-500' : 'text-gray-400'}`} />
                        <span className="font-medium text-gray-900 dark:text-gray-100 truncate">{dept.departmentName}</span>
                      </div>
                      <span className="font-bold text-sm" style={{ color: barColor }}>{dept.riskScore}</span>
                    </div>
                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-1.5">
                      <div className="h-1.5 rounded-full transition-all" style={{ width: `${dept.riskScore}%`, backgroundColor: barColor }} />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-gray-400 text-center py-8">{t('common.noData')}</p>
          )}
        </div>

        {/* Anomalies */}
        <div className="bg-white dark:bg-gray-900 rounded-xl border dark:border-gray-800 p-6">
          <h3 className="font-semibold text-gray-900 dark:text-gray-100 mb-4">{t('predictive.anomalyDetection')}</h3>
          {anomLoading ? (
            <div className="space-y-3">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-14 w-full" />)}</div>
          ) : anomalies && anomalies.anomalies.length > 0 ? (
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {anomalies.anomalies.slice(0, 5).map((a) => (
                <div key={a.id} className="flex items-start gap-3 p-3 rounded-lg bg-red-50 dark:bg-red-900/10 border border-red-100 dark:border-red-800/30">
                  <AlertTriangle className="h-4 w-4 text-red-500 mt-0.5 shrink-0" />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono font-semibold text-red-700 dark:text-red-300">{a.ncrNumber}</span>
                      <span className="text-[10px] text-red-500 bg-red-100 dark:bg-red-900/30 px-1 py-0.5 rounded">z={a.zScore}</span>
                    </div>
                    <p className="text-xs text-gray-600 dark:text-gray-400 mt-0.5 truncate">{a.reason}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <CheckCircle className="h-10 w-10 text-green-400 mx-auto mb-2" />
              <p className="text-sm text-gray-400">{t('predictive.noAnomalies')}</p>
            </div>
          )}

          {anomalies?.summary && (
            <div className="mt-4 pt-3 border-t dark:border-gray-700 space-y-1">
              <p className="text-xs text-gray-400">{t('predictive.totalAnalyzed')}: {anomalies.summary.totalAnalyzed} | {t('predictive.anomalyRate')}: {anomalies.summary.anomalyRate}%</p>
              {anomalies.summary.commonPatterns.map((p, i) => (
                <p key={i} className="text-xs text-gray-500 flex items-center gap-1"><span className="w-1 h-1 rounded-full bg-blue-400" />{p}</p>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Trend Analysis Table */}
      <div className="bg-white dark:bg-gray-900 rounded-xl border dark:border-gray-800 p-6">
        <h3 className="font-semibold text-gray-900 dark:text-gray-100 mb-4">{t('predictive.trendAnalysis')}</h3>
        {trendsLoading ? (
          <Skeleton className="h-32 w-full" />
        ) : trends ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div>
              <h4 className="text-sm font-medium text-gray-500 mb-2">{t('predictive.byRiskLevel')}</h4>
              <div className="space-y-1">
                {Object.entries(trends.byRiskLevel).map(([level, count]) => (
                  <div key={level} className="flex justify-between text-sm">
                    <span className="capitalize text-gray-700 dark:text-gray-300">{level}</span>
                    <span className="font-semibold">{count}</span>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <h4 className="text-sm font-medium text-gray-500 mb-2">{t('predictive.byDepartment')}</h4>
              <div className="space-y-1 max-h-40 overflow-y-auto">
                {Object.entries(trends.byDepartment).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([dept, count]) => (
                  <div key={dept} className="flex justify-between text-sm">
                    <span className="text-gray-700 dark:text-gray-300 truncate">{dept}</span>
                    <span className="font-semibold">{count}</span>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <h4 className="text-sm font-medium text-gray-500 mb-2">{t('predictive.byRootCause')}</h4>
              <div className="space-y-1">
                {Object.entries(trends.byProcessArea).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([area, count]) => (
                  <div key={area} className="flex justify-between text-sm">
                    <span className="text-gray-700 dark:text-gray-300 capitalize truncate">{area}</span>
                    <span className="font-semibold">{count}</span>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <h4 className="text-sm font-medium text-gray-500 mb-2">{t('predictive.summary')}</h4>
              <div className="space-y-2">
                <div className="flex justify-between text-sm"><span className="text-gray-500">Period</span><span className="font-medium">{trends.period}</span></div>
                <div className="flex justify-between text-sm"><span className="text-gray-500">Total NCRs</span><span className="font-medium">{trends.totalNcrs}</span></div>
                <div className="flex justify-between text-sm"><span className="text-gray-500">Avg Closure</span><span className="font-medium">{trends.avgClosureDays}d</span></div>
                <div className="flex justify-between text-sm"><span className="text-gray-500">Open</span><span className="font-medium text-amber-600">{trends.openNcrs}</span></div>
                <div className="flex justify-between text-sm"><span className="text-gray-500">Closed</span><span className="font-medium text-green-600">{trends.closedNcrs}</span></div>
              </div>
            </div>
          </div>
        ) : (
          <p className="text-gray-400 text-center py-8">{t('common.noData')}</p>
        )}
      </div>
    </PageHeader>
  );
}

function CheckCircle(props: { className?: string }) {
  return <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={props.className}><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg>;
}
