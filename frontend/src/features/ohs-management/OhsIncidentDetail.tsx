import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, Edit } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Tabs } from '@/components/ui/Tabs';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { Badge } from '@/components/ui/Badge';
import type { OhsIncident } from '@/types';
import { ohsService } from '@/services/ohs.service';

export default function OhsIncidentDetail() {
  const { t } = useTranslation();
  const { id } = useParams();
  const navigate = useNavigate();
  const [incident, setIncident] = useState<OhsIncident | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      ohsService.getIncidentById(id).then(setIncident).finally(() => setLoading(false));
    }
  }, [id]);

  if (loading || !incident) return <div className="p-8 text-center text-gray-500">{t('common.loading')}</div>;

  const severityColors: Record<string, 'danger' | 'warning' | 'info' | 'success'> = {
    critical: 'danger', major: 'warning', minor: 'info', negligible: 'success',
  };

  const tabs = [
    { id: 'details', label: t('common.details'), content: (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card title={t('ohs.incidentNumber')} value={incident.incidentNumber} />
          <Card title={t('common.title')} value={incident.title} />
<Card title={t('ohs.incidentType')} value={incident.incidentType ? <Badge variant="info">{t(`ohs.${incident.incidentType.toLowerCase()}`)}</Badge> : '-'} />
<Card title={t('ohs.severity')} value={incident.severity ? <Badge variant={severityColors[incident.severity] || 'default'}>{t('ohs.' + incident.severity.toLowerCase())}</Badge> : '-'} />
          <Card title={t('ohs.date')} value={incident.incidentDate ? new Date(incident.incidentDate).toLocaleDateString() : '-'} />
          <Card title={t('ohs.location')} value={incident.location || '-'} />
          <Card title={t('common.status')} value={<StatusBadge status={incident.status} type="ohs-incident" />} />
        </div>
        {incident.description && (
          <Card title={t('ohs.description')}>
            <p className="text-gray-600 dark:text-gray-400">{incident.description}</p>
          </Card>
        )}
      </div>
    )},
    { id: 'investigations', label: t('ohs.investigations'), content: (
      <div className="space-y-3">
        {(incident.investigations || []).length === 0 ? (
          <div className="text-center py-8 text-gray-500">{t('common.noData')}</div>
        ) : (
          (incident.investigations || []).map((inv, i) => (
            <div key={i} className="bg-white dark:bg-gray-900 rounded-xl border dark:border-gray-800 p-4">
              <p className="font-medium text-gray-900 dark:text-gray-100">{inv.findings}</p>
              <div className="flex gap-4 mt-2 text-sm text-gray-500">
                <span>{t('ohs.investigator')}: {(inv as any).investigator?.fullName || (inv as any).investigatorId || '-'}</span>
                <span>{new Date((inv as any).investigatedAt).toLocaleDateString()}</span>
              </div>
              <div className="mt-2 flex gap-2">
                <span className="text-xs font-medium">{t('ohs.rootCause')}:</span>
                <span className="text-xs text-gray-500">{inv.rootCause || '-'}</span>
              </div>
            </div>
          ))
        )}
      </div>
    )},
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={() => navigate('/ohs/incidents')} icon={<ArrowLeft className="h-4 w-4" />}>{t('common.back')}</Button>
          <h1 className="text-2xl font-bold">{incident.title}</h1>
        </div>
        <Button onClick={() => navigate(`/ohs/incidents/${id}/edit`)} icon={<Edit className="h-4 w-4" />}>{t('common.edit')}</Button>
      </div>
      <Tabs tabs={tabs} defaultTab="details" />
    </div>
  );
}
