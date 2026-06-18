import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, Edit, AlertTriangle, Plus } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Tabs } from '@/components/ui/Tabs';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { Badge } from '@/components/ui/Badge';
import type { Risk } from '@/types';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import toast from 'react-hot-toast';
import { riskService } from '@/services/risk.service';

export default function RiskDetail() {
  const { t } = useTranslation();
  const { id } = useParams();
  const navigate = useNavigate();
  const [risk, setRisk] = useState<Risk | null>(null);
  const [loading, setLoading] = useState(true);
  const [showEscalate, setShowEscalate] = useState(false);
  const [escalationReason, setEscalationReason] = useState('');

  useEffect(() => {
    if (id) {
      riskService.getById(id).then(setRisk).finally(() => setLoading(false));
    }
  }, [id]);

  const handleEscalate = async () => {
    if (!id) return;
    await riskService.escalate(id, { reason: escalationReason });
    const updated = await riskService.getById(id);
    setRisk(updated);
    setShowEscalate(false);
    setEscalationReason('');
    toast.success(t('risk.escalated'));
  };

  if (loading || !risk) return <div className="p-8 text-center text-gray-500">{t('common.loading')}</div>;

  const levelColors: Record<string, 'danger' | 'warning' | 'info' | 'success'> = {
    critical: 'danger', high: 'warning', medium: 'info', low: 'success', very_low: 'success',
  };

  const tabs = [
    { id: 'details', label: t('common.details'), content: (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card title={t('risk.riskTitle')} value={risk.title} />
          <Card title={t('risk.riskCategory')} value={t('risk.' + risk.category)} />
          <Card title={t('risk.riskLevel')} value={<Badge variant={levelColors[risk.riskLevel] || 'default'}>{t('risk.' + risk.riskLevel)}</Badge>} />
          <Card title={t('risk.riskScore')} value={String(risk.riskScore)} />
          <Card title={t('risk.likelihood')} value={`${risk.likelihood} / 5`} />
          <Card title={t('risk.impact')} value={`${risk.impact} / 5`} />
          <Card title={t('risk.riskStatus')} value={<StatusBadge status={risk.status} type="risk" />} />
          <Card title={t('risk.riskOwner')} value={risk.riskOwner?.fullName || risk.riskOwnerId} />
          <Card title={t('risk.department')} value={risk.department?.name || risk.departmentId} />
        </div>
        <Card title={t('risk.riskDescription')}>
          <p className="text-gray-600 dark:text-gray-400">{risk.description}</p>
        </Card>
      </div>
    )},
    { id: 'controls', label: t('risk.controlMeasures'), content: (
      <div className="space-y-3">
        {(risk.controlMeasures || []).map((c, i) => (
          <div key={i} className="bg-white dark:bg-gray-900 rounded-xl border dark:border-gray-800 p-4 flex justify-between items-center">
            <div>
              <p className="font-medium text-gray-900 dark:text-gray-100">{c.description}</p>
              <p className="text-sm text-gray-500">{t('risk.controlOwner')}: {c.owner?.fullName || c.ownerId}</p>
            </div>
            <Badge variant={c.effectiveness === 'high' ? 'success' : 'warning'} size="sm">{t('risk.controlEffectiveness')}: {c.effectiveness}</Badge>
          </div>
        ))}
      </div>
    )},
    { id: 'escalations', label: t('risk.escalations'), content: (
      <div className="space-y-4">
        <div className="flex justify-end">
          <Button size="sm" onClick={() => setShowEscalate(true)} icon={<AlertTriangle className="h-4 w-4" />}>{t('risk.escalate')}</Button>
        </div>
        {(risk.escalations || []).length === 0 ? (
          <div className="text-center py-8 text-gray-500">{t('common.noData')}</div>
        ) : (
          (risk.escalations || []).map((esc, i) => (
            <div key={i} className="bg-white dark:bg-gray-900 rounded-xl border dark:border-gray-800 p-4">
              <p className="text-sm font-medium">{esc.reason}</p>
              <p className="text-xs text-gray-500">{esc.escalatedTo?.fullName || esc.escalatedToId} | {new Date(esc.escalatedAt).toLocaleDateString()}</p>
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
          <Button variant="ghost" onClick={() => navigate('/risks')} icon={<ArrowLeft className="h-4 w-4" />}>{t('common.back')}</Button>
          <h1 className="text-2xl font-bold">{risk.title}</h1>
        </div>
        <Button onClick={() => navigate(`/risks/${id}/edit`)} icon={<Edit className="h-4 w-4" />}>{t('common.edit')}</Button>
      </div>
      <Tabs tabs={tabs} defaultTab="details" />

      <Modal isOpen={showEscalate} onClose={() => setShowEscalate(false)} title={t('risk.escalate')}>
        <div className="space-y-4">
          <p className="text-sm text-gray-500">{t('risk.escalationReason')}</p>
          <textarea
            value={escalationReason}
            onChange={(e) => setEscalationReason(e.target.value)}
            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm dark:bg-gray-900 dark:border-gray-600 dark:text-gray-100"
            rows={3}
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setShowEscalate(false)}>{t('common.cancel')}</Button>
            <Button onClick={handleEscalate} disabled={!escalationReason.trim()}>{t('risk.escalate')}</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
