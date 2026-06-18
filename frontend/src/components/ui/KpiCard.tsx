import { clsx } from 'clsx';
import type { ReactNode } from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';

interface KpiCardProps {
  title: string;
  value: string | number;
  icon: ReactNode;
  suffix?: string;
  trend?: {
    value: number;
    direction: 'up' | 'down';
    label: string;
  };
  color?: 'blue' | 'green' | 'amber' | 'red' | 'purple' | 'teal' | 'indigo';
  loading?: boolean;
  onClick?: () => void;
}

const colorMap = {
  blue: 'bg-blue-50 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400',
  green: 'bg-ok-50 text-ok-600 dark:bg-ok-900/30 dark:text-ok-400',
  amber: 'bg-warning-50 text-warning-600 dark:bg-warning-900/30 dark:text-warning-400',
  red: 'bg-critical-50 text-critical-600 dark:bg-critical-900/30 dark:text-critical-400',
  purple: 'bg-purple-50 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400',
  teal: 'bg-teal-50 text-teal-600 dark:bg-teal-900/30 dark:text-teal-400',
  indigo: 'bg-indigo-50 text-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-400',
};

export function KpiCard({
  title,
  value,
  icon,
  suffix,
  trend,
  color = 'blue',
  loading,
  onClick,
}: KpiCardProps) {
  return (
    <div
      className={clsx(
        'rounded-xl border bg-white p-5 shadow-sm transition-all dark:bg-gray-900 dark:border-gray-800',
        onClick && 'cursor-pointer hover:shadow-md'
      )}
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
    >
      {loading ? (
        <div className="animate-pulse space-y-3">
          <div className="h-4 w-24 bg-gray-200 dark:bg-gray-700 rounded" />
          <div className="h-8 w-16 bg-gray-200 dark:bg-gray-700 rounded" />
        </div>
      ) : (
        <>
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-medium text-gray-500 dark:text-gray-400">
              {title}
            </span>
            <div className={clsx('rounded-lg p-2', colorMap[color])}>
              {icon}
            </div>
          </div>
          <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
            {value}{suffix}
          </p>
          {trend && (
            <div className="flex items-center gap-1 mt-2">
              {trend.direction === 'up' ? (
                <TrendingUp className="h-4 w-4 text-ok-500" />
              ) : (
                <TrendingDown className="h-4 w-4 text-critical-500" />
              )}
              <span
                className={clsx(
                  'text-sm font-medium',
                  trend.direction === 'up'
                    ? 'text-ok-600 dark:text-ok-400'
                    : 'text-critical-600 dark:text-critical-400'
                )}
              >
                {trend.value}%
              </span>
              <span className="text-sm text-gray-500">{trend.label}</span>
            </div>
          )}
        </>
      )}
    </div>
  );
}
