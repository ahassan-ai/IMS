import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Loader2 } from 'lucide-react';
import { clsx } from 'clsx';
import { PageHeader } from '@/components/layout/PageHeader';
import { riskService } from '@/services/risk.service';

const likelihoods = ['rare', 'unlikely', 'possible', 'likely', 'veryLikely'];
const impacts = ['negligible', 'minor', 'moderate', 'major', 'catastrophic'];

const getCellColor = (likelihood: number, impact: number) => {
  const score = likelihood * impact;
  if (score >= 20) return 'bg-critical-500 text-white';
  if (score >= 12) return 'bg-critical-400 text-white';
  if (score >= 8) return 'bg-warning-500 text-white';
  if (score >= 5) return 'bg-warning-400';
  if (score >= 3) return 'bg-ok-400';
  return 'bg-ok-500 text-white';
};

interface RiskItem {
  id: string;
  title?: string;
  code?: string;
  likelihood?: number;
  impact?: number;
  riskLevel?: string;
}

export default function RiskMatrix() {
  const { t } = useTranslation();
  const [risks, setRisks] = useState<RiskItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    riskService.getAll({ limit: '1000' })
      .then((res) => {
        const data = Array.isArray(res) ? res : (res as { data?: RiskItem[] }).data || [];
        setRisks(data);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const getRiskCount = (likeIdx: number, impIdx: number) => {
    const lvl = likeIdx + 1;
    const imp = impIdx + 1;
    return risks.filter((r) => {
      if (r.likelihood !== undefined && r.impact !== undefined) {
        return r.likelihood === lvl && r.impact === imp;
      }
      const scoreMap: Record<string, [number, number]> = {
        critical: [5, 5], veryHigh: [4, 4], high: [3, 3],
        medium: [2, 2], low: [1, 1],
      };
      const mapped = r.riskLevel?.toLowerCase().replace(/\s/g, '');
      if (mapped && scoreMap[mapped]) {
        const [ml, mi] = scoreMap[mapped];
        return ml === lvl && mi === imp;
      }
      return false;
    }).length;
  };

  return (
    <PageHeader
      actions={
        <div className="flex items-center gap-2">
          {loading && <Loader2 className="h-5 w-5 animate-spin text-gray-400" />}
          {!loading && <span className="text-sm text-gray-500">{risks.length} risks mapped</span>}
        </div>
      }
    >

      <div className="bg-white dark:bg-gray-900 rounded-xl border dark:border-gray-800 p-6 overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">{t('risk.likelihood')} \ {t('risk.impact')}</th>
              {impacts.map((imp) => (
                <th key={imp} className="px-4 py-2 text-center text-xs font-medium text-gray-500 uppercase">{t(`riskMatrix.${imp}`)}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {likelihoods.map((like, li) => (
              <tr key={like}>
                <td className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 whitespace-nowrap">{t(`riskMatrix.${like}`)}</td>
                {impacts.map((_, ii) => {
                  const lvl = li + 1;
                  const imp = ii + 1;
                  const count = getRiskCount(li, ii);
                  return (
                    <td key={`${li}-${ii}`} className={clsx('px-4 py-3 text-center text-sm font-bold relative', getCellColor(lvl, imp))}>
                      {lvl * imp}
                      {count > 0 && (
                        <span className="absolute -top-1.5 -right-1.5 inline-flex items-center justify-center w-5 h-5 text-xs font-bold text-white bg-gray-900 dark:bg-white dark:text-gray-900 rounded-full">
                          {count}
                        </span>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>

        <div className="flex items-center gap-6 mt-6 pt-4 border-t dark:border-gray-800">
          <div className="flex items-center gap-2"><div className="w-4 h-4 rounded bg-ok-500" /> <span className="text-xs text-gray-500">Low (1-4)</span></div>
          <div className="flex items-center gap-2"><div className="w-4 h-4 rounded bg-ok-400" /> <span className="text-xs text-gray-500">Medium (5-6)</span></div>
          <div className="flex items-center gap-2"><div className="w-4 h-4 rounded bg-warning-400" /> <span className="text-xs text-gray-500">High (8-10)</span></div>
          <div className="flex items-center gap-2"><div className="w-4 h-4 rounded bg-critical-400" /> <span className="text-xs text-gray-500">Very High (12-16)</span></div>
          <div className="flex items-center gap-2"><div className="w-4 h-4 rounded bg-critical-500" /> <span className="text-xs text-gray-500">Critical (20-25)</span></div>
        </div>
      </div>
    </PageHeader>
  );
}
