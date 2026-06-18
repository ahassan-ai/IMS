import { useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { ArrowLeft, Save, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { userService } from '@/services/user.service';
import { departmentService } from '@/services/department.service';
import { siteService } from '@/services/site.service';
import { roleService } from '@/services/role.service';
import type { Department, Site, Role } from '@/types';

const schema = z.object({
  email: z.string().min(1, 'validation.required').email('validation.email'),
  password: z.string().optional().or(z.literal('')),
  firstName: z.string().min(1, 'validation.required'),
  lastName: z.string().min(1, 'validation.required'),
  jobTitle: z.string().optional(),
  departmentId: z.string().optional(),
  siteId: z.string().optional(),
  phone: z.string().optional(),
  isActive: z.boolean(),
  roleIds: z.array(z.string()).optional(),
});

type FormData = z.infer<typeof schema>;

export default function UserForm() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams();
  const queryClient = useQueryClient();
  const isEdit = !!id;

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
    resolver: zodResolver(schema),
    defaultValues: { isActive: true, roleIds: [] },
  });

  const selectedRoleIds = watch('roleIds') || [];

  useEffect(() => {
    if (existing) {
      const e = existing as any;
      reset({
        email: e.email || '',
        password: '',
        firstName: e.firstName || '',
        lastName: e.lastName || '',
        jobTitle: e.jobTitle || '',
        departmentId: e.departmentId || '',
        siteId: e.siteId || '',
        phone: e.phone || '',
        isActive: e.isActive ?? true,
        roleIds: e.roles?.map((r: any) => r.id) || [],
      });
    }
  }, [existing, reset]);

  const toggleRole = (roleId: string) => {
    const current = selectedRoleIds;
    if (current.includes(roleId)) {
      setValue('roleIds', current.filter((id) => id !== roleId), { shouldValidate: true });
    } else {
      setValue('roleIds', [...current, roleId], { shouldValidate: true });
    }
  };

  const mutation = useMutation({
    mutationFn: (data: FormData) => {
      const payload: any = { ...data };
      if (isEdit && !payload.password) delete payload.password;
      return isEdit ? userService.update(id!, payload) : userService.create(payload);
    },
    onSuccess: () => {
      toast.success(t('common.success'));
      queryClient.invalidateQueries({ queryKey: ['users'] });
      navigate('/users');
    },
    onError: () => toast.error(t('error.saveFailed')),
  });

  const onSubmit = (data: FormData) => mutation.mutate(data);

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="flex items-center gap-4">
        <Button variant="ghost" onClick={() => navigate('/users')} icon={<ArrowLeft className="h-4 w-4" />}>{t('common.back')}</Button>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">{isEdit ? t('user.editUser') : t('user.newUser')}</h1>
      </div>
      <form onSubmit={handleSubmit(onSubmit)} className="bg-white dark:bg-gray-900 rounded-xl border dark:border-gray-800 p-6 space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <Input label={t('user.firstName')} required error={errors.firstName && t(errors.firstName.message as string)} {...register('firstName')} />
          <Input label={t('user.lastName')} required error={errors.lastName && t(errors.lastName.message as string)} {...register('lastName')} />
        </div>
        <Input label={t('user.email')} type="email" required error={errors.email && t(errors.email.message as string)} {...register('email')} />
        <Input
          label={isEdit ? t('user.newPassword') : t('user.password')}
          type="password"
          required={!isEdit}
          error={errors.password && t(errors.password.message as string)}
          {...register('password')}
        />
        <div className="grid grid-cols-2 gap-4">
          <Input label={t('user.jobTitle')} {...register('jobTitle')} />
          <Input label={t('user.phone')} {...register('phone')} />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <Select label={t('user.department')} options={[
            { value: '', label: `— ${t('common.none')} —` },
            ...departments.map((d) => ({ value: d.id, label: d.name })),
          ]} {...register('departmentId')} />
          <Select label={t('user.site')} options={[
            { value: '', label: `— ${t('common.none')} —` },
            ...siteList.map((s) => ({ value: s.id, label: s.name })),
          ]} {...register('siteId')} />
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
          <input type="checkbox" {...register('isActive')} className="rounded border-gray-300 text-primary-600 focus:ring-primary-500" />
          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{t('common.active')}</span>
        </label>
        <div className="flex justify-end gap-3 pt-4">
          <Button variant="outline" onClick={() => navigate('/users')}>{t('common.cancel')}</Button>
          <Button type="submit" disabled={mutation.isPending} icon={mutation.isPending ? undefined : <Save className="h-4 w-4" />}>
            {mutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : t('common.save')}
          </Button>
        </div>
      </form>
    </div>
  );
}
