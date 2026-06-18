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

  const { register, handleSubmit, reset, formState: { errors } } = useForm<FormData>({ resolver: zodResolver(schema) });

  useEffect(() => {
    if (existing) {
      const e = existing as any;
      reset({ name: e.name || '', code: e.code || '', address: e.address || '', city: e.city || '', country: e.country || '', managerId: e.managerId || '', isActive: e.isActive !== false ? 'true' : 'false' });
    }
  }, [existing, reset]);

  const mutation = useMutation({
    mutationFn: (data: FormData) => {
      const payload = { ...data, managerId: data.managerId || undefined, isActive: data.isActive === 'true' };
      return isEdit ? siteService.update(id!, payload) : siteService.create(payload);
    },
    onSuccess: () => { toast.success(t('common.success')); queryClient.invalidateQueries({ queryKey: ['sites'] }); navigate('/sites'); },
    onError: () => toast.error(t('error.saveFailed')),
  });

  const onSubmit = (data: FormData) => mutation.mutate(data);

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="flex items-center gap-4">
        <Button variant="ghost" onClick={() => navigate('/sites')} icon={<ArrowLeft className="h-4 w-4" />}>{t('common.back')}</Button>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">{isEdit ? t('site.editSite') : t('site.newSite')}</h1>
      </div>
      <form onSubmit={handleSubmit(onSubmit)} className="bg-white dark:bg-gray-900 rounded-xl border dark:border-gray-800 p-6 space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <Input label="Name" required error={errors.name && t(errors.name.message as string)} {...register('name')} />
          <Input label="Code" required error={errors.code && t(errors.code.message as string)} {...register('code')} />
        </div>
        <Input label="Address" {...register('address')} />
        <div className="grid grid-cols-2 gap-4">
          <Input label="City" {...register('city')} />
          <Input label="Country" {...register('country')} />
        </div>
        <Select label="Manager" options={[
          { value: '', label: '— Select Manager —' },
          ...users.map((u) => {
            const name = u.fullName || [u.firstName, u.lastName].filter(Boolean).join(' ') || u.email || u.id;
            return { value: u.id, label: name };
          }),
        ]} {...register('managerId')} />
        <Select label="Status" options={[
          { value: 'true', label: 'Active' },
          { value: 'false', label: 'Inactive' },
        ]} {...register('isActive')} />
        <div className="flex justify-end gap-3 pt-4">
          <Button variant="outline" onClick={() => navigate('/sites')}>{t('common.cancel')}</Button>
          <Button type="submit" disabled={mutation.isPending} icon={mutation.isPending ? undefined : <Save className="h-4 w-4" />}>
            {mutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : t('common.save')}
          </Button>
        </div>
      </form>
    </div>
  );
}
