import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Activity, AlertTriangle, TrendingUp, Loader2, RefreshCw } from 'lucide-react';
import { clsx } from 'clsx';
import { aiService } from '@/services/ai.service';
import { ncrService } from '@/services/ncr.service';
import { Button } from '@/components/ui/Button';

interface Anomaly {
  description: string;
  severity: string;
  affectedDepartments: string;
  confidenceScore: number;
  trendDirection: string;
  investigationPriority: string;
}

export function AnomalyDetectionWidget() {
  const { t, i18n } = useTranslation();
  const [anomalies, setAnomalies] = useState<Anomaly[]>([]);
  const [loading, setLoading] = useState(false);
  const [expanded, setExpanded] = useState(false);

  const fetchAnomalies = async () => {
    setLoading(true);
    try {
      const ncrData = await ncrService.getAll({ limit: '100', sortBy: 'createdAt', sortOrder: 'DESC' });
      const rawData = (ncrData.data || []) as unknown as Record<string, unknown>[];
      const ncrHistory = JSON.stringify(rawData.map((n) => {
        const audit = n.audit as Record<string, unknown> | undefined;
        return {
          description: n.description,
          riskLevel: n.riskLevel,
          status: n.status,
          department: audit?.department || n.department || 'N/A',
          createdAt: n.createdAt,
          closedDate: n.closedDate,
        };
      }));
      const result = await aiService.detectAnomalies({ ncrHistory, language: i18n.language });
      const data = result?.structuredData || result as unknown as Record<string, unknown>;
      const detected = (data?.anomalies || data?.items || [data]) as Anomaly[];
      setAnomalies(detected.filter(Boolean));
    } catch {
      setAnomalies([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnomalies();
  }, []);

  const displayAnomalies = expanded ? anomalies : anomalies.slice(0, 3);

  return (
    <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 p-4">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Activity className="h-5 w-5 text-cyan-500" />
          <h3 className="font-semibold text-sm">{t('dashboard.anomalyDetection') || 'Anomaly Detection'}</h3>
        </div>
        <Button variant="ghost" size="sm" onClick={fetchAnomalies} disabled={loading} className="p-1">
          <RefreshCw className={clsx('h-4 w-4', loading && 'animate-spin')} />
        </Button>
      </div>
      {loading ? (
        <div className="flex items-center justify-center py-8">
          <Loader2 className="h-6 w-6 animate-spin text-gray-400" />
        </div>
      ) : displayAnomalies.length === 0 ? (
        <p className="text-sm text-gray-400 text-center py-4">{t('dashboard.noAnomalies') || 'No anomalies detected'}</p>
      ) : (
        <div className="space-y-2">
          {displayAnomalies.map((a, i) => (
            <div key={i} className={clsx(
              'p-3 rounded-lg border text-sm',
              a.severity === 'critical' && 'border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-900/20',
              a.severity === 'major' && 'border-orange-200 bg-orange-50 dark:border-orange-800 dark:bg-orange-900/20',
              a.severity !== 'critical' && a.severity !== 'major' && 'border-amber-200 bg-amber-50 dark:border-amber-800 dark:bg-amber-900/20',
            )}>
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-xs truncate">{a.description}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{a.affectedDepartments}</p>
                </div>
                {a.confidenceScore && (
                  <span className={clsx(
                    'text-xs font-semibold px-1.5 py-0.5 rounded',
                    a.confidenceScore >= 0.7 ? 'text-red-600 bg-red-100 dark:text-red-400 dark:bg-red-900/30' : 'text-amber-600 bg-amber-100 dark:text-amber-400'
                  )}>
                    {Math.round(a.confidenceScore * 100)}%
                  </span>
                )}
              </div>
              <div className="flex items-center gap-3 mt-1.5">
                <span className={clsx(
                  'text-xs px-1.5 py-0.5 rounded font-medium',
                  a.severity === 'critical' && 'bg-red-200 text-red-700 dark:bg-red-800 dark:text-red-200',
                  a.severity === 'major' && 'bg-orange-200 text-orange-700 dark:bg-orange-800 dark:text-orange-200',
                )}>{a.severity}</span>
                {a.trendDirection && (
                  <span className="flex items-center gap-0.5 text-xs text-gray-500">
                    <TrendingUp className="h-3 w-3" /> {a.trendDirection}
                  </span>
                )}
              </div>
            </div>
          ))}
          {anomalies.length > 3 && (
            <button onClick={() => setExpanded(!expanded)} className="text-xs text-primary-600 hover:underline w-full text-center mt-1">
              {expanded ? t('common.less') : `${t('common.more')} (${anomalies.length - 3})`}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
