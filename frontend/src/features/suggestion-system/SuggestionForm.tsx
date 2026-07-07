import { useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useQuery, useQueryClient, useMutation } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import { ArrowLeft, Save } from 'lucide-react';
import { FormField } from '@/components/form/FormField';
import { Button } from '@/components/ui/Button';
import { suggestionService } from '@/services/suggestion.service';
import { departmentService } from '@/services/department.service';

const schema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string().min(1, 'Description is required'),
  departmentId: z.string().optional(),
  category: z.string().optional(),
  impact: z.string().optional(),
});

const categoryOptions = [
  { value: 'Quality', label: 'Quality' },
  { value: 'Safety', label: 'Safety' },
  { value: 'Efficiency', label: 'Efficiency' },
  { value: 'Cost Reduction', label: 'Cost Reduction' },
  { value: 'Environment', label: 'Environment' },
  { value: 'Other', label: 'Other' },
];

export default function SuggestionForm() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams();
  const queryClient = useQueryClient();

  const { data: suggestion } = useQuery({
    queryKey: ['suggestion', id],
    queryFn: () => suggestionService.getById(id!),
    enabled: !!id,
  });

  const { data: departments } = useQuery({
    queryKey: ['departments'],
    queryFn: () => departmentService.getAll(),
  });

  const { register, handleSubmit, reset, formState: { errors } } = useForm({ resolver: zodResolver(schema) });

  useEffect(() => {
    if (suggestion) {
      reset({
        title: suggestion.title,
        description: suggestion.description || '',
        departmentId: suggestion.departmentId || '',
        category: suggestion.category || '',
        impact: suggestion.impact || '',
      });
    }
  }, [suggestion, reset]);

  const mutation = useMutation({
    mutationFn: (data: Record<string, unknown>) =>
      id ? suggestionService.update(id, data) : suggestionService.create(data),
    onSuccess: () => {
      toast.success(t('common.success'));
      queryClient.invalidateQueries({ queryKey: ['suggestions'] });
      navigate('/suggestions');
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
          <Button variant="ghost" onClick={() => navigate('/suggestions')} icon={<ArrowLeft className="h-4 w-4" />} />
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
              {id ? t('suggestion.editSuggestion') : t('suggestion.newSuggestion')}
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">{t('suggestion.formSubtitle')}</p>
          </div>
        </div>
      </div>
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="bg-white dark:bg-gray-900 rounded-xl border dark:border-gray-800 p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField name="title" register={register} errors={errors} label={t('suggestion.title')} required />
            <FormField name="category" register={register} errors={errors} label={t('suggestion.category')} type="select" options={categoryOptions} />
            <FormField name="departmentId" register={register} errors={errors} label={t('suggestion.department')} type="select" options={departmentOptions} />
            <div className="md:col-span-2">
              <FormField name="description" register={register} errors={errors} label={t('suggestion.description')} type="textarea" required rows={3} />
            </div>
            <div className="md:col-span-2">
              <FormField name="impact" register={register} errors={errors} label={t('suggestion.impact')} type="textarea" rows={3} />
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2 mt-6">
          <Button type="submit" icon={<Save className="h-4 w-4" />} disabled={mutation.isPending}>
            {t('common.save')}
          </Button>
          <Button variant="ghost" className="text-gray-500" onClick={() => navigate('/suggestions')}>
            {t('common.cancel')}
          </Button>
        </div>
      </form>
    </div>
  );
}
