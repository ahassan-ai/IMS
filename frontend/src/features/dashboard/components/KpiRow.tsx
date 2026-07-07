import { useTranslation } from 'react-i18next';
import {
  ClipboardCheck,
  FileCheck,
  Search,
  FileX,
  Eye,
  ShieldCheck,
  CalendarX,
  TimerOff,
  TrendingUp,
  TrendingDown,
  AlertCircle,
  RefreshCw,
} from 'lucide-react';
import { clsx } from 'clsx';
import type { KpiData } from '@/types';

interface KpiRowProps {
  data?: KpiData;
  loading?: boolean;
  error?: boolean;
  onRetry?: () => void;
}

interface KpiItem {
  key: string;
  title: string;
  value: number;
  suffix?: string;
  icon: React.ReactNode;
  color: 'blue' | 'green' | 'amber' | 'red' | 'purple' | 'teal' | 'indigo';
  trend?: { current: number; previous: number; change: number; direction: 'up' | 'down'; label: string };
  invertTrend?: boolean;
}

const colorConfig = {
  blue:    { bg: 'bg-blue-50 dark:bg-blue-900/20',    text: 'text-blue-600 dark:text-blue-400' },
  green:   { bg: 'bg-ok-50 dark:bg-ok-900/20',       text: 'text-ok-600 dark:text-ok-400' },
  amber:   { bg: 'bg-warning-50 dark:bg-warning-900/20', text: 'text-warning-600 dark:text-warning-400' },
  red:     { bg: 'bg-critical-50 dark:bg-critical-900/20', text: 'text-critical-600 dark:text-critical-400' },
  purple:  { bg: 'bg-purple-50 dark:bg-purple-900/20',  text: 'text-purple-600 dark:text-purple-400' },
  teal:    { bg: 'bg-teal-50 dark:bg-teal-900/20',     text: 'text-teal-600 dark:text-teal-400' },
  indigo:  { bg: 'bg-indigo-50 dark:bg-indigo-900/20', text: 'text-indigo-600 dark:text-indigo-400' },
};

const statusBorder = {
  green: 'border-ok-300 dark:border-ok-600',
  amber: 'border-warning-300 dark:border-warning-600',
  red: 'border-critical-300 dark:border-critical-600',
};

function getKpiStatus(kpi: KpiItem): 'green' | 'amber' | 'red' {
  const { value, suffix, invertTrend } = kpi;

  if (suffix === '%') {
    if (value >= 80) return 'green';
    if (value >= 60) return 'amber';
    return 'red';
  }

  if (invertTrend) {
    if (value <= 5) return 'green';
    if (value <= 20) return 'amber';
    return 'red';
  }

  if (value >= 10) return 'green';
  if (value >= 5) return 'amber';
  return 'red';
}

function KpiSkeleton() {
  return (
    <div className="rounded-xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 p-5">
      <div className="animate-pulse space-y-3">
        <div className="flex items-center justify-between">
          <div className="h-3 w-20 bg-gray-200 dark:bg-gray-700 rounded" />
          <div className="h-4 w-4 bg-gray-200 dark:bg-gray-700 rounded" />
        </div>
        <div className="h-7 w-14 bg-gray-200 dark:bg-gray-700 rounded" />
        <div className="h-3 w-28 bg-gray-200 dark:bg-gray-700 rounded" />
      </div>
    </div>
  );
}

export function KpiRow({ data, loading, error, onRetry }: KpiRowProps) {
  const { t } = useTranslation();

  const kpis: KpiItem[] = [
    {
      key: 'completionRate',
      title: t('dashboard.auditCompletionRate'),
      value: data?.auditCompletionRate ?? 0,
      suffix: '%',
      icon: <ClipboardCheck className="h-5 w-5" />,
      color: 'green',
      trend: data?.trends?.auditCompletionRate,
    },
    {
      key: 'auditEffectiveness',
      title: t('dashboard.kpis.auditEffectiveness'),
      value: data?.auditEffectiveness ?? 0,
      suffix: '%',
      icon: <ShieldCheck className="h-5 w-5" />,
      color: 'indigo',
      trend: data?.trends?.auditEffectiveness,
    },
    {
      key: 'capaEffectiveness',
      title: t('dashboard.kpis.capaEffectiveness'),
      value: data?.capaEffectiveness ?? 0,
      suffix: '%',
      icon: <FileCheck className="h-5 w-5" />,
      color: 'purple',
      trend: data?.trends?.capaEffectiveness,
    },
    {
      key: 'closureRate',
      title: t('dashboard.kpis.closureRate'),
      value: data?.closureRate ?? 0,
      suffix: '%',
      icon: <RefreshCw className="h-5 w-5" />,
      color: 'teal',
      trend: data?.trends?.closureRate,
    },
    {
      key: 'totalAudits',
      title: t('dashboard.kpis.totalAudits'),
      value: data?.totalAudits ?? 0,
      icon: <ClipboardCheck className="h-5 w-5" />,
      color: 'blue',
      trend: data?.trends?.totalAudits,
    },
    {
      key: 'openFindings',
      title: t('dashboard.kpis.openFindings'),
      value: data?.openFindings ?? 0,
      icon: <Search className="h-5 w-5" />,
      color: 'amber',
      trend: data?.trends?.openFindings,
      invertTrend: true,
    },
    {
      key: 'majorNcrs',
      title: t('dashboard.kpis.majorNcrs'),
      value: data?.majorNcrs ?? 0,
      icon: <FileX className="h-5 w-5" />,
      color: 'red',
      trend: data?.trends?.majorNcrs,
      invertTrend: true,
    },
    {
      key: 'completedAudits',
      title: t('dashboard.kpis.completedAudits'),
      value: data?.completedAudits ?? 0,
      icon: <FileCheck className="h-5 w-5" />,
      color: 'green',
      trend: data?.trends?.completedAudits,
    },
    {
      key: 'overdueAudits',
      title: t('dashboard.kpis.overdueAudits'),
      value: data?.overdueAudits ?? 0,
      icon: <CalendarX className="h-5 w-5" />,
      color: 'red',
      trend: data?.trends?.overdueAudits,
      invertTrend: true,
    },
    {
      key: 'overdueActions',
      title: t('dashboard.kpis.overdueActions'),
      value: data?.overdueCapas ?? 0,
      icon: <TimerOff className="h-5 w-5" />,
      color: 'red',
      trend: data?.trends?.overdueCapas,
      invertTrend: true,
    },
  ];

  if (loading) {
    return (
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-5">
        {Array.from({ length: 10 }).map((_, i) => (
          <KpiSkeleton key={i} />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-12 gap-3 text-gray-400 dark:text-gray-500">
        <AlertCircle className="h-8 w-8" />
        <p className="text-sm">{t('common.errorOccurred')}</p>
        {onRetry && (
          <button onClick={onRetry} className="flex items-center gap-1.5 text-xs text-primary-600 dark:text-primary-400 hover:underline">
            <RefreshCw className="h-3.5 w-3.5" /> {t('common.retry')}
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-5">
      {kpis.map((kpi) => {
        const c = colorConfig[kpi.color];
        const trend = kpi.trend;
        const change = trend?.change ?? 0;
        const direction = trend?.direction ?? 'up';
        const previous = trend?.previous ?? 0;
        const label = trend?.label ?? '';
        const isGood = kpi.invertTrend ? direction === 'down' : direction === 'up';

        return (
          <div
            key={kpi.key}
            className={clsx(
              'rounded-xl border bg-white p-5 transition-all hover:shadow-md dark:bg-gray-900',
              statusBorder[getKpiStatus(kpi)]
            )}
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                {kpi.title}
              </span>
              <div className={clsx('rounded-lg p-2', c.bg)}>
                <span className={c.text}>{kpi.icon}</span>
              </div>
            </div>
            <p className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-2">
              {kpi.value}{kpi.suffix}
            </p>
            {trend && (
              <div className="border-t border-gray-100 dark:border-gray-800 pt-2 space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-gray-400 dark:text-gray-500">
                    {label === 'vs last week' ? t('dashboard.lastWeek') : label === 'vs last month' ? t('dashboard.lastMonth') : t('dashboard.lastQuarter')}
                  </span>
                  <span className="text-gray-500 dark:text-gray-400 font-medium">
                    {previous}{kpi.suffix}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-gray-400 dark:text-gray-500">
                    {label === 'vs last week' ? t('dashboard.thisWeek') : label === 'vs last month' ? t('dashboard.thisMonth') : t('dashboard.thisQuarter')}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <span className="text-gray-900 dark:text-gray-100 font-medium">
                      {kpi.value}{kpi.suffix}
                    </span>
                    <span className={clsx('flex items-center gap-0.5 font-medium', isGood ? 'text-ok-600 dark:text-ok-400' : 'text-critical-600 dark:text-critical-400')}>
                      {direction === 'up' ? (
                        <TrendingUp className="h-3 w-3" />
                      ) : (
                        <TrendingDown className="h-3 w-3" />
                      )}
                      {change}%
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}