import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useTranslation } from 'react-i18next';
import { FormField } from '@/components/form/FormField';
import { Button } from '@/components/ui/Button';
import { Save } from 'lucide-react';

const formSchema = z.object({
  trainingName: z.string().min(1),
  provider: z.string().min(1),
  date: z.string().min(1),
  expiryDate: z.string().optional(),
  certificateUrl: z.string().optional(),
});

type FormData = z.infer<typeof formSchema>;

interface TrainingRecordFormProps {
  onSubmit: (data: FormData) => Promise<void>;
  onCancel?: () => void;
}

export function TrainingRecordForm({ onSubmit, onCancel }: TrainingRecordFormProps) {
  const { t } = useTranslation();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>({ resolver: zodResolver(formSchema) });

  const handleFormSubmit = (data: FormData) => {
    onSubmit(data);
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
      <FormField name="trainingName" register={register} errors={errors} label={t('auditor.trainingTitle')} required />
      <FormField name="provider" register={register} errors={errors} label={t('auditor.trainingProvider')} required />
      <div className="grid grid-cols-2 gap-4">
        <FormField name="date" register={register} errors={errors} label={t('auditor.trainingDate')} required htmlType="date" />
        <FormField name="expiryDate" register={register} errors={errors} label={t('auditor.expiryDate')} htmlType="date" />
      </div>
      <FormField name="certificateUrl" register={register} errors={errors} label={t('auditor.certificateUrl')} />
      <div className="flex justify-end gap-3 pt-4">
        {onCancel && <Button type="button" variant="outline" onClick={onCancel}>{t('common.cancel')}</Button>}
        <Button type="submit" disabled={isSubmitting} icon={<Save className="h-4 w-4" />}>{t('common.save')}</Button>
      </div>
    </form>
  );
}
