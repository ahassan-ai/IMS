import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { clsx } from 'clsx';
import { useQuery } from '@tanstack/react-query';
import { ncrService } from '@/services/ncr.service';
import type { Ncr } from '@/types';

const columns = ['issued', 'acknowledged', 'under_investigation', 'action_planned', 'implemented', 'verified', 'closed'];

export function NcrKanban() {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const { data: allNcrs } = useQuery({
    queryKey: ['ncrs'],
    queryFn: () => ncrService.getAll({ limit: '100' }),
  });

  const cards = allNcrs?.data || [];

  return (
    <div className="flex gap-4 overflow-x-auto pb-4">
      {columns.map((col) => {
        const colCards = cards.filter((n: Ncr & { title?: string; severity?: string; riskLevel?: string; department?: { id?: string; name?: string } }) => n.status === col);
        return (
          <div key={col} className="flex-shrink-0 w-64">
            <div className="bg-gray-100 dark:bg-gray-800 rounded-lg p-3">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300">{t(`ncr.status.${col}`)}</h3>
                <span className="text-xs text-gray-500 bg-gray-200 dark:bg-gray-700 px-2 py-0.5 rounded-full">{colCards.length}</span>
              </div>
              <div className="space-y-2 min-h-[200px]">
                {colCards.map((card: Ncr & { title?: string; severity?: string; riskLevel?: string; department?: { id?: string; name?: string } }) => (
                  <div key={card.id} onClick={() => navigate(`/ncrs/${card.id}`)}
                    className="bg-white dark:bg-gray-900 rounded-lg p-3 shadow-sm border dark:border-gray-700 cursor-pointer hover:shadow-md transition-shadow">
                    <p className="text-sm font-medium text-gray-900 dark:text-gray-100 mb-2">{card.title}</p>
                    <div className="flex items-center justify-between">
                      <span className={clsx('text-xs px-2 py-0.5 rounded-full', (card.severity || card.riskLevel) === 'major' ? 'bg-warning-100 text-warning-700' : 'bg-blue-100 text-blue-700')}>{card.severity || card.riskLevel}</span>
                      <span className="text-xs text-gray-500">{card.department?.name || ''}</span>
                    </div>
                  </div>
                ))}
                {colCards.length === 0 && (
                  <div className="border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-lg p-4 text-center">
                    <p className="text-xs text-gray-400">{t('common.noData')}</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
