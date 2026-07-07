import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { ArrowLeft, ArrowRight, Save, Loader2, BookOpen } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { FormField } from '@/components/form/FormField';
import { StatusInfoPopover } from '@/components/ui/StatusInfoPopover';
import { projectService } from '@/services/project.service';
import { siteService } from '@/services/site.service';
import { departmentService } from '@/services/department.service';
import type { Site } from '@/types';
import type { Department } from '@/types';

const schema = z.object({
  name: z.string().min(1, 'validation.required'),
  code: z.string().min(1, 'validation.required'),
  siteId: z.string().min(1, 'validation.required'),
  departmentId: z.string().min(1, 'validation.required'),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  status: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

export default function ProjectForm() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams();
  const queryClient = useQueryClient();
  const isEdit = !!id;
  const [nextStatus, setNextStatus] = useState('');

  const { data: existing } = useQuery({
    queryKey: ['project', id],
    queryFn: () => projectService.getById(id!),
    enabled: isEdit,
  });

  const { data: sitesData } = useQuery({ queryKey: ['sites'], queryFn: () => siteService.getAll() });
  const { data: deptsData } = useQuery({ queryKey: ['departments'], queryFn: () => departmentService.getAll() });

  const sites: Site[] = Array.isArray(sitesData) ? sitesData : [];
  const departments: Department[] = Array.isArray(deptsData) ? deptsData : [];

  const { register, handleSubmit, reset, watch, formState: { errors } } = useForm<FormData>({ resolver: zodResolver(schema) });
  const _currentStatus = watch('status') || 'active';

  useEffect(() => {
    if (existing) {
      reset({ name: existing.name || '', code: existing.code || '', siteId: existing.siteId || '', departmentId: existing.departmentId || '', startDate: existing.startDate || '', endDate: existing.endDate || '', status: existing.status || 'active' });
    }
  }, [existing, reset]);

  const statusMutation = useMutation({
    mutationFn: (status: string) => projectService.updateStatus(id!, status),
    onSuccess: () => {
      toast.success(t('common.success'));
      queryClient.invalidateQueries({ queryKey: ['project', id] });
      setNextStatus('');
    },
    onError: () => toast.error(t('error.updateFailed')),
  });

  const handleAdvanceStatus = () => {
    if (!nextStatus || !isEdit) return;
    statusMutation.mutate(nextStatus);
  };

  const mutation = useMutation({
    mutationFn: (data: FormData) => isEdit ? projectService.update(id!, data) : projectService.create(data),
    onSuccess: () => {
      toast.success(t('common.success'));
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      navigate('/projects');
    },
    onError: () => toast.error(t('error.saveFailed')),
  });

  const onSubmit = (data: FormData) => mutation.mutate(data);

  const statuses = [
    { key: 'active', bg: 'bg-green-50 dark:bg-green-900/30', text: 'text-green-700 dark:text-green-400', dot: 'bg-green-600' },
    { key: 'inactive', bg: 'bg-gray-100 dark:bg-gray-800', text: 'text-gray-600 dark:text-gray-400', dot: 'bg-gray-400' },
    { key: 'on_hold', bg: 'bg-amber-50 dark:bg-amber-900/30', text: 'text-amber-700 dark:text-amber-400', dot: 'bg-amber-500' },
    { key: 'completed', bg: 'bg-blue-50 dark:bg-blue-900/30', text: 'text-blue-700 dark:text-blue-400', dot: 'bg-blue-500' },
    { key: 'cancelled', bg: 'bg-red-50 dark:bg-red-900/30', text: 'text-red-700 dark:text-red-400', dot: 'bg-red-500' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" onClick={() => navigate('/projects')} icon={<ArrowLeft className="h-4 w-4" />}>{t('common.back')}</Button>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">{isEdit ? t('project.editProject') : t('project.newProject')}</h1>
      </div>
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-6">
          <div className="space-y-6">
            <div className="bg-white dark:bg-gray-900 rounded-xl border dark:border-gray-800 p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <FormField name="name" register={register} errors={errors} label="Project Name" required />
                <FormField name="code" register={register} errors={errors} label="Code" required placeholder="e.g. PRJ-001" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <FormField name="siteId" register={register} errors={errors} label="Site" required placeholder="Select Site" type="select" options={sites.map((s) => ({ value: s.id, label: s.name }))} />
                <FormField name="departmentId" register={register} errors={errors} label="Department" required placeholder="Select Department" type="select" options={departments.map((d) => ({ value: d.id, label: d.name }))} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <FormField name="startDate" register={register} errors={errors} label="Start Date" htmlType="date" />
                <FormField name="endDate" register={register} errors={errors} label="End Date" htmlType="date" />
              </div>
            </div>
          </div>

          <div>
            <div className="bg-white dark:bg-gray-900 rounded-xl border dark:border-gray-800 p-5 sticky top-4 space-y-4">
              <h3 className="text-xs font-bold text-gray-900 dark:text-gray-100 uppercase tracking-wider">
                {t('auditManagement.workflowActions')}
              </h3>

              <div className="flex flex-col gap-2">
                <Button
                  type="submit"
                  disabled={mutation.isPending}
                  variant="outline"
                  className="w-full justify-center"
                  icon={mutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                >
                  {mutation.isPending ? t('common.saving') : t('common.save')}
                </Button>
              </div>

              {isEdit && (
                <div className="border-t dark:border-gray-700 pt-4">
                  <p className="text-xs font-semibold text-gray-900 dark:text-gray-100 mb-3">
                    {t('auditManagement.advanceStatus')}
                  </p>
                  <div className="mb-2 flex items-center gap-2">
                    <select
                      value={nextStatus}
                      onChange={(e) => setNextStatus(e.target.value)}
                      className="flex-1 rounded-lg border border-gray-300 bg-white px-3 py-2 text-xs dark:bg-gray-900 dark:border-gray-600 dark:text-gray-100"
                    >
                      <option value="">{t('auditManagement.selectNextStatus')}</option>
                      <option value="active">{t('project.status.active')}</option>
                      <option value="inactive">{t('project.status.inactive')}</option>
                      <option value="on_hold">{t('project.status.onHold')}</option>
                      <option value="completed">{t('project.status.completed')}</option>
                      <option value="cancelled">{t('project.status.cancelled')}</option>
                    </select>
                  </div>
                  <Button
                    variant="secondary"
                    className="w-full justify-center text-xs"
                    icon={statusMutation.isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <ArrowRight className="h-3.5 w-3.5" />}
                    onClick={handleAdvanceStatus}
                    disabled={!nextStatus || statusMutation.isPending}
                  >
                    {t('auditManagement.advanceStatus')}
                  </Button>
                </div>
              )}

              <div className="border-t dark:border-gray-700 pt-4">
                <p className="text-xs font-semibold text-gray-900 dark:text-gray-100 mb-3">
                  {t('auditManagement.statusFlow')}
                </p>
                <div className="flex flex-col gap-[3px] text-xs text-gray-400">
                  {statuses.map((s, i) => (
                    <div key={s.key}>
                      <div className="flex items-center gap-1.5">
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${s.bg} ${s.text}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${s.dot}`} />
                          {t(`project.status.${s.key.replace(/_([a-z])/g, (_, l) => l.toUpperCase())}`)}
                        </span>
                        <StatusInfoPopover status={s.key} type="project" />
                      </div>
                      {i < statuses.length - 1 && <div className="pl-[10px] text-gray-300 dark:text-gray-600 text-xs leading-none">↓</div>}
                    </div>
                  ))}
                </div>
              </div>

              <div className="border-t dark:border-gray-700 pt-4">
                <p className="text-xs font-semibold text-gray-900 dark:text-gray-100 mb-3 flex items-center gap-1.5">
                  <BookOpen className="h-3.5 w-3.5" />
                  {t('auditManagement.referenceData')}
                </p>
                <div className="space-y-1.5">
                  {statuses.map((s) => {
                    const camel = s.key.replace(/_([a-z])/g, (_, l) => l.toUpperCase());
                    const action = t(`project.referenceData.${camel}.action`, { defaultValue: '' });
                    const responsible = t(`project.referenceData.${camel}.responsible`, { defaultValue: '' });
                    if (!action && !responsible) return null;
                    return (
                      <div key={s.key} className="flex items-start gap-2 text-xs">
                        <span className={`w-1.5 h-1.5 rounded-full ${s.dot} mt-1.5 shrink-0`} />
                        <div className="flex-1 min-w-0">
                          <span className="font-medium text-gray-700 dark:text-gray-300">{t(`project.status.${camel}`)}</span>
                          {action && <p className="text-gray-500 dark:text-gray-400 leading-relaxed mt-0.5">{action}</p>}
                          {responsible && (
                            <p className="text-gray-400 dark:text-gray-500 text-[10px] mt-0.5">
                              {t('auditManagement.responsible')}: {responsible}
                            </p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
