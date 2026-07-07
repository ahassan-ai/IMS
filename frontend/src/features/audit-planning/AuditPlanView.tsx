import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, FileText, Download, Printer, AlertTriangle, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { auditService } from '@/services/audit.service';
import type { Audit, User } from '@/types';

export default function AuditPlanView() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams();

  const { data: audit, isLoading, isError, refetch } = useQuery({
    queryKey: ['audit', id],
    queryFn: () => auditService.getById(id!),
    enabled: !!id,
  });

  if (isLoading) {
    return <div className="flex items-center justify-center py-20"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-500" /></div>;
  }

  if (isError) {
    return (
      <div className="flex flex-col items-center justify-center py-20 space-y-4">
        <AlertTriangle className="h-12 w-12 text-red-400" />
        <p className="text-lg font-semibold text-gray-900 dark:text-gray-100">{t('common.error')}</p>
        <p className="text-sm text-gray-500">{t('error.loadFailed')}</p>
        <Button onClick={() => refetch()} icon={<RefreshCw className="h-4 w-4" />}>Retry</Button>
      </div>
    );
  }

  const a = audit!;
  const formatDate = (d: string) => d ? new Date(d).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : '-';
  const departmentName = a.department?.name || a.departmentId || '-';
  const auditorTeam = (a as Audit & { auditorTeam?: User[] }).auditorTeam;
  const auditorList: { name: string; type: string }[] = [a.leadAuditor ? { name: a.leadAuditor.fullName || '-', type: 'Lead' } : null, ...(a.auditors || auditorTeam || []).map((aud: User) => ({ name: aud.fullName || aud.firstName || '-', type: 'Auditor' }))].filter(Boolean) as { name: string; type: string }[];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={() => navigate(`/audits/${id}`)} icon={<ArrowLeft className="h-4 w-4" />}>
            {t('common.back')}
          </Button>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">{t('auditPlanning.auditPlan')}</h1>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" icon={<Printer className="h-4 w-4" />}>{t('common.print')}</Button>
          <Button variant="outline" icon={<Download className="h-4 w-4" />}>{t('common.export')}</Button>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-900 rounded-xl border dark:border-gray-800 p-8 max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100">AUDIT PLAN</h2>
          <p className="text-gray-500">{a.auditNumber || a.reference || '-'}</p>
        </div>

        <div className="grid grid-cols-2 gap-6 mb-8">
          <div>
            <p className="text-sm text-gray-500">{t('auditManagement.department')}</p>
            <p className="font-medium text-gray-900 dark:text-gray-100">{departmentName}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">{t('auditManagement.standard')}</p>
            <p className="font-medium text-gray-900 dark:text-gray-100">{a.standard || '-'}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">{t('auditManagement.startDate')}</p>
            <p className="font-medium text-gray-900 dark:text-gray-100">{formatDate(a.startDate)}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">{t('auditManagement.endDate')}</p>
            <p className="font-medium text-gray-900 dark:text-gray-100">{formatDate(a.endDate)}</p>
          </div>
        </div>

        <div className="mb-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2">{t('auditManagement.scope')}</h3>
          <p className="text-gray-600 dark:text-gray-400">{a.scope || t('common.noData')}</p>
        </div>

        <div className="mb-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2">{t('auditManagement.objectives')}</h3>
          <p className="text-gray-600 dark:text-gray-400">{a.objectives || t('common.noData')}</p>
        </div>

        <div className="mb-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2">{t('auditManagement.criteria')}</h3>
          {a.criteria ? (
            <p className="text-gray-600 dark:text-gray-400">{a.criteria}</p>
          ) : (
            <ul className="list-disc list-inside space-y-1 text-gray-600 dark:text-gray-400">
              {(a.clauses || []).length > 0 ? a.clauses.map((c, i) => <li key={i}>{c}</li>) : <li>{t('common.noData')}</li>}
            </ul>
          )}
        </div>

        {(a.auditors?.length || a.leadAuditor || a.auditorTeam?.length) ? (
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">{t('auditManagement.auditorTeam')}</h3>
            <div className="flex flex-wrap gap-3">
              {auditorList.map((aud: { name: string; type: string }, i: number) => (
                <div key={i} className="bg-gray-50 dark:bg-gray-800/50 border dark:border-gray-700 rounded-lg px-4 py-2 text-sm">
                  <span className="font-medium text-gray-900 dark:text-gray-100">{aud.name}</span>
                  <span className="text-xs text-gray-500 ml-2">({aud.type})</span>
                </div>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
