import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Edit } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Tabs } from '@/components/ui/Tabs';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { Badge } from '@/components/ui/Badge';
import { ncrService } from '@/services/ncr.service';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import toast from 'react-hot-toast';

export default function NcrDetail() {
  const { t } = useTranslation();
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data: ncr, isLoading } = useQuery({
    queryKey: ['ncr', id],
    queryFn: () => ncrService.getById(id!),
    enabled: !!id,
  });

  const investigationMutation = useMutation({
    mutationFn: (data: { findings: string; investigatedById: string }) => ncrService.submitInvestigation(id!, data),
    onSuccess: () => {
      toast.success(t('common.success'));
      queryClient.invalidateQueries({ queryKey: ['ncr', id] });
    },
    onError: () => toast.error(t('common.error')),
  });

  const verificationMutation = useMutation({
    mutationFn: (data: { method: string; result: string; verifiedById: string }) => ncrService.submitVerification(id!, data),
    onSuccess: () => {
      toast.success(t('common.success'));
      queryClient.invalidateQueries({ queryKey: ['ncr', id] });
    },
    onError: () => toast.error(t('common.error')),
  });

  if (isLoading) return <LoadingSpinner />;
  if (!ncr) return <p className="text-center text-gray-500">{t('common.noData')}</p>;

  const overviewContent = (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card title={t('ncr.ncrReference')} value={ncr.reference} />
        <Card title={t('ncr.severity')} value={<Badge variant={ncr.severity === 'critical' ? 'danger' : 'warning'}>{t(`finding.severity.${ncr.severity}`)}</Badge>} />
        <Card title={t('ncr.statusLabel')} value={<StatusBadge status={ncr.status} type="ncr" />} />
        <Card title={t('ncr.department')} value={ncr.department?.name || '-'} />
        <Card title={t('ncr.identifiedDate')} value={ncr.identifiedDate} />
        <Card title={t('ncr.dueDate')} value={ncr.dueDate} />
      </div>
      <Card title={t('ncr.ncDescription')}>
        <p className="text-gray-600 dark:text-gray-400">{ncr.description}</p>
      </Card>
      <Card title={t('ncr.immediateAction')}>
        <p className="text-gray-600 dark:text-gray-400">{ncr.immediateAction || '-'}</p>
      </Card>
    </div>
  );

  const investigationContent = (
    <div className="space-y-4">
      {ncr.investigation ? (
        <>
          <Card title={t('ncr.rootCauseAnalysis')}>
            <p className="text-sm text-gray-500 mb-2">{t('ncr.rootCauseMethodLabel')}: {ncr.rootCauseMethod || '-'}</p>
            <p className="text-gray-600 dark:text-gray-400">{ncr.investigation.findings}</p>
          </Card>
          <div className="grid grid-cols-2 gap-4">
            <Card title={t('ncr.investigatedBy')} value={ncr.investigation.investigatedBy?.fullName || '-'} />
            <Card title={t('ncr.investigationDate')} value={ncr.investigation.investigationDate} />
          </div>
        </>
      ) : (
        <div className="space-y-4">
          <Card title={t('ncr.rootCauseAnalysis')}>
            <p className="text-gray-500 text-sm">{t('common.noData')}</p>
          </Card>
          <Button onClick={() => investigationMutation.mutate({ findings: t('ncr.rootCauseDescription'), investigatedById: '' })} loading={investigationMutation.isPending}>
            {t('ncr.submitInvestigation')}
          </Button>
        </div>
      )}
    </div>
  );

  const verificationContent = (
    <div className="space-y-4">
      {ncr.verification ? (
        <>
          <Card title={t('ncr.verificationMethod')}>
            <p className="text-gray-600 dark:text-gray-400">{ncr.verification.method}</p>
          </Card>
          <Card title={t('ncr.verificationResult')}>
            <p className="text-gray-600 dark:text-gray-400">{ncr.verification.result}</p>
          </Card>
        </>
      ) : (
        <div className="space-y-4">
          <Card title={t('ncr.verificationMethod')}>
            <p className="text-gray-500 text-sm">{t('common.noData')}</p>
          </Card>
          <Button onClick={() => verificationMutation.mutate({ method: '', result: t('ncr.verificationResult'), verifiedById: '' })} loading={verificationMutation.isPending}>
            {t('ncr.submitVerification')}
          </Button>
        </div>
      )}
    </div>
  );

  const tabs = [
    { id: 'overview', label: t('common.overview'), content: overviewContent },
    { id: 'investigation', label: t('ncr.investigation'), content: investigationContent },
    { id: 'verification', label: t('ncr.verification'), content: verificationContent },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={() => navigate('/ncrs')} icon={<ArrowLeft className="h-4 w-4" />}>{t('common.back')}</Button>
          <div>
            <h1 className="text-2xl font-bold">{ncr.reference}</h1>
            <p className="text-gray-500">{ncr.title}</p>
          </div>
        </div>
        <Button onClick={() => navigate(`/ncrs/${id}/edit`)} icon={<Edit className="h-4 w-4" />}>{t('common.edit')}</Button>
      </div>
      <Tabs tabs={tabs} defaultTab="overview" />
    </div>
  );
}
