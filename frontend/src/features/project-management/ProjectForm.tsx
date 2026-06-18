import { useEffect, useState } from 'react';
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
import { Select } from '@/components/ui/Select';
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

  const { data: existing } = useQuery({
    queryKey: ['project', id],
    queryFn: () => projectService.getById(id!),
    enabled: isEdit,
  });

  const { data: sitesData } = useQuery({ queryKey: ['sites'], queryFn: () => siteService.getAll() });
  const { data: deptsData } = useQuery({ queryKey: ['departments'], queryFn: () => departmentService.getAll() });

  const sites: Site[] = Array.isArray(sitesData) ? sitesData : [];
  const departments: Department[] = Array.isArray(deptsData) ? deptsData : [];

  const { register, handleSubmit, reset, formState: { errors } } = useForm<FormData>({ resolver: zodResolver(schema) });

  useEffect(() => {
    if (existing) {
      const e = existing as any;
      reset({ name: e.name || '', code: e.code || '', siteId: e.siteId || '', departmentId: e.departmentId || '', startDate: e.startDate || '', endDate: e.endDate || '', status: e.status || 'active' });
    }
  }, [existing, reset]);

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

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="flex items-center gap-4">
        <Button variant="ghost" onClick={() => navigate('/projects')} icon={<ArrowLeft className="h-4 w-4" />}>{t('common.back')}</Button>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">{isEdit ? t('project.editProject') : t('project.newProject')}</h1>
      </div>
      <form onSubmit={handleSubmit(onSubmit)} className="bg-white dark:bg-gray-900 rounded-xl border dark:border-gray-800 p-6 space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <Input label="Project Name" required error={errors.name && t(errors.name.message as string)} {...register('name')} />
          <Input label="Code" required placeholder="e.g. PRJ-001" error={errors.code && t(errors.code.message as string)} {...register('code')} />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <Select label="Site" required placeholder="Select Site" options={sites.map((s) => ({ value: s.id, label: s.name }))} error={errors.siteId && t(errors.siteId.message as string)} {...register('siteId')} />
          <Select label="Department" required placeholder="Select Department" options={departments.map((d) => ({ value: d.id, label: d.name }))} error={errors.departmentId && t(errors.departmentId.message as string)} {...register('departmentId')} />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <Input label="Start Date" type="date" {...register('startDate')} />
          <Input label="End Date" type="date" {...register('endDate')} />
        </div>
        <Select label="Status" options={[
          { value: 'active', label: 'Active' },
          { value: 'inactive', label: 'Inactive' },
          { value: 'on_hold', label: 'On Hold' },
          { value: 'completed', label: 'Completed' },
          { value: 'cancelled', label: 'Cancelled' },
        ]} {...register('status')} />
        <div className="flex justify-end gap-3 pt-4">
          <Button variant="outline" onClick={() => navigate('/projects')}>{t('common.cancel')}</Button>
          <Button type="submit" disabled={mutation.isPending} icon={mutation.isPending ? undefined : <Save className="h-4 w-4" />}>
            {mutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : t('common.save')}
          </Button>
        </div>
      </form>
    </div>
  );
}
