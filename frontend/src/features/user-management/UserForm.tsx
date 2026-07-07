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
import { StatusInfoPopover } from '@/components/ui/StatusInfoPopover';
import { FormField } from '@/components/form/FormField';
import { userService } from '@/services/user.service';
import { departmentService } from '@/services/department.service';
import { siteService } from '@/services/site.service';
import { roleService } from '@/services/role.service';
import type { Department, Site, Role } from '@/types';

const baseSchema = z.object({
  email: z.string().min(1, 'validation.required').email('validation.email'),
  firstName: z.string().min(1, 'validation.required'),
  lastName: z.string().min(1, 'validation.required'),
  jobTitle: z.string().optional(),
  departmentId: z.string().optional(),
  siteId: z.string().optional(),
  phone: z.string().optional(),
  isActive: z.boolean(),
  roleIds: z.array(z.string()).optional(),
});

const createSchema = baseSchema.extend({
  password: z.string().min(8, 'validation.minLength'),
});

const editSchema = baseSchema.extend({
  password: z.string().optional().or(z.literal('')),
});

type FormData = z.infer<typeof baseSchema> & { password?: string };

export default function UserForm() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams();
  const queryClient = useQueryClient();
  const isEdit = !!id;
  const [nextStatus, setNextStatus] = useState('');

  const { data: depts } = useQuery({
    queryKey: ['departments'],
    queryFn: () => departmentService.getAll(),
  });
  const departments: Department[] = Array.isArray(depts) ? depts : [];

  const { data: sites } = useQuery({
    queryKey: ['sites'],
    queryFn: () => siteService.getAll(),
  });
  const siteList: Site[] = Array.isArray(sites) ? sites : [];

  const { data: roles } = useQuery({
    queryKey: ['roles'],
    queryFn: () => roleService.getAll(),
  });
  const roleList: Role[] = Array.isArray(roles) ? roles : [];

  const { data: existing } = useQuery({
    queryKey: ['user', id],
    queryFn: () => userService.getById(id!),
    enabled: isEdit,
  });

  const { register, handleSubmit, reset, watch, setValue, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(isEdit ? editSchema : createSchema),
    defaultValues: { isActive: true, roleIds: [] },
  });

  const selectedRoleIds = watch('roleIds') || [];
  const _currentActive = watch('isActive');

  useEffect(() => {
    if (existing) {
      reset({
        email: existing.email || '',
        password: '',
        firstName: existing.firstName || '',
        lastName: existing.lastName || '',
        jobTitle: existing.jobTitle || '',
        departmentId: existing.departmentId || '',
        siteId: existing.siteId || '',
        phone: existing.phone || '',
        isActive: existing.isActive ?? true,
        roleIds: existing.roles?.map((r) => r.id) || [],
      });
    }
  }, [existing, reset]);

  const statusMutation = useMutation({
    mutationFn: (status: string) => userService.updateStatus(id!, status),
    onSuccess: () => {
      toast.success(t('common.success'));
      queryClient.invalidateQueries({ queryKey: ['user', id] });
      setNextStatus('');
    },
    onError: () => toast.error(t('error.updateFailed')),
  });

  const handleAdvanceStatus = () => {
    if (!nextStatus || !isEdit) return;
    statusMutation.mutate(nextStatus);
  };

  const toggleRole = (roleId: string) => {
    const current = selectedRoleIds;
    if (current.includes(roleId)) {
      setValue('roleIds', current.filter((id) => id !== roleId), { shouldValidate: true });
    } else {
      setValue('roleIds', [...current, roleId], { shouldValidate: true });
    }
  };

  const mutation = useMutation({
    mutationFn: (formData: FormData) => {
      const data = formData as { email: string; password?: string; firstName: string; lastName: string; jobTitle?: string; departmentId?: string; siteId?: string; phone?: string; isActive?: boolean; roleIds?: string[] };
      if (isEdit && !data.password) {
        const { password: _password, ...rest } = data;
        return userService.update(id!, rest);
      }
      if (isEdit) return userService.update(id!, data);
      return userService.create(data as { email: string; password: string; firstName: string; lastName: string; jobTitle?: string; departmentId?: string; siteId?: string; phone?: string; isActive?: boolean; roleIds?: string[] });
    },
    onSuccess: () => {
      toast.success(t('common.success'));
      queryClient.invalidateQueries({ queryKey: ['users'] });
      navigate('/users');
    },
    onError: (error: any) => {
      const msg = error.serverMessage || error.response?.data?.message;
      const message = Array.isArray(msg) ? msg[0] : msg;
      toast.error(message || t('error.saveFailed'));
    },
  });

  const onSubmit = (data: FormData) => {
    const cleaned = {
      ...data,
      departmentId: data.departmentId || undefined,
      siteId: data.siteId || undefined,
      phone: data.phone || undefined,
      jobTitle: data.jobTitle || undefined,
    };
    mutation.mutate(cleaned);
  };

  const statuses = [
    { key: 'active', bg: 'bg-green-50 dark:bg-green-900/30', text: 'text-green-700 dark:text-green-400', dot: 'bg-green-600' },
    { key: 'inactive', bg: 'bg-gray-100 dark:bg-gray-800', text: 'text-gray-600 dark:text-gray-400', dot: 'bg-gray-400' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" onClick={() => navigate('/users')} icon={<ArrowLeft className="h-4 w-4" />}>{t('common.back')}</Button>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">{isEdit ? t('user.editUser') : t('user.newUser')}</h1>
      </div>
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-6">
          <div className="space-y-6">
            <div className="bg-white dark:bg-gray-900 rounded-xl border dark:border-gray-800 p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <FormField name="firstName" register={register} errors={errors} label={t('user.firstName')} required />
                <FormField name="lastName" register={register} errors={errors} label={t('user.lastName')} required />
              </div>
              <FormField name="email" register={register} errors={errors} label={t('user.email')} htmlType="email" required />
              <FormField
                name="password"
                register={register}
                errors={errors}
                label={isEdit ? t('user.newPassword') : t('user.password')}
                htmlType="password"
                required={!isEdit}
              />
              <div className="grid grid-cols-2 gap-4">
                <FormField name="jobTitle" register={register} errors={errors} label={t('user.jobTitle')} />
                <FormField name="phone" register={register} errors={errors} label={t('user.phone')} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <FormField name="departmentId" register={register} errors={errors} label={t('user.department')} type="select" options={[
                  { value: '', label: `— ${t('common.none')} —` },
                  ...departments.map((d) => ({ value: d.id, label: d.name })),
                ]} />
                <FormField name="siteId" register={register} errors={errors} label={t('user.site')} type="select" options={[
                  { value: '', label: `— ${t('common.none')} —` },
                  ...siteList.map((s) => ({ value: s.id, label: s.name })),
                ]} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">{t('user.roles')}</label>
                <div className="flex gap-2 flex-wrap">
                  {roleList.map((role) => (
                    <button
                      key={role.id}
                      type="button"
                      onClick={() => toggleRole(role.id)}
                      className={`px-3 py-1.5 rounded-lg text-sm border transition-colors ${
                        selectedRoleIds.includes(role.id)
                          ? 'bg-primary-100 border-primary-400 text-primary-700 dark:bg-primary-900 dark:border-primary-600 dark:text-primary-300'
                          : 'border-gray-300 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800'
                      }`}
                    >
                      {role.name}
                    </button>
                  ))}
                  {!roleList.length && <span className="text-gray-400 text-sm">{t('user.noRoles')}</span>}
                </div>
              </div>
              <label className="flex items-center gap-2 cursor-pointer">
                <input id="isActive" type="checkbox" {...register('isActive')} className="rounded border-gray-300 text-primary-600 focus:ring-primary-500" />
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{t('common.active')}</span>
              </label>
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
                      <option value="active">{t('user.status.active')}</option>
                      <option value="inactive">{t('user.status.inactive')}</option>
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
                          {t(`user.status.${s.key}`)}
                        </span>
                        <StatusInfoPopover status={s.key} type="user" />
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
                    const action = t(`user.referenceData.${s.key}.action`, { defaultValue: '' });
                    const responsible = t(`user.referenceData.${s.key}.responsible`, { defaultValue: '' });
                    if (!action && !responsible) return null;
                    return (
                      <div key={s.key} className="flex items-start gap-2 text-xs">
                        <span className={`w-1.5 h-1.5 rounded-full ${s.dot} mt-1.5 shrink-0`} />
                        <div className="flex-1 min-w-0">
                          <span className="font-medium text-gray-700 dark:text-gray-300">{t(`user.status.${s.key}`)}</span>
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
