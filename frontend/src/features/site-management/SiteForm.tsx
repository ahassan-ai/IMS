import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { ArrowLeft, ArrowRight, Save, Loader2, BookOpen } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { FormField } from '@/components/form/FormField';
import { StatusInfoPopover } from '@/components/ui/StatusInfoPopover';
import { siteService } from '@/services/site.service';
import api from '@/services/api';

const schema = z.object({
  name: z.string().min(1, 'validation.required'),
  code: z.string().min(1, 'validation.required'),
  address: z.string().optional(),
  city: z.string().optional(),
  country: z.string().optional(),
  managerId: z.string().optional(),
  isActive: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

export default function SiteForm() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams();
  const queryClient = useQueryClient();
  const isEdit = !!id;
  const [nextStatus, setNextStatus] = useState('');

  const { data: existing } = useQuery({
    queryKey: ['site', id],
    queryFn: () => siteService.getById(id!),
    enabled: isEdit,
  });

  const { data: usersData } = useQuery({
    queryKey: ['users'],
    queryFn: () => api.get('/users').then((r) => r.data),
  });
  const users: { id: string; firstName?: string; lastName?: string; fullName?: string; email?: string }[] =
    usersData?.data || usersData || [];

  const { register, handleSubmit, reset, watch, formState: { errors } } = useForm<FormData>({ resolver: zodResolver(schema) });
  const _currentStatus = watch('isActive') || 'true';

  useEffect(() => {
    if (existing) {
      reset({ name: existing.name || '', code: existing.code || '', address: existing.address || '', city: existing.city || '', country: existing.country || '', managerId: existing.managerId || '', isActive: existing.isActive !== false ? 'true' : 'false' });
    }
  }, [existing, reset]);

  const statusMutation = useMutation({
    mutationFn: (status: string) => siteService.updateStatus(id!, status),
    onSuccess: () => {
      toast.success(t('common.success'));
      queryClient.invalidateQueries({ queryKey: ['site', id] });
      setNextStatus('');
    },
    onError: () => toast.error(t('error.updateFailed')),
  });

  const handleAdvanceStatus = () => {
    if (!nextStatus || !isEdit) return;
    statusMutation.mutate(nextStatus);
  };

  const mutation = useMutation({
    mutationFn: (data: FormData) => {
      const payload = { ...data, managerId: data.managerId || undefined, isActive: data.isActive === 'true' };
      return isEdit ? siteService.update(id!, payload) : siteService.create(payload);
    },
    onSuccess: () => { toast.success(t('common.success')); queryClient.invalidateQueries({ queryKey: ['sites'] }); navigate('/sites'); },
    onError: () => toast.error(t('error.saveFailed')),
  });

  const onSubmit = (data: FormData) => mutation.mutate(data);

  const statuses = [
    { key: 'active', bg: 'bg-green-50 dark:bg-green-900/30', text: 'text-green-700 dark:text-green-400', dot: 'bg-green-600' },
    { key: 'inactive', bg: 'bg-gray-100 dark:bg-gray-800', text: 'text-gray-600 dark:text-gray-400', dot: 'bg-gray-400' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" onClick={() => navigate('/sites')} icon={<ArrowLeft className="h-4 w-4" />}>{t('common.back')}</Button>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">{isEdit ? t('site.editSite') : t('site.newSite')}</h1>
      </div>
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-6">
          <div className="space-y-6">
            <div className="bg-white dark:bg-gray-900 rounded-xl border dark:border-gray-800 p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <FormField name="name" register={register} errors={errors} label="Name" required />
                <FormField name="code" register={register} errors={errors} label="Code" required />
              </div>
              <FormField name="address" register={register} errors={errors} label="Address" />
              <div className="grid grid-cols-2 gap-4">
                <FormField name="city" register={register} errors={errors} label="City" />
                <FormField name="country" register={register} errors={errors} label="Country" />
              </div>
              <FormField name="managerId" register={register} errors={errors} label="Manager" type="select" options={[
                { value: '', label: '— Select Manager —' },
                ...users.map((u) => {
                  const name = u.fullName || [u.firstName, u.lastName].filter(Boolean).join(' ') || u.email || u.id;
                  return { value: u.id, label: name };
                }),
              ]} />
              <FormField name="isActive" register={register} errors={errors} label="Status" type="select" options={[
                { value: 'true', label: 'Active' },
                { value: 'false', label: 'Inactive' },
              ]} />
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
                      <option value="active">{t('site.status.active')}</option>
                      <option value="inactive">{t('site.status.inactive')}</option>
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
                          {t(`site.status.${s.key}`)}
                        </span>
                        <StatusInfoPopover status={s.key} type="site" />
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
                    const action = t(`site.referenceData.${s.key}.action`, { defaultValue: '' });
                    const responsible = t(`site.referenceData.${s.key}.responsible`, { defaultValue: '' });
                    if (!action && !responsible) return null;
                    return (
                      <div key={s.key} className="flex items-start gap-2 text-xs">
                        <span className={`w-1.5 h-1.5 rounded-full ${s.dot} mt-1.5 shrink-0`} />
                        <div className="flex-1 min-w-0">
                          <span className="font-medium text-gray-700 dark:text-gray-300">{t(`site.status.${s.key}`)}</span>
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
