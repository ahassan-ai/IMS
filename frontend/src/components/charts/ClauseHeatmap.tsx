import { clsx } from 'clsx';
import { useTranslation } from 'react-i18next';
import type { ClauseHeatmapData } from '@/types';

interface ClauseHeatmapProps {
  data: ClauseHeatmapData[];
  loading?: boolean;
}

function getColor(value: number): string {
  if (value >= 90) return 'bg-ok-500';
  if (value >= 75) return 'bg-ok-400';
  if (value >= 60) return 'bg-warning-400';
  if (value >= 40) return 'bg-warning-500';
  return 'bg-critical-500';
}

function getTextColor(value: number): string {
  return value < 60 ? 'text-white' : 'text-gray-900';
}

export function ClauseHeatmap({ data, loading }: ClauseHeatmapProps) {
  const { t } = useTranslation();

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64 text-gray-400">
        <div className="flex items-center gap-2">
          <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary-500 border-t-transparent" />
          <span className="text-sm">{t('common.loading')}</span>
        </div>
      </div>
    );
  }

  if (!data.length) {
    return (
      <div className="flex items-center justify-center h-64 text-gray-400">
        {t('common.noData')}
      </div>
    );
  }

  const departments = data[0]?.departments.map((d) => d.department) || [];

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr>
            <th className="px-3 py-2 text-left text-xs font-medium text-gray-500">
              {t('findings.clause')}
            </th>
            {departments.map((dept) => (
              <th
                key={dept}
                className="px-3 py-2 text-center text-xs font-medium text-gray-500"
              >
                {dept}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row) => (
            <tr key={row.clause}>
              <td className="px-3 py-2 text-sm text-gray-700 dark:text-gray-300 font-medium whitespace-nowrap">
                {row.clause}
              </td>
              {departments.map((dept) => {
                const deptData = row.departments.find(
                  (d) => d.department === dept
                );
                const value = deptData?.compliance ?? 0;
                return (
                  <td key={dept} className="px-1 py-1">
                    <div
                      className={clsx(
                        'rounded px-2 py-1.5 text-center text-xs font-medium',
                        getColor(value),
                        getTextColor(value)
                      )}
                    >
                      {value.toFixed(0)}%
                    </div>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
