import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { capaService } from '@/services/capa.service';
import type { EffectivenessEvaluation } from '@/types';
import toast from 'react-hot-toast';
import { clsx } from 'clsx';

const ratings = ['highly_effective', 'effective', 'partially_effective', 'not_effective', 'not_assessed'];

interface Props {
  capaId: string;
}

export function EffectivenessEvaluation({ capaId }: Props) {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [rating, setRating] = useState('');
  const [notes, setNotes] = useState('');

  const evaluationMutation = useMutation({
    mutationFn: () => capaService.evaluateEffectiveness(capaId, { rating, notes } as unknown as Partial<EffectivenessEvaluation>),
    onSuccess: () => {
      toast.success(t('common.success'));
      queryClient.invalidateQueries({ queryKey: ['capa', capaId] });
    },
    onError: () => toast.error(t('common.error')),
  });

  return (
    <div className="space-y-6">
      <Card title={t('capa.effectivenessCriteria')}>
        <ul className="list-disc list-inside space-y-1 text-sm text-gray-600 dark:text-gray-400">
          <li>Has the root cause been eliminated?</li>
          <li>Have corrective actions been implemented effectively?</li>
          <li>Is there evidence of sustained improvement?</li>
          <li>Has the risk of recurrence been reduced?</li>
        </ul>
      </Card>

      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">{t('capa.effectivenessRating')}</label>
        <div className="flex flex-wrap gap-2">
          {ratings.map((r) => (
            <button key={r} onClick={() => setRating(r)}
              className={clsx('px-4 py-2 rounded-lg text-sm font-medium border transition-colors',
                rating === r ? 'bg-primary-50 border-primary-500 text-primary-700' : 'border-gray-300 text-gray-600 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-400'
              )}>
              {t(`capa.effectiveness.${r}`)}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label htmlFor="evaluationNotes" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{t('capa.evaluationNotes')}</label>
        <textarea id="evaluationNotes" className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm dark:bg-gray-900 dark:border-gray-600" rows={4}
          value={notes} onChange={(e) => setNotes(e.target.value)} placeholder={t('capa.evaluationNotes')} />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{t('capa.evidenceEffectiveness')}</label>
        <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-6 text-center">
          <p className="text-sm text-gray-500">{t('common.upload')}</p>
        </div>
      </div>

      <Button onClick={() => evaluationMutation.mutate()} loading={evaluationMutation.isPending} disabled={!rating}>{t('common.submit')}</Button>
    </div>
  );
}
