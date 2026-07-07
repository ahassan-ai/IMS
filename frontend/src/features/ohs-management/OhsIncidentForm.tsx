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
  incidentDate: z.string().min(1, 'Incident date is required'),
  incidentType: z.string().optional(),
  severity: z.string().optional(),
  location: z.string().optional(),
  reportedById: z.string().optional(),
  departmentId: z.string().optional(),
  immediateActions: z.string().optional(),
});

const incidentTypeOptions = [
  { value: 'accident', label: 'Accident' },
  { value: 'near_miss', label: 'Near Miss' },
  { value: 'unsafe_act', label: 'Unsafe Act' },
  { value: 'unsafe_condition', label: 'Unsafe Condition' },
  { value: 'illness', label: 'Illness' },
];

const severityOptions = [
  { value: 'Minor', label: 'Minor' },
  { value: 'Moderate', label: 'Moderate' },
  { value: 'Severe', label: 'Severe' },
  { value: 'Critical', label: 'Critical' },
];

export default function OhsIncidentForm() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams();
  const queryClient = useQueryClient();

  const { data: incident } = useQuery({
    queryKey: ['ohsIncident', id],
    queryFn: () => ohsService.getIncidentById(id!),
    enabled: !!id,
  });

  const { data: departments } = useQuery({
    queryKey: ['departments'],
    queryFn: () => departmentService.getAll(),
  });

  const { register, handleSubmit, reset, formState: { errors } } = useForm({ resolver: zodResolver(schema) });

  useEffect(() => {
    if (incident) {
      reset({
        title: incident.title,
        description: incident.description || '',
        incidentDate: incident.incidentDate ? incident.incidentDate.split('T')[0] : '',
        incidentType: incident.incidentType || '',
        severity: incident.severity || '',
        location: incident.location || '',
        reportedById: incident.reportedById || '',
        departmentId: incident.departmentId || '',
        immediateActions: incident.immediateActions || '',
      });
    }
  }, [incident, reset]);

  const mutation = useMutation({
    mutationFn: (data: Record<string, unknown>) =>
      id ? ohsService.updateIncident(id, data) : ohsService.createIncident(data),
    onSuccess: () => {
      toast.success(t('common.success'));
      queryClient.invalidateQueries({ queryKey: ['ohsIncidents'] });
      navigate('/ohs/incidents');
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
          <Button variant="ghost" onClick={() => navigate('/ohs/incidents')} icon={<ArrowLeft className="h-4 w-4" />} />
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
              {id ? t('ohs.editIncident') : t('ohs.newIncident')}
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">{t('ohs.formSubtitle')}</p>
          </div>
        </div>
      </div>
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="bg-white dark:bg-gray-900 rounded-xl border dark:border-gray-800 p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField name="title" register={register} errors={errors} label={t('ohs.title')} required />
            <FormField name="incidentType" register={register} errors={errors} label={t('ohs.incidentType')} type="select" options={incidentTypeOptions} />
            <FormField name="severity" register={register} errors={errors} label={t('ohs.severity')} type="select" options={severityOptions} />
            <FormField name="incidentDate" register={register} errors={errors} label={t('ohs.date')} htmlType="date" required />
            <FormField name="location" register={register} errors={errors} label={t('ohs.location')} />
            <FormField name="reportedById" register={register} errors={errors} label={t('ohs.reportedBy')} />
            <FormField name="departmentId" register={register} errors={errors} label={t('ohs.department')} type="select" options={departmentOptions} />
            <div className="md:col-span-2">
              <FormField name="description" register={register} errors={errors} label={t('ohs.description')} type="textarea" rows={3} />
            </div>
            <div className="md:col-span-2">
              <FormField name="immediateActions" register={register} errors={errors} label={t('ohs.immediateActions')} type="textarea" rows={3} />
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2 mt-6">
          <Button type="submit" icon={<Save className="h-4 w-4" />} disabled={mutation.isPending}>
            {t('common.save')}
          </Button>
          <Button variant="ghost" className="text-gray-500" onClick={() => navigate('/ohs/incidents')}>
            {t('common.cancel')}
          </Button>
        </div>
      </form>
    </div>
  );
}
