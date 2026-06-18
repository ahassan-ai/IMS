import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import { ArrowLeft, Save } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import type { Auditor, Department } from '@/types';
import { auditorService } from '@/services/auditor.service';
import { departmentService } from '@/services/department.service';

const schema = z.object({ fullName: z.string().min(1), email: z.string().email(), employeeId: z.string().min(1), departmentId: z.string().optional(), type: z.string().min(1) });

export default function AuditorForm() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams();
  const { register, handleSubmit, reset, formState: { errors } } = useForm({ resolver: zodResolver(schema) });
  const [departments, setDepartments] = useState<Department[]>([]);

  useEffect(() => {
    departmentService.getAll().then((data: any) => {
      const list: Department[] = data?.data || (Array.isArray(data) ? data : []);
      setDepartments(list);
    });
  }, []);

  useEffect(() => {
    if (id) {
      auditorService.getById(id).then((data: Auditor) => reset({ ...data, departmentId: data.departmentId || data.department?.id || '' }));
    }
  }, [id, reset]);

  const onSubmit = async (data: any) => {
    try {
      const payload = { ...data, departmentId: data.departmentId || undefined };
      if (id) {
        await auditorService.update(id, payload);
      } else {
        await auditorService.create(payload);
      }
      toast.success(t('common.success'));
      navigate('/auditors');
    } catch {
      toast.error(t('error.saveFailed'));
    }
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="flex items-center gap-4">
        <Button variant="ghost" onClick={() => navigate('/auditors')} icon={<ArrowLeft className="h-4 w-4" />}>{t('common.back')}</Button>
        <h1 className="text-2xl font-bold">{id ? t('auditor.editAuditor') : t('auditor.newAuditor')}</h1>
      </div>
      <form onSubmit={handleSubmit(onSubmit)} className="bg-white dark:bg-gray-900 rounded-xl border dark:border-gray-800 p-6 space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <Input label={t('auditor.fullName')} required error={errors.fullName?.message as string} {...register('fullName')} />
          <Input label={t('auditor.employeeId')} required {...register('employeeId')} />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <Input label={t('auditor.email')} type="email" required error={errors.email?.message as string} {...register('email')} />
          <Input label={t('auditor.phone')} {...register('phone')} />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <Select label={t('auditor.auditorType')} required options={[
            { value: 'lead', label: t('auditor.leadAuditor') },
            { value: 'internal', label: t('auditor.internalAuditor') },
            { value: 'external', label: t('auditor.externalAuditor') },
          ]} {...register('type')} />
          <Select label={t('auditor.department')} options={[
            { value: '', label: '— ' + t('common.none') + ' —' },
            ...departments.map((d) => ({ value: d.id, label: d.name })),
          ]} {...register('departmentId')} />
        </div>
        <Input label={t('auditor.position')} {...register('position')} />
        <div className="flex justify-end gap-3 pt-4">
          <Button variant="outline" onClick={() => navigate('/auditors')}>{t('common.cancel')}</Button>
          <Button type="submit" icon={<Save className="h-4 w-4" />}>{t('common.save')}</Button>
        </div>
      </form>
    </div>
  );
}
