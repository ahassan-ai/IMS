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
import { customerSatisfactionService } from '@/services/customer-satisfaction.service';
import { departmentService } from '@/services/department.service';

const schema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string().optional(),
  surveyType: z.string().optional(),
  departmentId: z.string().optional(),
  startDate: z.string().min(1, 'Start date is required'),
  endDate: z.string().optional(),
});

const surveyTypeOptions = [
  { value: 'Customer', label: 'Customer' },
  { value: 'Employee', label: 'Employee' },
  { value: 'Stakeholder', label: 'Stakeholder' },
];

export default function SurveyForm() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams();
  const queryClient = useQueryClient();

  const { data: survey } = useQuery({
    queryKey: ['survey', id],
    queryFn: () => customerSatisfactionService.getSurveyById(id!),
    enabled: !!id,
  });

  const { data: departments } = useQuery({
    queryKey: ['departments'],
    queryFn: () => departmentService.getAll(),
  });

  const { register, handleSubmit, reset, formState: { errors } } = useForm({ resolver: zodResolver(schema) });

  useEffect(() => {
    if (survey) {
      reset({
        title: survey.title,
        description: survey.description || '',
        surveyType: survey.surveyType || '',
        departmentId: survey.departmentId || '',
        startDate: survey.startDate ? survey.startDate.split('T')[0] : '',
        endDate: survey.endDate ? survey.endDate.split('T')[0] : '',
      });
    }
  }, [survey, reset]);

  const mutation = useMutation({
    mutationFn: (data: Record<string, unknown>) =>
      id ? customerSatisfactionService.updateSurvey(id, data) : customerSatisfactionService.createSurvey(data),
    onSuccess: () => {
      toast.success(t('common.success'));
      queryClient.invalidateQueries({ queryKey: ['surveys'] });
      navigate('/customer-satisfaction');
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
          <Button variant="ghost" onClick={() => navigate('/customer-satisfaction')} icon={<ArrowLeft className="h-4 w-4" />} />
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
              {id ? t('customerSatisfaction.editSurvey') : t('customerSatisfaction.newSurvey')}
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">{t('customerSatisfaction.formSubtitle')}</p>
          </div>
        </div>
      </div>
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="bg-white dark:bg-gray-900 rounded-xl border dark:border-gray-800 p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField name="title" register={register} errors={errors} label={t('customerSatisfaction.title')} required />
            <FormField name="surveyType" register={register} errors={errors} label={t('customerSatisfaction.surveyType')} type="select" options={surveyTypeOptions} />
            <FormField name="departmentId" register={register} errors={errors} label={t('customerSatisfaction.department')} type="select" options={departmentOptions} />
            <FormField name="startDate" register={register} errors={errors} label={t('customerSatisfaction.startDate')} required htmlType="date" />
            <FormField name="endDate" register={register} errors={errors} label={t('customerSatisfaction.endDate')} htmlType="date" />
            <div className="md:col-span-2">
              <FormField name="description" register={register} errors={errors} label={t('customerSatisfaction.description')} type="textarea" rows={3} />
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2 mt-6">
          <Button type="submit" icon={<Save className="h-4 w-4" />} disabled={mutation.isPending}>
            {t('common.save')}
          </Button>
          <Button variant="ghost" className="text-gray-500" onClick={() => navigate('/customer-satisfaction')}>
            {t('common.cancel')}
          </Button>
        </div>
      </form>
    </div>
  );
}
