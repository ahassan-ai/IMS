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
import { StatusBadge } from '@/components/ui/StatusBadge';
import { StatusInfoPopover } from '@/components/ui/StatusInfoPopover';
import { FormField } from '@/components/form/FormField';
import { riskService } from '@/services/risk.service';
import { departmentService } from '@/services/department.service';

const schema = z.object({
  title: z.string().min(1, 'Title is required'),
  category: z.string().min(1, 'Category is required'),
  likelihood: z.string().min(1, 'Likelihood is required'),
  impact: z.string().min(1, 'Impact is required'),
  description: z.string().optional(),
  ownerId: z.string().optional(),
  departmentId: z.string().optional(),
  mitigationPlan: z.string().optional(),
});

export default function RiskForm() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams();
  const queryClient = useQueryClient();
  const [nextStatus, setNextStatus] = useState<string>('');

  const { data: risk } = useQuery({
    queryKey: ['risk', id],
    queryFn: () => riskService.getById(id!),
    enabled: !!id,
  });

  const { data: departments } = useQuery({
    queryKey: ['departments'],
    queryFn: () => departmentService.getAll(),
  });

  const { register, handleSubmit, reset, formState: { errors } } = useForm({ resolver: zodResolver(schema) });

  useEffect(() => {
    if (risk) {
      reset({
        title: risk.title,
        description: risk.description || '',
        category: risk.category,
        likelihood: String(risk.likelihood),
        impact: String(risk.impact),
        ownerId: risk.riskOwnerId || '',
        departmentId: risk.departmentId || '',
        mitigationPlan: '',
      });
    }
  }, [risk, reset]);

  const statusMutation = useMutation({
    mutationFn: (status: string) => riskService.updateStatus(id!, status),
    onSuccess: () => {
      toast.success(t('common.success'));
      queryClient.invalidateQueries({ queryKey: ['risk', id] });
      setNextStatus('');
    },
    onError: () => toast.error(t('error.updateFailed')),
  });

  const handleAdvanceStatus = () => {
    if (!nextStatus || !id) return;
    statusMutation.mutate(nextStatus);
  };

  const onSubmit = async (formData: Record<string, unknown>) => {
    const payload: Record<string, unknown> = {
      ...formData,
      likelihood: Number(formData.likelihood) as 1|2|3|4|5,
      impact: Number(formData.impact) as 1|2|3|4|5,
      riskOwnerId: formData.ownerId,
      departmentId: formData.departmentId,
    };
    try {
      if (id) {
        await riskService.update(id, payload);
      } else {
        await riskService.create(payload);
      }
      toast.success(t('common.success'));
      queryClient.invalidateQueries({ queryKey: ['risks'] });
      navigate('/risks');
    } catch {
      toast.error(t('common.error'));
    }
  };

  const deptList = (Array.isArray(departments) ? departments : []) as { id: string; name: string }[];
  const departmentOptions = deptList.map((d) => ({
    value: d.id,
    label: d.name,
  }));

  const riskStatus = risk?.status;

  const statusFlow = [
    { key: 'identified', labelKey: 'risk.status.identified', bg: 'bg-red-50 dark:bg-red-900/30', text: 'text-red-700 dark:text-red-400', dot: 'bg-red-500' },
    { key: 'assessed', labelKey: 'risk.status.assessed', bg: 'bg-orange-50 dark:bg-orange-900/30', text: 'text-orange-700 dark:text-orange-400', dot: 'bg-orange-500' },
    { key: 'mitigated', labelKey: 'risk.status.mitigated', bg: 'bg-blue-50 dark:bg-blue-900/30', text: 'text-blue-700 dark:text-blue-400', dot: 'bg-blue-500' },
    { key: 'monitored', labelKey: 'risk.status.monitored', bg: 'bg-purple-50 dark:bg-purple-900/30', text: 'text-purple-700 dark:text-purple-400', dot: 'bg-purple-500' },
    { key: 'closed', labelKey: 'risk.status.closed', bg: 'bg-green-50 dark:bg-green-900/30', text: 'text-green-700 dark:text-green-400', dot: 'bg-green-600' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={() => navigate('/risks')} icon={<ArrowLeft className="h-4 w-4" />} />
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
              {id ? t('risk.editRisk') : t('risk.newRisk')}
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">{t('risk.formSubtitle')}</p>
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
                  {t('risk.riskDetails')}
                </h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField name="title" register={register} errors={errors} label={t('risk.riskTitle')} required />
                <FormField name="category" register={register} errors={errors} label={t('risk.riskCategory')} type="select" required options={[
                  { value: 'strategic', label: t('risk.strategic') },
                  { value: 'operational', label: t('risk.operational') },
                  { value: 'financial', label: t('risk.financial') },
                  { value: 'compliance', label: t('risk.compliance') },
                  { value: 'quality', label: t('risk.quality') },
                  { value: 'hse', label: t('risk.hse') },
                ]} />
                <div className="md:col-span-2">
                  <FormField name="description" register={register} errors={errors} label={t('risk.riskDescription')} type="textarea" rows={3} />
                </div>
              </div>
            </div>
            <div className="bg-white dark:bg-gray-900 rounded-xl border dark:border-gray-800 p-6">
              <div className="flex items-center gap-2 mb-5 pb-3 border-b-2 border-primary-500">
                <span className="w-6 h-6 rounded-full bg-primary-500 text-white flex items-center justify-center text-xs font-bold">2</span>
                <h2 className="text-xs font-bold text-gray-900 dark:text-gray-100 uppercase tracking-wider">
                  {t('risk.riskAssessmentSection')}
                </h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField name="likelihood" register={register} errors={errors} label={t('risk.likelihood')} type="select" required options={[1,2,3,4,5].map(n => ({ value: String(n), label: `${n} - ${t('riskMatrix.' + ['rare','unlikely','possible','likely','veryLikely'][n-1])}` }))} />
                <FormField name="impact" register={register} errors={errors} label={t('risk.impact')} type="select" required options={[1,2,3,4,5].map(n => ({ value: String(n), label: `${n} - ${t('riskMatrix.' + ['negligible','minor','moderate','major','catastrophic'][n-1])}` }))} />
                <FormField name="departmentId" register={register} errors={errors} label={t('risk.department')} type="select" options={departmentOptions} />
                <div className="md:col-span-2">
                  <FormField name="mitigationPlan" register={register} errors={errors} label={t('risk.mitigationPlan')} type="textarea" rows={3} />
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
                  onClick={() => navigate('/risks')}
                >
                  {t('common.cancel')}
                </Button>
              </div>

              {id && (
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
                    <option value="assessed">{t('risk.status.assessed')}</option>
                    <option value="mitigated">{t('risk.status.mitigated')}</option>
                    <option value="monitored">{t('risk.status.monitored')}</option>
                    <option value="closed">{t('risk.status.closed')}</option>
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
                        <StatusInfoPopover status={s.key} type="risk" />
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
                    const action = t(`risk.referenceData.${camel}.action`, { defaultValue: '' });
                    const responsible = t(`risk.referenceData.${camel}.responsible`, { defaultValue: '' });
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
