import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Edit } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Tabs } from '@/components/ui/Tabs';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { EffectivenessEvaluation } from './EffectivenessEvaluation';
import { capaService } from '@/services/capa.service';
import LoadingSpinner from '@/components/ui/LoadingSpinner';

export default function CapaDetail() {
  const { t } = useTranslation();
  const { id } = useParams();
  const navigate = useNavigate();

  const { data: capa, isLoading } = useQuery({
    queryKey: ['capa', id],
    queryFn: () => capaService.getById(id!),
    enabled: !!id,
  });

  if (isLoading) return <LoadingSpinner />;
  if (!capa) return <p className="text-center text-gray-500">{t('common.noData')}</p>;

  const tabs = [
    { id: 'overview', label: t('common.overview'), content: (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card title={t('capa.capaReference')} value={capa.reference} />
          <Card title={t('capa.capaType')} value={t(`capa.${capa.type}`)} />
          <Card title={t('capa.statusLabel')} value={<StatusBadge status={capa.status} type="capa" />} />
          <Card title={t('capa.sourceNcr')} value={capa.sourceNcr?.reference || capa.sourceNcrId || '-'} />
          <Card title={t('capa.targetDate')} value="-" />
          <Card title={t('capa.completionDate')} value="-" />
        </div>
        <Card title={t('capa.description')}>
          <p className="text-gray-600 dark:text-gray-400">{capa.description}</p>
        </Card>
        <Card title={t('capa.rootCause')}>
          <p className="text-gray-600 dark:text-gray-400">{capa.rootCause || '-'}</p>
        </Card>
      </div>
    )},
    { id: 'actions', label: t('capa.actionItems'), content: (
      <div className="space-y-3">
        {capa.actions?.length ? capa.actions.map((action, i) => (
          <div key={action.id || i} className="bg-white dark:bg-gray-900 rounded-xl border dark:border-gray-800 p-4 flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-900 dark:text-gray-100">{action.description}</p>
              <p className="text-xs text-gray-500">{t('capa.responsiblePerson')}: {action.responsiblePerson?.fullName || '-'} | {t('capa.targetDate')}: {action.targetDate}</p>
            </div>
            <StatusBadge status={action.status} type="capa" />
          </div>
        )) : <p className="text-gray-500 text-sm">{t('common.noData')}</p>}
      </div>
    )},
    { id: 'effectiveness', label: t('capa.effectivenessEvaluation'), content: <EffectivenessEvaluation capaId={id!} /> },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={() => navigate('/capa')} icon={<ArrowLeft className="h-4 w-4" />}>{t('common.back')}</Button>
          <div>
            <h1 className="text-2xl font-bold">{capa.reference}</h1>
            <p className="text-gray-500">{capa.title}</p>
          </div>
        </div>
        <Button onClick={() => navigate(`/capa/${id}/edit`)} icon={<Edit className="h-4 w-4" />}>{t('common.edit')}</Button>
      </div>
      <Tabs tabs={tabs} defaultTab="overview" />
    </div>
  );
}
