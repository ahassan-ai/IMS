import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { ArrowLeft, ArrowRight, BookOpen, Save } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { FormField } from '@/components/form/FormField';
import { StatusInfoPopover } from '@/components/ui/StatusInfoPopover';

import type { Auditor, Department } from '@/types';
import { auditorService } from '@/services/auditor.service';
import { departmentService } from '@/services/department.service';

const schema = z.object({
  fullName: z.string().min(1),
  email: z.string().email(),
  employeeId: z.string().min(1),
  phone: z.string().optional(),
  departmentId: z.string().optional(),
  position: z.string().optional(),
  qualificationLevel: z.string().optional(),
  yearsExperience: z.coerce.number().min(0).max(100).optional(),
  type: z.string().min(1),
  status: z.string().min(1),
  isActive: z.boolean().optional(),
});

export default function AuditorForm() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = !!id;
  const queryClient = useQueryClient();
  const { register, handleSubmit, reset, formState: { errors } } = useForm<z.infer<typeof schema>>({ resolver: zodResolver(schema) });
  const [departments, setDepartments] = useState<Department[]>([]);
  const [nextStatus, setNextStatus] = useState('');

  useEffect(() => {
    departmentService.getAll().then((data: Department[]) => {
      setDepartments(data);
    });
  }, []);

  useEffect(() => {
    if (id) {
      auditorService.getById(id).then((data: Auditor) => reset({
        ...data,
        departmentId: data.departmentId || data.department?.id || '',
        yearsExperience: data.yearsExperience ?? undefined,
      }));
    }
  }, [id, reset]);

  const statusMutation = useMutation({
    mutationFn: (status: string) => auditorService.updateStatus(id!, status),
    onSuccess: () => {
      toast.success(t('common.success'));
      queryClient.invalidateQueries({ queryKey: ['auditors'] });
      queryClient.invalidateQueries({ queryKey: ['auditor', id] });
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
      const payload = {
        ...data,
        departmentId: data.departmentId || undefined,
        yearsExperience: data.yearsExperience ? Number(data.yearsExperience) : undefined,
      };
      if (id) {
        await auditorService.update(id, payload as Partial<Auditor>);
        toast.success(t('common.success'));
        queryClient.invalidateQueries({ queryKey: ['auditors'] });
        queryClient.invalidateQueries({ queryKey: ['auditor', id] });
        navigate(`/auditors/${id}`);
      } else {
        const created = await auditorService.create(payload as Partial<Auditor>);
        toast.success(t('common.success'));
        queryClient.invalidateQueries({ queryKey: ['auditors'] });
        navigate(`/auditors/${created.id}`);
      }
    } catch {
      toast.error(t('error.saveFailed'));
    }
  };

  const auditorStatuses = [
    { key: 'active', bg: 'bg-green-50 dark:bg-green-900/30', text: 'text-green-700 dark:text-green-400', dot: 'bg-green-600' },
    { key: 'inactive', bg: 'bg-gray-100 dark:bg-gray-800', text: 'text-slate-600 dark:text-slate-400', dot: 'bg-slate-400' },
    { key: 'on_leave', bg: 'bg-orange-50 dark:bg-orange-900/30', text: 'text-orange-700 dark:text-orange-400', dot: 'bg-orange-500' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" onClick={() => navigate('/auditors')} icon={<ArrowLeft className="h-4 w-4" />}>{t('common.back')}</Button>
        <h1 className="text-2xl font-bold">{id ? t('auditor.editAuditor') : t('auditor.newAuditor')}</h1>
      </div>
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-6">
          <div className="bg-white dark:bg-gray-900 rounded-xl border dark:border-gray-800 p-6 space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <FormField name="fullName" register={register} errors={errors} label={t('auditor.fullName')} required />
              <FormField name="employeeId" register={register} errors={errors} label={t('auditor.employeeId')} required />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <FormField name="email" register={register} errors={errors} label={t('auditor.email')} required htmlType="email" />
              <FormField name="phone" register={register} errors={errors} label={t('auditor.phone')} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <FormField name="type" register={register} errors={errors} label={t('auditor.auditorType')} required type="select" options={[
                { value: 'lead', label: t('auditor.leadAuditor') },
                { value: 'internal', label: t('auditor.internalAuditor') },
                { value: 'external', label: t('auditor.externalAuditor') },
              ]} />
              <FormField name="departmentId" register={register} errors={errors} label={t('auditor.department')} type="select" options={[
                { value: '', label: '— ' + t('common.none') + ' —' },
                ...departments.map((d) => ({ value: d.id, label: d.name })),
              ]} />
            </div>
            <FormField name="position" register={register} errors={errors} label={t('auditor.position')} />
            <div className="grid grid-cols-2 gap-4">
              <FormField name="qualificationLevel" register={register} errors={errors} label={t('auditor.qualificationLevel')} />
              <FormField name="yearsExperience" register={register} errors={errors} label={t('auditor.yearsExperience')} htmlType="number" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <FormField name="status" register={register} errors={errors} label={t('auditor.status')} type="select" options={[
                { value: 'active', label: t('auditor.active') },
                { value: 'inactive', label: t('auditor.inactive') },
                { value: 'on_leave', label: t('auditor.onLeave') },
              ]} />
            </div>
            <div className="flex items-center gap-2">
              <input id="isActive" type="checkbox" className="rounded border-gray-300 text-primary-600 focus:ring-primary-500" {...register('isActive')} />
              <label htmlFor="isActive" className="text-sm text-gray-700 dark:text-gray-300">{t('auditor.availableForAudits')}</label>
            </div>
          </div>

          <div>
            <div className="bg-white dark:bg-gray-900 rounded-xl border dark:border-gray-800 p-5 sticky top-4 space-y-4">
              <h3 className="text-xs font-bold text-gray-900 dark:text-gray-100 uppercase tracking-wider">
                {t('auditManagement.workflowActions')}
              </h3>
              <div className="flex flex-col gap-2">
                <Button type="submit" className="w-full justify-center" icon={<Save className="h-4 w-4" />}>{t('common.save')}</Button>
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
                      <option value="active">{t('auditor.active')}</option>
                      <option value="inactive">{t('auditor.inactive')}</option>
                      <option value="on_leave">{t('auditor.onLeave')}</option>
                    </select>
                  </div>
                  <Button
                    variant="secondary"
                    className="w-full justify-center text-xs"
                    icon={statusMutation.isPending ? null : <ArrowRight className="h-3.5 w-3.5" />}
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
                  {auditorStatuses.map((s, i) => (
                    <div key={s.key}>
                      <div className="flex items-center gap-1.5">
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${s.bg} ${s.text}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${s.dot}`} />
                          {t(`auditor.${s.key === 'on_leave' ? 'onLeave' : s.key}`)}
                        </span>
                        <StatusInfoPopover status={s.key} type="auditor" />
                      </div>
                      {i < auditorStatuses.length - 1 && <div className="pl-[10px] text-gray-300 dark:text-gray-600 text-xs leading-none">↓</div>}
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
                  {[
                    { key: 'active', labelKey: 'auditor.active', dot: 'bg-green-600' },
                    { key: 'inactive', labelKey: 'auditor.inactive', dot: 'bg-slate-400' },
                    { key: 'on_leave', labelKey: 'auditor.onLeave', dot: 'bg-orange-500' },
                  ].map((s) => {
                    const camel = s.key.replace(/_([a-z])/g, (_, l) => l.toUpperCase());
                    const action = t(`auditor.referenceData.${camel}.action`, { defaultValue: '' });
                    const responsible = t(`auditor.referenceData.${camel}.responsible`, { defaultValue: '' });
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
