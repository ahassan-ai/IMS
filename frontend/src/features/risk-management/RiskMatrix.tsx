import { useTranslation } from 'react-i18next';
import { clsx } from 'clsx';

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

export default function RiskMatrix() {
  const { t } = useTranslation();

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">{t('riskMatrix.title')}</h1>

      <div className="bg-white dark:bg-gray-900 rounded-xl border dark:border-gray-800 p-6 overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">{t('risk.likelihood')} \\ {t('risk.impact')}</th>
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
                  return (
                    <td key={`${li}-${ii}`} className={clsx('px-4 py-3 text-center text-sm font-bold', getCellColor(lvl, imp))}>
                      {lvl * imp}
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
    </div>
  );
}
