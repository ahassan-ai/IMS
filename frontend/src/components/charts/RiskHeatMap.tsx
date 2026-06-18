import { useTranslation } from 'react-i18next';
import { clsx } from 'clsx';

interface RiskHeatMapData {
  category: string;
  [key: string]: any;
}

interface RiskHeatMapProps {
  heatmap: RiskHeatMapData[];
  categories: string[];
  levels: string[];
  overview: {
    total: number;
    highCount: number;
    mediumCount: number;
    lowCount: number;
    openCount: number;
    mitigatedCount: number;
    closedCount: number;
  };
}

const levelColors: Record<string, string> = {
  very_low: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300',
  low: 'bg-green-200 text-green-800 dark:bg-green-900/40 dark:text-green-300',
  medium: 'bg-yellow-200 text-yellow-800 dark:bg-yellow-900/40 dark:text-yellow-300',
  high: 'bg-orange-200 text-orange-800 dark:bg-orange-900/40 dark:text-orange-300',
  very_high: 'bg-red-200 text-red-800 dark:bg-red-900/40 dark:text-red-300',
  critical: 'bg-red-300 text-red-900 dark:bg-red-900/60 dark:text-red-200',
};

const levelLabels: Record<string, string> = {
  very_low: 'Very Low',
  low: 'Low',
  medium: 'Medium',
  high: 'High',
  very_high: 'Very High',
  critical: 'Critical',
};

export function RiskHeatMap({ heatmap, categories, levels, overview }: RiskHeatMapProps) {
  const { t } = useTranslation();

  const getCellIntensity = (count: number, level: string): string => {
    if (count === 0) return 'bg-gray-50 dark:bg-gray-800/50 text-gray-400 dark:text-gray-600';
    const idx = levels.indexOf(level);
    if (idx <= 1) return levelColors.very_low;
    if (idx === 2) return levelColors.medium;
    if (idx === 3) return levelColors.high;
    return levelColors.critical;
  };

  const getStatusColor = (value: number, type: 'good' | 'bad') => {
    if (value === 0) return 'text-gray-400';
    if (type === 'bad') {
      return value > 0 ? 'text-red-600 dark:text-red-400' : 'text-gray-400';
    }
    return value > 0 ? 'text-green-600 dark:text-green-400' : 'text-gray-400';
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="rounded-lg bg-gray-50 dark:bg-gray-800/50 p-3 text-center">
          <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{overview?.total || 0}</p>
          <p className="text-xs text-gray-500">{t('dashboard.totalRisks')}</p>
        </div>
        <div className="rounded-lg bg-red-50 dark:bg-red-900/20 p-3 text-center">
          <p className="text-2xl font-bold text-red-600 dark:text-red-400">{overview?.highCount || 0}</p>
          <p className="text-xs text-red-500">{t('dashboard.highRiskItems')}</p>
        </div>
        <div className="rounded-lg bg-yellow-50 dark:bg-yellow-900/20 p-3 text-center">
          <p className="text-2xl font-bold text-yellow-600 dark:text-yellow-400">{overview?.mediumCount || 0}</p>
          <p className="text-xs text-yellow-500">{t('dashboard.mediumRiskItems')}</p>
        </div>
        <div className="rounded-lg bg-green-50 dark:bg-green-900/20 p-3 text-center">
          <p className="text-2xl font-bold text-green-600 dark:text-green-400">{overview?.lowCount || 0}</p>
          <p className="text-xs text-green-500">{t('dashboard.lowRiskItems')}</p>
        </div>
      </div>

      {heatmap?.length > 0 ? (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr>
                <th className="px-3 py-2 text-left text-xs font-medium text-gray-500">{t('risk.riskCategory')}</th>
                {levels.map(lvl => (
                  <th key={lvl} className="px-3 py-2 text-center text-xs font-medium text-gray-500">
                    {levelLabels[lvl]}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {heatmap.map(row => (
                <tr key={row.category}>
                  <td className="px-3 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 capitalize whitespace-nowrap">
                    {row.category}
                  </td>
                  {levels.map(lvl => {
                    const count = Number(row[lvl] || 0);
                    return (
                      <td key={lvl} className="px-1 py-1">
                        <div className={clsx(
                          'rounded px-2 py-1.5 text-center text-xs font-medium',
                          getCellIntensity(count, lvl)
                        )}>
                          {count}
                        </div>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="flex items-center justify-center h-32 text-gray-400">
          {t('common.noData')}
        </div>
      )}
    </div>
  );
}