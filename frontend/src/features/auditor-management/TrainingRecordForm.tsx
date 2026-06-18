import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Save } from 'lucide-react';

const schema = z.object({ title: z.string().min(1), provider: z.string().min(1), trainingDate: z.string().min(1), duration: z.string().min(1) });

export function TrainingRecordForm() {
  const { t } = useTranslation();
  const { register, handleSubmit } = useForm({ resolver: zodResolver(schema) });

  return (
    <form onSubmit={handleSubmit(() => { toast.success(t('common.success')); })} className="space-y-4">
      <Input label={t('auditor.trainingTitle')} required {...register('title')} />
      <Input label={t('auditor.trainingProvider')} required {...register('provider')} />
      <div className="grid grid-cols-2 gap-4">
        <Input label={t('auditor.trainingDate')} type="date" required {...register('trainingDate')} />
        <Input label={t('auditor.trainingDuration')} type="number" required {...register('duration')} />
      </div>
      <div className="flex justify-end gap-3 pt-4">
        <Button type="submit" icon={<Save className="h-4 w-4" />}>{t('common.save')}</Button>
      </div>
    </form>
  );
}
