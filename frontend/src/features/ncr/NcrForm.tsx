import { useEffect, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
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
import { ncrService } from '@/services/ncr.service';
import { auditService } from '@/services/audit.service';
import { findingService } from '@/services/finding.service';
import { isoStandardService } from '@/services/iso-standard.service';
import { userService } from '@/services/user.service';
import type { Audit, Finding, IsoClause, User, Ncr } from '@/types';

const schema = z.object({
  auditId: z.string().min(1, 'Audit is required'),
  findingId: z.string().min(1, 'Finding is required'),
  clauseId: z.string().min(1, 'Clause is required'),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  riskLevel: z.string().min(1, 'Risk level is required'),
  responsibleOwnerId: z.string().min(1, 'Responsible owner is required'),
  dueDate: z.string().min(1, 'Due date is required'),
  rootCauseMethod: z.string().optional(),
  rootCause: z.string().optional(),
  evidence: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

export default function NcrForm() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams();
  const queryClient = useQueryClient();
  const [searchParams] = useSearchParams();
  const auditIdParam = searchParams.get('auditId');
  const isEdit = !!id;
  const [nextStatus, setNextStatus] = useState<string>('');

  const { data: ncr, isLoading: loadingNcr } = useQuery({
    queryKey: ['ncr', id],
    queryFn: () => ncrService.getById(id!),
    enabled: isEdit,
  });

  const { data: audits } = useQuery({
    queryKey: ['audits'],
    queryFn: () => auditService.getAll(),
  });

  const { data: clauses } = useQuery({
    queryKey: ['clauses'],
    queryFn: () => isoStandardService.getAllClauses(),
  });

  const { data: users } = useQuery({
    queryKey: ['users'],
    queryFn: () => userService.getAll(),
  });

  const statusMutation = useMutation({
    mutationFn: (status: string) => ncrService.updateStatus(id!, status),
    onSuccess: () => {
      toast.success(t('common.success'));
      queryClient.invalidateQueries({ queryKey: ['ncr', id] });
      setNextStatus('');
    },
    onError: () => toast.error(t('error.updateFailed')),
  });

  const handleAdvanceStatus = () => {
    if (!nextStatus || !isEdit) return;
    statusMutation.mutate(nextStatus);
  };

  const { register, handleSubmit, reset, watch, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { auditId: auditIdParam || '' } as Partial<FormData>,
  });

  const selectedAuditId = watch('auditId');

  const { data: findings } = useQuery({
    queryKey: ['findings', selectedAuditId],
    queryFn: () => findingService.findByAudit(selectedAuditId),
    enabled: !!selectedAuditId,
  });

  useEffect(() => {
    if (ncr) {
      reset(ncr as Partial<FormData>);
    }
  }, [ncr, reset]);

  const onSubmit = async (data: FormData) => {
    try {
      if (isEdit) {
        await ncrService.update(id!, data as unknown as Partial<Ncr>);
      } else {
        await ncrService.create(data as unknown as Partial<Ncr>);
      }
      toast.success(t('common.success'));
      queryClient.invalidateQueries({ queryKey: ['ncrs'] });
      navigate('/ncrs');
    } catch {
      toast.error(t('common.error'));
    }
  };

  const toArray = <T,>(input: unknown): T[] => {
    if (!input) return [];
    if (Array.isArray(input)) return input;
    if (typeof input === 'object') {
      const obj = input as Record<string, unknown>;
      if ('data' in obj) {
        const inner = obj.data;
        if (Array.isArray(inner)) return inner;
        if (typeof inner === 'object' && inner !== null && 'data' in inner) {
          return (inner as Record<string, unknown>).data as T[] || [];
        }
      }
    }
    return [];
  };

  const auditsList = toArray<Audit>(audits);
  const findingsList = toArray<Finding>(findings);
  const clausesList = toArray<IsoClause>(clauses);
  const usersList = toArray<User>(users);

  const ncrStatus = ncr?.status;

  const statusFlow = [
    { key: 'issued', labelKey: 'ncr.status.issued', bg: 'bg-gray-100 dark:bg-gray-800', text: 'text-slate-600 dark:text-slate-400', dot: 'bg-slate-400' },
    { key: 'acknowledged', labelKey: 'ncr.status.acknowledged', bg: 'bg-blue-50 dark:bg-blue-900/30', text: 'text-blue-700 dark:text-blue-400', dot: 'bg-blue-500' },
    { key: 'under_investigation', labelKey: 'ncr.status.underInvestigation', bg: 'bg-purple-50 dark:bg-purple-900/30', text: 'text-purple-700 dark:text-purple-400', dot: 'bg-purple-500' },
    { key: 'action_planned', labelKey: 'ncr.status.actionPlanned', bg: 'bg-orange-50 dark:bg-orange-900/30', text: 'text-orange-700 dark:text-orange-400', dot: 'bg-orange-500' },
    { key: 'implemented', labelKey: 'ncr.status.implemented', bg: 'bg-yellow-50 dark:bg-yellow-900/30', text: 'text-yellow-700 dark:text-yellow-400', dot: 'bg-yellow-500' },
    { key: 'verified', labelKey: 'ncr.status.verified', bg: 'bg-cyan-50 dark:bg-cyan-900/30', text: 'text-cyan-700 dark:text-cyan-400', dot: 'bg-cyan-500' },
    { key: 'closed', labelKey: 'ncr.status.closed', bg: 'bg-green-50 dark:bg-green-900/30', text: 'text-green-700 dark:text-green-400', dot: 'bg-green-600' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={() => navigate('/ncrs')} icon={<ArrowLeft className="h-4 w-4" />} />
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
              {id ? t('ncr.editNcr') : t('ncr.newNcr')}
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">{t('ncr.formSubtitle')}</p>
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
                  {t('ncr.ncDetails')}
                </h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField name="auditId" register={register} errors={errors} label="Audit" required type="select" options={auditsList.map((a: Audit) => ({ value: a.id, label: a.title || a.id }))} />
                <FormField name="findingId" register={register} errors={errors} label="Finding" required type="select" options={findingsList.map((f: Finding) => ({ value: f.id, label: `#${f.findingNumber || ''} - ${f.description?.slice(0, 50)}` }))} />
                <FormField name="clauseId" register={register} errors={errors} label="ISO Clause" required type="select" options={clausesList.map((c: IsoClause) => ({ value: c.id, label: `${c.clauseNumber} - ${c.title}` }))} />
                <div className="md:col-span-2">
                  <FormField name="description" register={register} errors={errors} label={t('ncr.ncDescription')} required type="textarea" rows={4} />
                </div>
                <FormField name="riskLevel" register={register} errors={errors} label={t('ncr.severity')} required type="select" options={[
                  { value: 'observation', label: t('finding.severity.observation') },
                  { value: 'minor', label: t('finding.severity.minor') },
                  { value: 'major', label: t('finding.severity.major') },
                  { value: 'critical', label: t('finding.severity.critical') },
                ]} />
                <FormField name="responsibleOwnerId" register={register} errors={errors} label="Responsible Owner" required type="select" options={usersList.map((u: User) => ({ value: u.id, label: `${u.firstName || ''} ${u.lastName || ''}`.trim() || u.email }))} />
              </div>
            </div>
            <div className="bg-white dark:bg-gray-900 rounded-xl border dark:border-gray-800 p-6">
              <div className="flex items-center gap-2 mb-5 pb-3 border-b-2 border-primary-500">
                <span className="w-6 h-6 rounded-full bg-primary-500 text-white flex items-center justify-center text-xs font-bold">2</span>
                <h2 className="text-xs font-bold text-gray-900 dark:text-gray-100 uppercase tracking-wider">
                  {t('ncr.rootCauseAnalysis')}
                </h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField name="rootCauseMethod" register={register} errors={errors} label={t('ncr.rootCauseMethodLabel')} type="select" options={[
                  { value: '5Why', label: t('ncr.rootCauseMethod.5why') },
                  { value: 'Fishbone', label: t('ncr.rootCauseMethod.fishbone') },
                  { value: 'FMEA', label: t('ncr.rootCauseMethod.fmea') },
                  { value: 'Pareto', label: t('ncr.rootCauseMethod.pareto') },
                ]} />
                <FormField name="dueDate" register={register} errors={errors} label={t('ncr.dueDate')} required htmlType="date" />
                <div className="md:col-span-2">
                  <FormField name="rootCause" register={register} errors={errors} label={t('ncr.rootCauseDescription')} type="textarea" rows={3} />
                </div>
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
                  onClick={() => navigate('/ncrs')}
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
                    <option value="acknowledged">{t('ncr.status.acknowledged')}</option>
                    <option value="under_investigation">{t('ncr.status.underInvestigation')}</option>
                    <option value="action_planned">{t('ncr.status.actionPlanned')}</option>
                    <option value="implemented">{t('ncr.status.implemented')}</option>
                    <option value="verified">{t('ncr.status.verified')}</option>
                    <option value="closed">{t('ncr.status.closed')}</option>
                    <option value="rejected">{t('ncr.status.rejected')}</option>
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
                        <StatusInfoPopover status={s.key} type="ncr" />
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
                    const camelKey = s.key.replace(/_([a-z])/g, (_, l) => l.toUpperCase());
                    const action = t(`ncr.referenceData.${camelKey}.action`, { defaultValue: '' });
                    const responsible = t(`ncr.referenceData.${camelKey}.responsible`, { defaultValue: '' });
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
