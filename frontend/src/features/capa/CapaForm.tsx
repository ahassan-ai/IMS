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
import { capaService } from '@/services/capa.service';
import type { CapaRecord } from '@/types';

const schema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string().min(1, 'Description is required'),
  type: z.string().min(1, 'Type is required'),
  rootCause: z.string().optional(),
  sourceNcr: z.string().optional(),
});

export default function CapaForm() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams();
  const queryClient = useQueryClient();
  const isEdit = !!id;
  const [nextStatus, setNextStatus] = useState<string>('');

  const { data: capa } = useQuery({
    queryKey: ['capa', id],
    queryFn: () => capaService.getById(id!),
    enabled: isEdit,
  });

  const { register, handleSubmit, reset, formState: { errors } } = useForm<z.infer<typeof schema>>({ resolver: zodResolver(schema) });

  useEffect(() => {
    if (capa) {
      reset({
        title: capa.title,
        description: capa.description,
        type: capa.type,
        sourceNcr: capa.sourceNcrId || '',
        rootCause: capa.rootCause || '',
      });
    }
  }, [capa, reset]);

  const statusMutation = useMutation({
    mutationFn: (status: string) => capaService.updateStatus(id!, status),
    onSuccess: () => {
      toast.success(t('common.success'));
      queryClient.invalidateQueries({ queryKey: ['capa', id] });
      setNextStatus('');
    },
    onError: () => toast.error(t('error.updateFailed')),
  });

  const handleAdvanceStatus = () => {
    if (!nextStatus || !isEdit) return;
    statusMutation.mutate(nextStatus);
  };

  const onSubmit = async (data: z.infer<typeof schema>) => {
    try {
      if (isEdit) {
        await capaService.update(id!, data as Partial<CapaRecord>);
      } else {
        await capaService.create(data as Partial<CapaRecord>);
      }
      toast.success(t('common.success'));
      queryClient.invalidateQueries({ queryKey: ['capa'] });
      navigate('/capa');
    } catch {
      toast.error(t('common.error'));
    }
  };

  const capaStatus = capa?.status;

  const statusFlow = [
    { key: 'draft', labelKey: 'capa.status.draft', bg: 'bg-gray-100 dark:bg-gray-800', text: 'text-slate-600 dark:text-slate-400', dot: 'bg-slate-400' },
    { key: 'submitted', labelKey: 'capa.status.submitted', bg: 'bg-blue-50 dark:bg-blue-900/30', text: 'text-blue-700 dark:text-blue-400', dot: 'bg-blue-500' },
    { key: 'approved', labelKey: 'capa.status.approved', bg: 'bg-indigo-50 dark:bg-indigo-900/30', text: 'text-indigo-700 dark:text-indigo-400', dot: 'bg-indigo-500' },
    { key: 'in_progress', labelKey: 'capa.status.inProgress', bg: 'bg-orange-50 dark:bg-orange-900/30', text: 'text-orange-700 dark:text-orange-400', dot: 'bg-orange-500' },
    { key: 'implemented', labelKey: 'capa.status.implemented', bg: 'bg-yellow-50 dark:bg-yellow-900/30', text: 'text-yellow-700 dark:text-yellow-400', dot: 'bg-yellow-500' },
    { key: 'under_effectiveness', labelKey: 'capa.status.underEffectiveness', bg: 'bg-purple-50 dark:bg-purple-900/30', text: 'text-purple-700 dark:text-purple-400', dot: 'bg-purple-500' },
    { key: 'effective', labelKey: 'capa.status.effective', bg: 'bg-green-50 dark:bg-green-900/30', text: 'text-green-700 dark:text-green-400', dot: 'bg-green-600' },
    { key: 'closed', labelKey: 'capa.status.closed', bg: 'bg-gray-100 dark:bg-gray-800', text: 'text-slate-700 dark:text-slate-400', dot: 'bg-slate-500' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={() => navigate('/capa')} icon={<ArrowLeft className="h-4 w-4" />} />
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
              {id ? t('capa.editCapa') : t('capa.newCapa')}
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">{t('capa.formSubtitle')}</p>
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
                  {t('capa.capaDetails')}
                </h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField name="type" label={t('capa.capaType')} required register={register} errors={errors} type="select" options={[
                  { value: 'corrective', label: t('capa.corrective') },
                  { value: 'preventive', label: t('capa.preventive') },
                ]} />
                <FormField name="sourceNcr" label={t('capa.sourceNcr')} placeholder="NCR-2026-001" register={register} errors={errors} />
                <div className="md:col-span-2">
                  <FormField name="title" label={t('capa.capaTitle')} required register={register} errors={errors} />
                </div>
                <div className="md:col-span-2">
                  <FormField name="description" label={t('capa.description')} required type="textarea" rows={4} register={register} errors={errors} />
                </div>
              </div>
            </div>
            <div className="bg-white dark:bg-gray-900 rounded-xl border dark:border-gray-800 p-6">
              <div className="flex items-center gap-2 mb-5 pb-3 border-b-2 border-primary-500">
                <span className="w-6 h-6 rounded-full bg-primary-500 text-white flex items-center justify-center text-xs font-bold">2</span>
                <h2 className="text-xs font-bold text-gray-900 dark:text-gray-100 uppercase tracking-wider">
                  {t('capa.rootCause')}
                </h2>
              </div>
              <div className="grid grid-cols-1 gap-4">
                <FormField name="rootCause" label={t('capa.rootCause')} type="textarea" rows={3} register={register} errors={errors} />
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
                  onClick={() => navigate('/capa')}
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
                    <option value="submitted">{t('capa.status.submitted')}</option>
                    <option value="approved">{t('capa.status.approved')}</option>
                    <option value="in_progress">{t('capa.status.inProgress')}</option>
                    <option value="implemented">{t('capa.status.implemented')}</option>
                    <option value="under_effectiveness">{t('capa.status.underEffectiveness')}</option>
                    <option value="effective">{t('capa.status.effective')}</option>
                    <option value="not_effective">{t('capa.status.notEffective')}</option>
                    <option value="closed">{t('capa.status.closed')}</option>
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
                        <StatusInfoPopover status={s.key} type="capa" />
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
                    const action = t(`capa.referenceData.${camel}.action`, { defaultValue: '' });
                    const responsible = t(`capa.referenceData.${camel}.responsible`, { defaultValue: '' });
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
