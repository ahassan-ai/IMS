import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Edit } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Tabs } from '@/components/ui/Tabs';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { Badge } from '@/components/ui/Badge';
import { findingService } from '@/services/finding.service';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import toast from 'react-hot-toast';

export default function FindingDetail() {
  const { t } = useTranslation();
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data: finding, isLoading } = useQuery({
    queryKey: ['finding', id],
    queryFn: () => findingService.getById(id!),
    enabled: !!id,
  });

  const closeMutation = useMutation({
    mutationFn: (data: { closedDate: string; evidence?: string }) => findingService.close(id!, data),
    onSuccess: () => {
      toast.success(t('common.success'));
      queryClient.invalidateQueries({ queryKey: ['finding', id] });
      queryClient.invalidateQueries({ queryKey: ['findings'] });
    },
    onError: () => toast.error(t('common.error')),
  });

  if (isLoading) return <LoadingSpinner />;
  if (!finding) return <p className="text-center text-gray-500">{t('common.noData')}</p>;

  const tabs = [
    { id: 'details', label: t('common.details'), content: (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card title={t('findings.findingReference')} value={finding.findingNumber} />
        <Card title={t('findings.severity')} value={<Badge variant={finding.severity === 'critical' ? 'danger' : finding.severity === 'major' ? 'warning' : 'info'}>{t(`finding.severity.${finding.severity}`)}</Badge>} />
        <Card title={t('findings.status')} value={<StatusBadge status={finding.status} type="finding" />} />
        <Card title={t('findings.department')} value={finding.department?.name || '-'} />
        <Card title={t('findings.sourceAudit')} value={finding.audit?.auditNumber || finding.auditId || '-'} />
        <Card title="Clause" value={finding.clause ? `${finding.clause.clauseNumber} - ${finding.clause.title}` : finding.clauseId || '-'} />
        <Card title="Responsible User" value={finding.responsibleUser ? `${finding.responsibleUser.firstName || ''} ${finding.responsibleUser.lastName || ''}`.trim() || finding.responsibleUserId : '-'} />
        <Card title={t('findings.dueDate')} value={finding.dueDate ? new Date(finding.dueDate).toLocaleDateString() : '-'} />
        {finding.document && <Card title="Related Document" value={`${finding.document.code || ''} - ${finding.document.title}`.replace(/^ - /, '')} />}
        {finding.evidence && <Card title="Evidence" value={finding.evidence} />}
      </div>
    )},
    { id: 'description', label: t('common.description'), content: (
      <Card title={t('findings.findingDescription')}>
        <p className="text-gray-600 dark:text-gray-400">{finding.description}</p>
      </Card>
    )},
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={() => navigate('/findings')} icon={<ArrowLeft className="h-4 w-4" />}>{t('common.back')}</Button>
          <div>
            <h1 className="text-2xl font-bold">{finding.findingNumber}</h1>
            <p className="text-gray-500">{finding.description?.slice(0, 100)}</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button onClick={() => navigate(`/findings/${id}/edit`)} icon={<Edit className="h-4 w-4" />}>{t('common.edit')}</Button>
          {finding.status !== 'closed' && (
            <Button variant="outline" onClick={() => closeMutation.mutate({ closedDate: new Date().toISOString() })} loading={closeMutation.isPending}>
              {t('findings.close')}
            </Button>
          )}
        </div>
      </div>
      <Tabs tabs={tabs} defaultTab="details" />
    </div>
  );
}
