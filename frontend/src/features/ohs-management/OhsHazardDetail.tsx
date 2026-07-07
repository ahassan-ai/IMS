import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, Edit } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Tabs } from '@/components/ui/Tabs';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { Badge } from '@/components/ui/Badge';
import type { OhsHazard } from '@/types';
import { ohsService } from '@/services/ohs.service';

export default function OhsHazardDetail() {
  const { t } = useTranslation();
  const { id } = useParams();
  const navigate = useNavigate();
  const [hazard, setHazard] = useState<OhsHazard | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      ohsService.getHazardById(id).then(setHazard).finally(() => setLoading(false));
    }
  }, [id]);

  if (loading || !hazard) return <div className="p-8 text-center text-gray-500">{t('common.loading')}</div>;

  const riskColors: Record<string, 'danger' | 'warning' | 'info' | 'success'> = {
    critical: 'danger', high: 'warning', medium: 'info', low: 'success', very_low: 'success',
  };

  const tabs = [
    { id: 'details', label: t('common.details'), content: (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card title={t('ohs.hazardNumber')} value={hazard.hazardNumber} />
          <Card title={t('common.title')} value={hazard.title} />
          <Card title={t('ohs.riskLevel')} value={hazard.riskLevel ? <Badge variant={riskColors[hazard.riskLevel] || 'default'}>{t('ohs.' + hazard.riskLevel.toLowerCase())}</Badge> : '-'} />
          <Card title={t('ohs.location')} value={hazard.location || '-'} />
          <Card title={t('ohs.identificationDate')} value={new Date(hazard.identificationDate).toLocaleDateString()} />
          <Card title={t('common.status')} value={<StatusBadge status={hazard.status} type="ohs-hazard" />} />
        </div>
        {hazard.description && (
          <Card title={t('ohs.description')}>
            <p className="text-gray-600 dark:text-gray-400">{hazard.description}</p>
          </Card>
        )}
        <Card title={t('ohs.controlMeasures')}>
          <p className="text-gray-600 dark:text-gray-400">{hazard.controlMeasures || t('common.noData')}</p>
        </Card>
      </div>
    )},
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={() => navigate('/ohs/hazards')} icon={<ArrowLeft className="h-4 w-4" />}>{t('common.back')}</Button>
          <h1 className="text-2xl font-bold">{hazard.title}</h1>
        </div>
        <Button onClick={() => navigate(`/ohs/hazards/${id}/edit`)} icon={<Edit className="h-4 w-4" />}>{t('common.edit')}</Button>
      </div>
      <Tabs tabs={tabs} defaultTab="details" />
    </div>
  );
}
