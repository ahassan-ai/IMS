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
import { meetingService } from '@/services/meeting.service';
import { departmentService } from '@/services/department.service';

const schema = z.object({
  title: z.string().min(1, 'Title is required'),
  meetingType: z.string().optional(),
  departmentId: z.string().optional(),
  date: z.string().min(1, 'Date is required'),
  startTime: z.string().optional(),
  endTime: z.string().optional(),
  location: z.string().optional(),
  agenda: z.string().optional(),
});

const meetingTypeOptions = [
  { value: 'Management Review', label: 'Management Review' },
  { value: 'Quality', label: 'Quality' },
  { value: 'Safety', label: 'Safety' },
  { value: 'Departmental', label: 'Departmental' },
  { value: 'Project', label: 'Project' },
  { value: 'Other', label: 'Other' },
];

export default function MeetingForm() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams();
  const queryClient = useQueryClient();

  const { data: meeting } = useQuery({
    queryKey: ['meeting', id],
    queryFn: () => meetingService.getById(id!),
    enabled: !!id,
  });

  const { data: departments } = useQuery({
    queryKey: ['departments'],
    queryFn: () => departmentService.getAll(),
  });

  const { register, handleSubmit, reset, formState: { errors } } = useForm({ resolver: zodResolver(schema) });

  useEffect(() => {
    if (meeting) {
      reset({
        title: meeting.title,
        meetingType: meeting.meetingType || '',
        departmentId: meeting.departmentId || '',
        date: meeting.date ? meeting.date.split('T')[0] : '',
        startTime: meeting.startTime || '',
        endTime: meeting.endTime || '',
        location: meeting.location || '',
        agenda: meeting.agenda || '',
      });
    }
  }, [meeting, reset]);

  const mutation = useMutation({
    mutationFn: (data: Record<string, unknown>) =>
      id ? meetingService.update(id, data) : meetingService.create(data),
    onSuccess: () => {
      toast.success(t('common.success'));
      queryClient.invalidateQueries({ queryKey: ['meetings'] });
      navigate('/meetings');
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
          <Button variant="ghost" onClick={() => navigate('/meetings')} icon={<ArrowLeft className="h-4 w-4" />} />
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
              {id ? t('meeting.editMeeting') : t('meeting.newMeeting')}
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">{t('meeting.formSubtitle')}</p>
          </div>
        </div>
      </div>
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="bg-white dark:bg-gray-900 rounded-xl border dark:border-gray-800 p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField name="title" register={register} errors={errors} label={t('meeting.title')} required />
            <FormField name="meetingType" register={register} errors={errors} label={t('meeting.meetingType')} type="select" options={meetingTypeOptions} />
            <FormField name="departmentId" register={register} errors={errors} label={t('meeting.department')} type="select" options={departmentOptions} />
            <FormField name="date" register={register} errors={errors} label={t('meeting.date')} required htmlType="date" />
            <FormField name="startTime" register={register} errors={errors} label={t('meeting.startTime')} htmlType="time" />
            <FormField name="endTime" register={register} errors={errors} label={t('meeting.endTime')} htmlType="time" />
            <FormField name="location" register={register} errors={errors} label={t('meeting.location')} />
            <div className="md:col-span-2">
              <FormField name="agenda" register={register} errors={errors} label={t('meeting.agenda')} type="textarea" rows={3} />
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2 mt-6">
          <Button type="submit" icon={<Save className="h-4 w-4" />} disabled={mutation.isPending}>
            {t('common.save')}
          </Button>
          <Button variant="ghost" className="text-gray-500" onClick={() => navigate('/meetings')}>
            {t('common.cancel')}
          </Button>
        </div>
      </form>
    </div>
  );
}
