import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useQuery } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { ArrowLeft, Save, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { auditProgramService } from '@/services/audit-program.service';
import api from '@/services/api';
import type { Department } from '@/types';

interface DeptOption {
  id: string;
  name: string;
  code: string;
}

const programSchema = z.object({
  name: z.string().min(1, 'validation.required'),
  description: z.string().optional(),
  year: z.string().min(1, 'validation.required'),
  projectId: z.string().optional(),
});

type ProgramFormData = z.infer<typeof programSchema>;

export default function AuditProgramForm() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = !!id;
  const [selectedDepts, setSelectedDepts] = useState<string[]>([]);

  const { data: program, isLoading: loadingProgram } = useQuery({
    queryKey: ['audit-program', id],
    queryFn: () => auditProgramService.getById(id!),
    enabled: isEdit,
  });

  const { data: deptData, isLoading: loadingDepts } = useQuery({
    queryKey: ['departments'],
    queryFn: () => api.get('/departments').then((r) => r.data),
  });

  const { data: projectData, isLoading: loadingProjects } = useQuery({
    queryKey: ['projects'],
    queryFn: () => api.get('/projects').then((r) => r.data),
  });

  const departments: DeptOption[] =
    deptData?.data || deptData || [];

  const projects: { id: string; name: string; code: string }[] =
    projectData?.data || projectData || [];

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ProgramFormData>({
    resolver: zodResolver(programSchema),
    defaultValues: {},
  });

  useEffect(() => {
    if (program) {
      const p = program as any;
      reset({
        name: p.name,
        description: p.description || '',
        year: String(p.year),
        projectId: p.projectId || '',
      });
      const deptIds = p.programDepartments?.map((pd: any) => pd.departmentId).filter(Boolean) || [];
      setSelectedDepts(deptIds);
    }
  }, [program, reset]);

  const toggleDept = (deptId: string) => {
    setSelectedDepts((prev) =>
      prev.includes(deptId)
        ? prev.filter((d) => d !== deptId)
        : [...prev, deptId]
    );
  };

  const onSubmit = async (formData: ProgramFormData) => {
    if (selectedDepts.length === 0) {
      toast.error(t('validation.required'));
      return;
    }
    try {
      const payload: any = {
        name: formData.name,
        description: formData.description || undefined,
        year: parseInt(formData.year),
        projectId: formData.projectId || undefined,
        departments: selectedDepts.map((deptId) => ({
          departmentId: deptId,
          auditFrequency: 12,
        })),
      };
      if (isEdit) {
        await auditProgramService.update(id!, payload);
      } else {
        await auditProgramService.create(payload);
      }
      toast.success(t('common.success'));
      navigate('/audit-programs');
    } catch {
      toast.error(t('error.saveFailed'));
    }
  };

  if (isEdit && loadingProgram) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-6 w-6 animate-spin text-primary-500" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="flex items-center gap-4">
        <Button variant="ghost" onClick={() => navigate('/audit-programs')} icon={<ArrowLeft className="h-4 w-4" />}>
          {t('common.back')}
        </Button>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
          {isEdit ? t('auditProgram.editProgram') : t('auditProgram.newProgram')}
        </h1>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="bg-white dark:bg-gray-900 rounded-xl border dark:border-gray-800 p-6 space-y-5">
        <Input
          label={t('auditProgram.programName')}
          required
          error={errors.name && t(errors.name.message as string, { field: t('auditProgram.programName') })}
          {...register('name')}
        />

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            {t('auditProgram.description')}
          </label>
          <textarea
            className="block w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm shadow-sm dark:bg-gray-900 dark:border-gray-600 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-primary-500"
            rows={3}
            {...register('description')}
          />
        </div>

        <Input
          label={t('auditProgram.year')}
          type="number"
          required
          error={errors.year && t(errors.year.message as string, { field: t('auditProgram.year') })}
          {...register('year')}
        />

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            {t('nav.projects')}
          </label>
          {loadingProjects ? (
            <div className="flex items-center gap-2 text-sm text-gray-400">
              <Loader2 className="h-4 w-4 animate-spin" />
              {t('common.loading')}
            </div>
          ) : (
            <select
              className="block w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm shadow-sm dark:bg-gray-900 dark:border-gray-600 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-primary-500"
              {...register('projectId')}
            >
              <option value="">{t('common.none') || '— None —'}</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>{p.name} ({p.code})</option>
              ))}
            </select>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            {t('auditProgram.departments')} <span className="text-critical-500">*</span>
          </label>
          {loadingDepts ? (
            <div className="flex items-center gap-2 text-sm text-gray-400">
              <Loader2 className="h-4 w-4 animate-spin" />
              {t('common.loading')}
            </div>
          ) : departments.length === 0 ? (
            <p className="text-sm text-gray-400">{t('common.noData')}</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-60 overflow-y-auto border dark:border-gray-700 rounded-lg p-2">
              {departments.map((dept) => {
                const checked = selectedDepts.includes(dept.id);
                return (
                  <label
                    key={dept.id}
                    className={`flex items-center gap-2 px-3 py-2 rounded-lg cursor-pointer transition-colors text-sm ${
                      checked
                        ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-300'
                        : 'hover:bg-gray-50 dark:hover:bg-gray-800/50 text-gray-700 dark:text-gray-300'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleDept(dept.id)}
                      className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                    />
                    <span>{dept.name}</span>
                    <span className="text-xs text-gray-400">{dept.code}</span>
                  </label>
                );
              })}
            </div>
          )}
          {selectedDepts.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-2">
              {selectedDepts.map((id) => {
                const dept = departments.find((d) => d.id === id);
                return dept ? (
                  <Badge key={id} variant="info">
                    {dept.name}
                    <button
                      type="button"
                      onClick={() => toggleDept(id)}
                      className="ml-1.5 hover:text-critical-600"
                    >
                      ×
                    </button>
                  </Badge>
                ) : null;
              })}
            </div>
          )}
        </div>

        <div className="flex justify-end gap-3 pt-4 border-t dark:border-gray-800">
          <Button variant="outline" onClick={() => navigate('/audit-programs')}>
            {t('common.cancel')}
          </Button>
          <Button type="submit" disabled={isSubmitting} icon={isSubmitting ? undefined : <Save className="h-4 w-4" />}>
            {isSubmitting ? t('common.saving') : t('common.save')}
          </Button>
        </div>
      </form>
    </div>
  );
}
