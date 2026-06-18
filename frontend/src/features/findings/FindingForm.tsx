import { useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import { ArrowLeft, Save } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Textarea } from '@/components/ui/Textarea';
import { findingService } from '@/services/finding.service';
import { auditService } from '@/services/audit.service';
import { departmentService } from '@/services/department.service';
import { isoStandardService } from '@/services/iso-standard.service';
import { userService } from '@/services/user.service';
import { documentService } from '@/services/document.service';

const schema = z.object({
  auditId: z.string().min(1, 'Audit is required'),
  clauseId: z.string().min(1, 'Clause is required'),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  severity: z.string().min(1, 'Severity is required'),
  departmentId: z.string().min(1, 'Department is required'),
  responsibleUserId: z.string().min(1, 'Responsible user is required'),
  dueDate: z.string().min(1, 'Due date is required'),
  evidence: z.string().optional(),
  documentId: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

export default function FindingForm() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = !!id;

  const { data: finding } = useQuery({
    queryKey: ['finding', id],
    queryFn: () => findingService.getById(id!),
    enabled: isEdit,
  });

  const { data: auditsData } = useQuery({
    queryKey: ['audits'],
    queryFn: () => auditService.getAll(),
  });
  const audits = Array.isArray(auditsData) ? auditsData : auditsData?.data || [];

  const { data: departmentsData } = useQuery({
    queryKey: ['departments'],
    queryFn: () => departmentService.getAll(),
  });
  const departments = Array.isArray(departmentsData) ? departmentsData : [];

  const { data: clausesData } = useQuery({
    queryKey: ['clauses'],
    queryFn: () => isoStandardService.getAllClauses(),
  });
  const clauses = Array.isArray(clausesData) ? clausesData : [];

  const { data: usersData } = useQuery({
    queryKey: ['users'],
    queryFn: () => userService.getAll(),
  });
  const users = Array.isArray(usersData) ? usersData : [];

  const { data: documentsData } = useQuery({
    queryKey: ['documents'],
    queryFn: () => documentService.getAll(),
  });
  const allDocuments = Array.isArray(documentsData) ? documentsData : documentsData?.data || [];

  const { register, handleSubmit, reset, formState: { errors } } = useForm<FormData>({ resolver: zodResolver(schema) });

  useEffect(() => {
    if (finding) {
      reset(finding as any);
    }
  }, [finding, reset]);

  const onSubmit = async (formData: FormData) => {
    try {
      if (isEdit) {
        const { auditId, ...rest } = formData;
        await findingService.update(id!, rest as any);
      } else {
        await findingService.create(formData as any);
      }
      toast.success(t('common.success'));
      navigate('/findings');
    } catch {
      toast.error(t('common.error'));
    }
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="flex items-center gap-4">
        <Button variant="ghost" onClick={() => navigate('/findings')} icon={<ArrowLeft className="h-4 w-4" />}>{t('common.back')}</Button>
        <h1 className="text-2xl font-bold">{id ? t('findings.editFinding') : t('findings.newFinding')}</h1>
      </div>
      <form onSubmit={handleSubmit(onSubmit)} className="bg-white dark:bg-gray-900 rounded-xl border dark:border-gray-800 p-6 space-y-4">
        <Select label="Audit" required options={audits.map((a: any) => ({ value: a.id, label: a.reference || a.title || a.id }))} {...register('auditId')} error={errors.auditId?.message as string} />
        <Select label="ISO Clause" required options={clauses.map((c: any) => ({ value: c.id, label: `${c.clauseNumber} - ${c.title}` }))} {...register('clauseId')} error={errors.clauseId?.message as string} />
        <Textarea label={t('findings.findingDescription')} required rows={4} {...register('description')} error={errors.description?.message as string} />
        <div className="grid grid-cols-2 gap-4">
          <Select label={t('findings.severity')} required options={[
            { value: 'observation', label: t('finding.severity.observation') },
            { value: 'minor', label: t('finding.severity.minor') },
            { value: 'major', label: t('finding.severity.major') },
            { value: 'critical', label: t('finding.severity.critical') },
          ]} {...register('severity')} />
          <Select label={t('findings.department')} required options={departments.map((d: any) => ({ value: d.id, label: d.code ? `${d.name} (${d.code})` : d.name }))} {...register('departmentId')} />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <Select label="Responsible User" required options={users.map((u: any) => ({ value: u.id, label: `${u.firstName || ''} ${u.lastName || ''}`.trim() || u.email }))} {...register('responsibleUserId')} error={errors.responsibleUserId?.message as string} />
          <Input label={t('findings.dueDate')} type="date" required {...register('dueDate')} error={errors.dueDate?.message as string} />
        </div>
        <Select label={t('document.documentType')} options={allDocuments.map((d: any) => ({ value: d.id, label: `${d.type?.replace(/_/g, ' ')} - ${d.code || ''} ${d.title}`.replace(/^ - /, '') }))} {...register('documentId')} />
        <Textarea label="Evidence" rows={2} {...register('evidence')} />
        <div className="flex justify-end gap-3 pt-4">
          <Button variant="outline" onClick={() => navigate('/findings')}>{t('common.cancel')}</Button>
          <Button type="submit" icon={<Save className="h-4 w-4" />}>{t('common.save')}</Button>
        </div>
      </form>
    </div>
  );
}
