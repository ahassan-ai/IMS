import { useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useQuery, useQueryClient, useMutation } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import { ArrowLeft, Save } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { FormField } from '@/components/form/FormField';
import { ohsService } from '@/services/ohs.service';
import { departmentService } from '@/services/department.service';

const schema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string().optional(),
  riskLevel: z.string().optional(),
  location: z.string().optional(),
  departmentId: z.string().optional(),
  identificationDate: z.string().min(1, 'Identification date is required'),
  controlMeasures: z.string().optional(),
});

const riskLevelOptions = [
  { value: 'Low', label: 'Low' },
  { value: 'Medium', label: 'Medium' },
  { value: 'High', label: 'High' },
  { value: 'Critical', label: 'Critical' },
];

export default function OhsHazardForm() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams();
  const queryClient = useQueryClient();

  const { data: hazard } = useQuery({
    queryKey: ['ohsHazard', id],
    queryFn: () => ohsService.getHazardById(id!),
    enabled: !!id,
  });

  const { data: departments } = useQuery({
    queryKey: ['departments'],
    queryFn: () => departmentService.getAll(),
  });

  const { register, handleSubmit, reset, formState: { errors } } = useForm({ resolver: zodResolver(schema) });

  useEffect(() => {
    if (hazard) {
      reset({
        title: hazard.title,
        description: hazard.description || '',
        riskLevel: hazard.riskLevel || '',
        location: hazard.location || '',
        departmentId: hazard.departmentId || '',
        identificationDate: hazard.identificationDate ? hazard.identificationDate.split('T')[0] : '',
        controlMeasures: hazard.controlMeasures || '',
      });
    }
  }, [hazard, reset]);

  const mutation = useMutation({
    mutationFn: (data: Record<string, unknown>) =>
      id ? ohsService.updateHazard(id, data) : ohsService.createHazard(data),
    onSuccess: () => {
      toast.success(t('common.success'));
      queryClient.invalidateQueries({ queryKey: ['ohsHazards'] });
      navigate('/ohs');
    },
    onError: () => toast.error(t('common.error')),
  });

  const onSubmit = (data: Record<string, unknown>) => {
    mutation.mutate(data);
  };

  const deptList = (Array.isArray(departments) ? departments : []) as { id: string; name: string }[];
  const departmentOptions = deptList.map((d) => ({ value: d.id, label: d.name }));

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={() => navigate('/ohs')} icon={<ArrowLeft className="h-4 w-4" />} />
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
              {id ? t('ohs.editHazard') : t('ohs.newHazard')}
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">{t('ohs.formSubtitle')}</p>
          </div>
        </div>
      </div>
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="bg-white dark:bg-gray-900 rounded-xl border dark:border-gray-800 p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField name="title" register={register} errors={errors} label={t('ohs.title')} required />
            <FormField name="riskLevel" register={register} errors={errors} label={t('ohs.riskLevel')} type="select" options={riskLevelOptions} />
            <FormField name="location" register={register} errors={errors} label={t('ohs.location')} />
            <FormField name="identificationDate" register={register} errors={errors} label={t('ohs.identificationDate')} htmlType="date" required />
            <FormField name="departmentId" register={register} errors={errors} label={t('ohs.department')} type="select" options={departmentOptions} />
            <div className="md:col-span-2">
              <FormField name="description" register={register} errors={errors} label={t('ohs.description')} type="textarea" rows={3} />
            </div>
            <div className="md:col-span-2">
              <FormField name="controlMeasures" register={register} errors={errors} label={t('ohs.controlMeasures')} type="textarea" rows={3} />
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2 mt-6">
          <Button type="submit" icon={<Save className="h-4 w-4" />} disabled={mutation.isPending}>
            {t('common.save')}
          </Button>
          <Button variant="ghost" className="text-gray-500" onClick={() => navigate('/ohs')}>
            {t('common.cancel')}
          </Button>
        </div>
      </form>
    </div>
  );
}
