import { useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import { ArrowLeft, Save } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Textarea } from '@/components/ui/Textarea';
import { capaService } from '@/services/capa.service';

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
  const isEdit = !!id;

  const { data: capa } = useQuery({
    queryKey: ['capa', id],
    queryFn: () => capaService.getById(id!),
    enabled: isEdit,
  });

  const { register, handleSubmit, reset, formState: { errors } } = useForm({ resolver: zodResolver(schema) });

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

  const onSubmit = async (data: any) => {
    try {
      if (isEdit) {
        await capaService.update(id!, data);
      } else {
        await capaService.create(data);
      }
      toast.success(t('common.success'));
      navigate('/capa');
    } catch {
      toast.error(t('common.error'));
    }
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="flex items-center gap-4">
        <Button variant="ghost" onClick={() => navigate('/capa')} icon={<ArrowLeft className="h-4 w-4" />}>{t('common.back')}</Button>
        <h1 className="text-2xl font-bold dark:text-gray-100">{id ? t('capa.editCapa') : t('capa.newCapa')}</h1>
      </div>
      <form onSubmit={handleSubmit(onSubmit)} className="bg-white dark:bg-gray-900 rounded-xl border dark:border-gray-800 p-6 space-y-4">
        <Select label={t('capa.capaType')} required options={[
          { value: 'corrective', label: t('capa.corrective') },
          { value: 'preventive', label: t('capa.preventive') },
        ]} {...register('type')} />
        <Input label={t('capa.capaTitle')} required {...register('title')} error={errors.title?.message as string} />
        <Textarea label={t('capa.description')} required rows={4} {...register('description')} error={errors.description?.message as string} />
        <Input label={t('capa.sourceNcr')} placeholder="NCR-2026-001" {...register('sourceNcr')} />
        <Textarea label={t('capa.rootCause')} rows={3} {...register('rootCause')} />
        <div className="flex justify-end gap-3 pt-4">
          <Button variant="outline" onClick={() => navigate('/capa')}>{t('common.cancel')}</Button>
          <Button type="submit" icon={<Save className="h-4 w-4" />}>{t('common.save')}</Button>
        </div>
      </form>
    </div>
  );
}