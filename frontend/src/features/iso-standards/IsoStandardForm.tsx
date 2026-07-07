import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { ArrowLeft, ArrowRight, Save, Loader2, ChevronDown, BookOpen } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import { StatusInfoPopover } from '@/components/ui/StatusInfoPopover';
import { FormField } from '@/components/form/FormField';
import { isoStandardService } from '@/services/iso-standard.service';
import type { IsoStandard } from '@/services/iso-standard.service';

const schema = z.object({
  name: z.string().min(1, 'validation.required'),
  code: z.string().min(1, 'validation.required'),
  version: z.string().min(1, 'validation.required'),
  description: z.string().optional(),
  status: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

function IsoStandardFormFields({ initialData }: { initialData?: IsoStandard }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const isEdit = !!initialData;
  const [nextStatus, setNextStatus] = useState('');

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: initialData?.name || '',
      code: initialData?.code || '',
      version: initialData?.version || '',
      description: initialData?.description || '',
      status: initialData?.status || 'draft',
    },
  });
  const [statusValue, setStatusValue] = useState<IsoStandard['status']>(initialData?.status || 'draft');

  const statusMutation = useMutation({
    mutationFn: (status: string) => isoStandardService.updateStatus(initialData!.id, status),
    onSuccess: () => {
      toast.success(t('common.success'));
      queryClient.invalidateQueries({ queryKey: ['iso-standard', initialData!.id] });
      setNextStatus('');
    },
    onError: () => toast.error(t('error.updateFailed')),
  });

  const handleAdvanceStatus = () => {
    if (!nextStatus || !isEdit) return;
    statusMutation.mutate(nextStatus);
  };

  const mutation = useMutation({
    mutationFn: (data: FormData) => isEdit
      ? isoStandardService.update(initialData!.id, { ...data, status: statusValue })
      : isoStandardService.create({ ...data, status: statusValue }),
    onSuccess: () => {
      toast.success(t('common.success'));
      window.location.href = '/iso-standards';
    },
    onError: () => toast.error(t('error.saveFailed')),
  });

  const onSubmit = (data: FormData) => mutation.mutate(data);

  const statuses = [
    { key: 'draft', bg: 'bg-gray-100 dark:bg-gray-800', text: 'text-slate-600 dark:text-slate-400', dot: 'bg-slate-400' },
    { key: 'published', bg: 'bg-indigo-50 dark:bg-indigo-900/30', text: 'text-indigo-700 dark:text-indigo-400', dot: 'bg-indigo-500' },
    { key: 'active', bg: 'bg-green-50 dark:bg-green-900/30', text: 'text-green-700 dark:text-green-400', dot: 'bg-green-600' },
    { key: 'archived', bg: 'bg-amber-50 dark:bg-amber-900/30', text: 'text-amber-700 dark:text-amber-400', dot: 'bg-amber-500' },
    { key: 'obsolete', bg: 'bg-red-50 dark:bg-red-900/30', text: 'text-red-700 dark:text-red-400', dot: 'bg-red-500' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" onClick={() => navigate('/iso-standards')} icon={<ArrowLeft className="h-4 w-4" />}>{t('common.back')}</Button>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">{isEdit ? t('isoStandard.editStandard') : t('isoStandard.newStandard')}</h1>
      </div>
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-6">
          <div className="space-y-6">
            <div className="bg-white dark:bg-gray-900 rounded-xl border dark:border-gray-800 p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <FormField name="name" register={register} errors={errors} label="Standard Name" required />
                <FormField name="code" register={register} errors={errors} label="Code" required placeholder="e.g. ISO 9001" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <FormField name="version" register={register} errors={errors} label="Version" required placeholder="e.g. 2015" />
                <div>
                  <label htmlFor="isoStatus" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Status</label>
                  <div className="relative">
                    <select
                      id="isoStatus"
                      value={statusValue}
                      onChange={(e) => setStatusValue(e.target.value as IsoStandard['status'])}
                      className="block w-full appearance-none rounded-lg border border-gray-300 bg-white px-3 py-2 pr-10 text-sm shadow-sm transition-colors focus:outline-none focus:ring-2 focus:ring-offset-1 focus:ring-primary-500 dark:bg-gray-900 dark:border-gray-600 dark:text-gray-100"
                    >
                      <option value="draft">Draft</option>
                      <option value="published">Published</option>
                      <option value="active">Active</option>
                      <option value="archived">Archived</option>
                      <option value="obsolete">Obsolete</option>
                    </select>
                    <ChevronDown className="pointer-events-none absolute top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 ltr:right-3 rtl:left-3" />
                  </div>
                </div>
              </div>
              <div>
                <FormField name="description" register={register} errors={errors} label="Description" type="textarea" rows={3} />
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
                  type="submit"
                  disabled={mutation.isPending}
                  variant="outline"
                  className="w-full justify-center"
                  icon={mutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                >
                  {mutation.isPending ? t('common.saving') : t('common.save')}
                </Button>
              </div>

              {isEdit && (
                <div className="border-t dark:border-gray-700 pt-4">
                  <p className="text-xs font-semibold text-gray-900 dark:text-gray-100 mb-3">
                    {t('auditManagement.advanceStatus')}
                  </p>
                  <div className="mb-2 flex items-center gap-2">
                    <select
                      value={nextStatus}
                      onChange={(e) => setNextStatus(e.target.value)}
                      className="flex-1 rounded-lg border border-gray-300 bg-white px-3 py-2 text-xs dark:bg-gray-900 dark:border-gray-600 dark:text-gray-100"
                    >
                      <option value="">{t('auditManagement.selectNextStatus')}</option>
                      <option value="draft">{t('isoStandard.status.draft')}</option>
                      <option value="published">{t('isoStandard.status.published')}</option>
                      <option value="active">{t('isoStandard.status.active')}</option>
                      <option value="archived">{t('isoStandard.status.archived')}</option>
                      <option value="obsolete">{t('isoStandard.status.obsolete')}</option>
                    </select>
                  </div>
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
                  {statuses.map((s, i) => (
                    <div key={s.key}>
                      <div className="flex items-center gap-1.5">
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${s.bg} ${s.text}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${s.dot}`} />
                          {t(`isoStandard.status.${s.key}`)}
                        </span>
                        <StatusInfoPopover status={s.key} type="iso_standard" />
                      </div>
                      {i < statuses.length - 1 && <div className="pl-[10px] text-gray-300 dark:text-gray-600 text-xs leading-none">↓</div>}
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
                  {statuses.map((s) => {
                    const action = t(`isoStandard.referenceData.${s.key}.action`, { defaultValue: '' });
                    const responsible = t(`isoStandard.referenceData.${s.key}.responsible`, { defaultValue: '' });
                    if (!action && !responsible) return null;
                    return (
                      <div key={s.key} className="flex items-start gap-2 text-xs">
                        <span className={`w-1.5 h-1.5 rounded-full ${s.dot} mt-1.5 shrink-0`} />
                        <div className="flex-1 min-w-0">
                          <span className="font-medium text-gray-700 dark:text-gray-300">{t(`isoStandard.status.${s.key}`)}</span>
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

export default function IsoStandardForm() {
  const { id } = useParams();
  const isEdit = !!id;

  const { data: existing, isLoading: loadingExisting } = useQuery({
    queryKey: ['iso-standard', id],
    queryFn: () => isoStandardService.getById(id!),
    enabled: isEdit,
  });

  if (isEdit && (loadingExisting || !existing)) {
    return (
      <div className="space-y-6 max-w-2xl">
        <div className="flex justify-center py-16"><LoadingSpinner size="lg" /></div>
      </div>
    );
  }

  return <IsoStandardFormFields key={isEdit ? id : 'new'} initialData={existing} />;
}
