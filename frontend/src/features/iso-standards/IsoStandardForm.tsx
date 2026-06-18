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
import { isoStandardService } from '@/services/iso-standard.service';
import type { IsoStandard } from '@/services/iso-standard.service';

const schema = z.object({
  name: z.string().min(1, 'validation.required'),
  code: z.string().min(1, 'validation.required'),
  version: z.string().min(1, 'validation.required'),
  description: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

export default function IsoStandardForm() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams();
  const queryClient = useQueryClient();
  const isEdit = !!id;

  const { data: existing } = useQuery({
    queryKey: ['iso-standard', id],
    queryFn: () => isoStandardService.getById(id!),
    enabled: isEdit,
  });

  const { register, handleSubmit, reset, formState: { errors } } = useForm<FormData>({ resolver: zodResolver(schema) });

  useEffect(() => {
    if (existing) {
      const e = existing as any;
      reset({ name: e.name || '', code: e.code || '', version: e.version || '', description: e.description || '' });
    }
  }, [existing, reset]);

  const mutation = useMutation({
    mutationFn: (data: FormData) => isEdit ? isoStandardService.update(id!, data) : isoStandardService.create(data),
    onSuccess: () => {
      toast.success(t('common.success'));
      queryClient.invalidateQueries({ queryKey: ['iso-standards'] });
      navigate('/iso-standards');
    },
    onError: () => toast.error(t('error.saveFailed')),
  });

  const onSubmit = (data: FormData) => mutation.mutate(data);

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="flex items-center gap-4">
        <Button variant="ghost" onClick={() => navigate('/iso-standards')} icon={<ArrowLeft className="h-4 w-4" />}>{t('common.back')}</Button>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">{isEdit ? t('isoStandard.editStandard') : t('isoStandard.newStandard')}</h1>
      </div>
      <form onSubmit={handleSubmit(onSubmit)} className="bg-white dark:bg-gray-900 rounded-xl border dark:border-gray-800 p-6 space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <Input label="Standard Name" required error={errors.name && t(errors.name.message as string)} {...register('name')} />
          <Input label="Code" required placeholder="e.g. ISO 9001" error={errors.code && t(errors.code.message as string)} {...register('code')} />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <Input label="Version" required placeholder="e.g. 2015" error={errors.version && t(errors.version.message as string)} {...register('version')} />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Description</label>
          <textarea className="block w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm dark:bg-gray-900 dark:border-gray-600 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-primary-500" rows={3} {...register('description')} />
        </div>
        <div className="flex justify-end gap-3 pt-4">
          <Button variant="outline" onClick={() => navigate('/iso-standards')}>{t('common.cancel')}</Button>
          <Button type="submit" disabled={mutation.isPending} icon={mutation.isPending ? undefined : <Save className="h-4 w-4" />}>
            {mutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : t('common.save')}
          </Button>
        </div>
      </form>
    </div>
  );
}
