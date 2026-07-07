import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useQuery, useQueryClient, useMutation } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import { ArrowLeft, Save, ArrowRight, Loader2, BookOpen } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { FormField } from '@/components/form/FormField';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { StatusInfoPopover } from '@/components/ui/StatusInfoPopover';
import type { Audit, IsoClause, Department, User, Finding, Document as AppDocument } from '@/types';
import { findingService } from '@/services/finding.service';
import { auditService } from '@/services/audit.service';
import { departmentService } from '@/services/department.service';
import { isoStandardService } from '@/services/iso-standard.service';
import { userService } from '@/services/user.service';
import { documentService } from '@/services/document.service';

const schema = z.object({
  auditId: z.string().min(1, 'Audit is required'),
  clauseId: z.string().min(1, 'Clause is required'),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  severity: z.string().min(1, 'Severity is required'),
  departmentId: z.string().min(1, 'Department is required'),
  responsibleUserId: z.string().min(1, 'Responsible user is required'),
  dueDate: z.string().min(1, 'Due date is required'),
  evidence: z.string().optional(),
  documentId: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

export default function FindingForm() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams();
  const queryClient = useQueryClient();
  const isEdit = !!id;
  const [nextStatus, setNextStatus] = useState<string>('');

  const { data: finding } = useQuery({
    queryKey: ['finding', id],
    queryFn: () => findingService.getById(id!),
    enabled: isEdit,
  });

  const { data: auditsData } = useQuery({
    queryKey: ['audits'],
    queryFn: () => auditService.getAll(),
  });
  const audits = Array.isArray(auditsData) ? auditsData : auditsData?.data || [];

  const { data: departmentsData } = useQuery({
    queryKey: ['departments'],
    queryFn: () => departmentService.getAll(),
  });
  const departments = Array.isArray(departmentsData) ? departmentsData : [];

  const { data: clausesData } = useQuery({
    queryKey: ['clauses'],
    queryFn: () => isoStandardService.getAllClauses(),
  });
  const clauses = Array.isArray(clausesData) ? clausesData : [];

  const { data: usersData } = useQuery({
    queryKey: ['users'],
    queryFn: () => userService.getAll(),
  });
  const users = Array.isArray(usersData) ? usersData : [];

  const { data: documentsData } = useQuery({
    queryKey: ['documents'],
    queryFn: () => documentService.getAll(),
  });
  const allDocuments = Array.isArray(documentsData) ? documentsData : documentsData?.data || [];

  const { register, handleSubmit, reset, formState: { errors } } = useForm<FormData>({ resolver: zodResolver(schema) });

  useEffect(() => {
    if (finding) {
      reset(finding as never);
    }
  }, [finding, reset]);

  const statusMutation = useMutation({
    mutationFn: (status: string) => findingService.updateStatus(id!, status),
    onSuccess: () => {
      toast.success(t('common.success'));
      queryClient.invalidateQueries({ queryKey: ['finding', id] });
      setNextStatus('');
    },
    onError: () => toast.error(t('error.updateFailed')),
  });

  const handleAdvanceStatus = () => {
    if (!nextStatus || !isEdit) return;
    statusMutation.mutate(nextStatus);
  };

  const onSubmit = async (formData: FormData) => {
    try {
      if (isEdit) {
        const { auditId, ...rest } = formData;
        await findingService.update(id!, rest as Partial<Finding>);
      } else {
        await findingService.create(formData as Partial<Finding>);
      }
      toast.success(t('common.success'));
      queryClient.invalidateQueries({ queryKey: ['findings'] });
      navigate('/findings');
    } catch {
      toast.error(t('common.error'));
    }
  };

  const findingStatus = finding?.status;

  const statusFlow = [
    { key: 'open', labelKey: 'finding.status.open', bg: 'bg-red-50 dark:bg-red-900/30', text: 'text-red-700 dark:text-red-400', dot: 'bg-red-500' },
    { key: 'under_review', labelKey: 'finding.status.underReview', bg: 'bg-orange-50 dark:bg-orange-900/30', text: 'text-orange-700 dark:text-orange-400', dot: 'bg-orange-500' },
    { key: 'accepted', labelKey: 'finding.status.accepted', bg: 'bg-green-50 dark:bg-green-900/30', text: 'text-green-700 dark:text-green-400', dot: 'bg-green-600' },
    { key: 'closed', labelKey: 'finding.status.closed', bg: 'bg-gray-100 dark:bg-gray-800', text: 'text-slate-700 dark:text-slate-400', dot: 'bg-slate-500' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={() => navigate('/findings')} icon={<ArrowLeft className="h-4 w-4" />} />
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
              {id ? t('findings.editFinding') : t('findings.newFinding')}
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">{t('findings.formSubtitle')}</p>
          </div>
        </div>
      </div>
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-6">
          <div className="space-y-6">
            <div className="bg-white dark:bg-gray-900 rounded-xl border dark:border-gray-800 p-6">
              <div className="flex items-center gap-2 mb-5 pb-3 border-b-2 border-primary-500">
                <span className="w-6 h-6 rounded-full bg-primary-500 text-white flex items-center justify-center text-xs font-bold">1</span>
                <h2 className="text-xs font-bold text-gray-900 dark:text-gray-100 uppercase tracking-wider">
                  {t('findings.findingDetails')}
                </h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField name="auditId" register={register} errors={errors} label="Audit" required type="select" options={audits.map((a: Audit) => ({ value: a.id, label: a.reference || a.title || a.id }))} />
                <FormField name="clauseId" register={register} errors={errors} label="ISO Clause" required type="select" options={clauses.map((c: IsoClause) => ({ value: c.id, label: `${c.clauseNumber} - ${c.title}` }))} />
                <div className="md:col-span-2">
                  <FormField name="description" register={register} errors={errors} label={t('findings.findingDescription')} required type="textarea" rows={4} />
                </div>
                <FormField name="severity" register={register} errors={errors} label={t('findings.severity')} required type="select" options={[
                  { value: 'observation', label: t('finding.severity.observation') },
                  { value: 'minor', label: t('finding.severity.minor') },
                  { value: 'major', label: t('finding.severity.major') },
                  { value: 'critical', label: t('finding.severity.critical') },
                ]} />
                <FormField name="departmentId" register={register} errors={errors} label={t('findings.department')} required type="select" options={departments.map((d: Department) => ({ value: d.id, label: d.code ? `${d.name} (${d.code})` : d.name }))} />
                <FormField name="responsibleUserId" register={register} errors={errors} label="Responsible User" required type="select" options={users.map((u: User) => ({ value: u.id, label: `${u.firstName || ''} ${u.lastName || ''}`.trim() || u.email }))} />
                <FormField name="dueDate" register={register} errors={errors} label={t('findings.dueDate')} required htmlType="date" />
              </div>
            </div>
            <div className="bg-white dark:bg-gray-900 rounded-xl border dark:border-gray-800 p-6">
              <div className="flex items-center gap-2 mb-5 pb-3 border-b-2 border-primary-500">
                <span className="w-6 h-6 rounded-full bg-primary-500 text-white flex items-center justify-center text-xs font-bold">2</span>
                <h2 className="text-xs font-bold text-gray-900 dark:text-gray-100 uppercase tracking-wider">
                  {t('findings.evidenceDocs')}
                </h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField name="documentId" register={register} errors={errors} label={t('document.documentType')} type="select" options={allDocuments.map((d: AppDocument) => ({ value: d.id, label: `${d.type?.replace(/_/g, ' ')} - ${d.code || ''} ${d.title}`.replace(/^ - /, '') }))} />
                <div className="md:col-span-2">
                  <FormField name="evidence" register={register} errors={errors} label="Evidence" type="textarea" rows={2} />
                </div>
              </div>
            </div>
          </div>

          <div>
            <div className="bg-white dark:bg-gray-900 rounded-xl border dark:border-gray-800 p-5 sticky top-4 space-y-4">
              <h3 className="text-xs font-bold text-gray-900 dark:text-gray-100 uppercase tracking-wider">
                {t('auditManagement.workflowActions')}
              </h3>

              <div className="flex flex-col gap-2">
                <Button
                  variant="outline"
                  className="w-full justify-center"
                  icon={<Save className="h-4 w-4" />}
                  type="submit"
                >
                  {t('common.save')}
                </Button>
                <Button
                  variant="ghost"
                  className="w-full justify-center text-gray-500"
                  onClick={() => navigate('/findings')}
                >
                  {t('common.cancel')}
                </Button>
              </div>

              {isEdit && (
                <div className="border-t dark:border-gray-700 pt-4">
                  <p className="text-xs font-semibold text-gray-900 dark:text-gray-100 mb-3">
                    {t('auditManagement.advanceStatus')}
                  </p>
                  <select
                    value={nextStatus}
                    onChange={(e) => setNextStatus(e.target.value)}
                    className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm dark:bg-gray-900 dark:border-gray-600 dark:text-gray-100 mb-2"
                  >
                    <option value="">{t('common.selectPlaceholder')}</option>
                    <option value="under_review">{t('finding.status.underReview')}</option>
                    <option value="accepted">{t('finding.status.accepted')}</option>
                    <option value="rejected">{t('finding.status.rejected')}</option>
                    <option value="closed">{t('finding.status.closed')}</option>
                  </select>
                  <Button
                    variant="secondary"
                    className="w-full justify-center text-xs"
                    icon={statusMutation.isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <ArrowRight className="h-3.5 w-3.5" />}
                    onClick={handleAdvanceStatus}
                    disabled={!nextStatus || statusMutation.isPending}
                  >
                    {t('auditManagement.advanceStatus')}
                  </Button>
                </div>
              )}

              <div className="border-t dark:border-gray-700 pt-4">
                <p className="text-xs font-semibold text-gray-900 dark:text-gray-100 mb-3">
                  {t('auditManagement.statusFlow')}
                </p>
                <div className="flex flex-col gap-[3px] text-xs text-gray-400">
                  {statusFlow.map((s, i) => (
                    <div key={s.key}>
                      <div className="flex items-center gap-1.5">
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${s.bg} ${s.text}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${s.dot}`} />
                          {t(s.labelKey)}
                        </span>
                        <StatusInfoPopover status={s.key} type="finding" />
                      </div>
                      {i < statusFlow.length - 1 && <div className="pl-[10px] text-gray-300 dark:text-gray-600 text-xs leading-none">↓</div>}
                    </div>
                  ))}
                </div>
              </div>

              <div className="border-t dark:border-gray-700 pt-4">
                <p className="text-xs font-semibold text-gray-900 dark:text-gray-100 mb-3 flex items-center gap-1.5">
                  <BookOpen className="h-3.5 w-3.5" />
                  {t('auditManagement.referenceData')}
                </p>
                <div className="space-y-1.5">
                  {statusFlow.map((s) => {
                    const camel = s.key.replace(/_([a-z])/g, (_, l) => l.toUpperCase());
                    const action = t(`finding.referenceData.${camel}.action`, { defaultValue: '' });
                    const responsible = t(`finding.referenceData.${camel}.responsible`, { defaultValue: '' });
                    if (!action && !responsible) return null;
                    return (
                      <div key={s.key} className="flex items-start gap-2 text-xs">
                        <span className={`w-1.5 h-1.5 rounded-full ${s.dot} mt-1.5 shrink-0`} />
                        <div className="flex-1 min-w-0">
                          <span className="font-medium text-gray-700 dark:text-gray-300">{t(s.labelKey)}</span>
                          {action && <p className="text-gray-500 dark:text-gray-400 leading-relaxed mt-0.5">{action}</p>}
                          {responsible && (
                            <p className="text-gray-400 dark:text-gray-500 text-[10px] mt-0.5">
                              {t('auditManagement.responsible')}: {responsible}
                            </p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
