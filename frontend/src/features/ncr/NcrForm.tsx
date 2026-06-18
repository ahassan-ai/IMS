import { useEffect } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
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
import { ncrService } from '@/services/ncr.service';
import { auditService } from '@/services/audit.service';
import { findingService } from '@/services/finding.service';
import { isoStandardService } from '@/services/iso-standard.service';
import { userService } from '@/services/user.service';

const schema = z.object({
  auditId: z.string().min(1, 'Audit is required'),
  findingId: z.string().min(1, 'Finding is required'),
  clauseId: z.string().min(1, 'Clause is required'),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  riskLevel: z.string().min(1, 'Risk level is required'),
  responsibleOwnerId: z.string().min(1, 'Responsible owner is required'),
  dueDate: z.string().min(1, 'Due date is required'),
  rootCauseMethod: z.string().optional(),
  rootCause: z.string().optional(),
  evidence: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

export default function NcrForm() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const auditIdParam = searchParams.get('auditId');
  const isEdit = !!id;

  const { data: ncr } = useQuery({
    queryKey: ['ncr', id],
    queryFn: () => ncrService.getById(id!),
    enabled: isEdit,
  });

  const { data: audits } = useQuery({
    queryKey: ['audits'],
    queryFn: () => auditService.getAll(),
  });

  const { data: clauses } = useQuery({
    queryKey: ['clauses'],
    queryFn: () => isoStandardService.getAllClauses(),
  });

  const { data: users } = useQuery({
    queryKey: ['users'],
    queryFn: () => userService.getAll(),
  });

  const { register, handleSubmit, reset, watch, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { auditId: auditIdParam || '' } as any,
  });

  const selectedAuditId = watch('auditId');

  const { data: findings } = useQuery({
    queryKey: ['findings', selectedAuditId],
    queryFn: () => findingService.findByAudit(selectedAuditId),
    enabled: !!selectedAuditId,
  });

  useEffect(() => {
    if (ncr) {
      reset(ncr as any);
    }
  }, [ncr, reset]);

  const onSubmit = async (data: any) => {
    try {
      if (isEdit) {
        await ncrService.update(id!, data);
      } else {
        await ncrService.create(data);
      }
      toast.success(t('common.success'));
      navigate('/ncrs');
    } catch {
      toast.error(t('common.error'));
    }
  };

  const auditsList = (Array.isArray(audits) ? audits : (audits as any)?.data || []);
  const findingsList = (Array.isArray(findings) ? findings : (findings as any)?.data || []);
  const clausesList = (Array.isArray(clauses) ? clauses : (clauses as any)?.data || []);
  const usersList = (Array.isArray(users) ? users : (users as any)?.data || []);

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="flex items-center gap-4">
        <Button variant="ghost" onClick={() => navigate('/ncrs')} icon={<ArrowLeft className="h-4 w-4" />}>{t('common.back')}</Button>
        <h1 className="text-2xl font-bold dark:text-gray-100">{id ? t('ncr.editNcr') : t('ncr.newNcr')}</h1>
      </div>
      <form onSubmit={handleSubmit(onSubmit)} className="bg-white dark:bg-gray-900 rounded-xl border dark:border-gray-800 p-6 space-y-4">
        <Select label="Audit" required options={auditsList.map((a: any) => ({ value: a.id, label: a.reference || a.title || a.id }))} {...register('auditId')} error={errors.auditId?.message as string} />
        <Select label="Finding" required options={findingsList.map((f: any) => ({ value: f.id, label: `#${f.findingNumber || ''} - ${f.title || f.description?.slice(0, 50)}` }))} {...register('findingId')} error={errors.findingId?.message as string} />
        <Select label="ISO Clause" required options={clausesList.map((c: any) => ({ value: c.id, label: `${c.clauseNumber} - ${c.title}` }))} {...register('clauseId')} error={errors.clauseId?.message as string} />
        <Textarea label={t('ncr.ncDescription')} required rows={4} {...register('description')} error={errors.description?.message as string} />
        <div className="grid grid-cols-2 gap-4">
          <Select label={t('ncr.severity')} required options={[
            { value: 'observation', label: t('finding.severity.observation') },
            { value: 'minor', label: t('finding.severity.minor') },
            { value: 'major', label: t('finding.severity.major') },
            { value: 'critical', label: t('finding.severity.critical') },
          ]} {...register('riskLevel')} />
          <Select label="Responsible Owner" required options={usersList.map((u: any) => ({ value: u.id, label: `${u.firstName || ''} ${u.lastName || ''}`.trim() || u.email }))} {...register('responsibleOwnerId')} error={errors.responsibleOwnerId?.message as string} />
        </div>
        <Select label={t('ncr.rootCauseMethodLabel')} options={[
          { value: '5Why', label: t('ncr.rootCauseMethod.5why') },
          { value: 'Fishbone', label: t('ncr.rootCauseMethod.fishbone') },
          { value: 'FMEA', label: t('ncr.rootCauseMethod.fmea') },
          { value: 'Pareto', label: t('ncr.rootCauseMethod.pareto') },
        ]} {...register('rootCauseMethod')} />
        <Textarea label={t('ncr.rootCauseDescription')} rows={3} {...register('rootCause')} />
        <Textarea label="Evidence" rows={2} {...register('evidence')} />
        <div className="grid grid-cols-2 gap-4">
          <Input label={t('ncr.dueDate')} type="date" required {...register('dueDate')} error={errors.dueDate?.message as string} />
        </div>
        <div className="flex justify-end gap-3 pt-4">
          <Button variant="outline" onClick={() => navigate('/ncrs')}>{t('common.cancel')}</Button>
          <Button type="submit" icon={<Save className="h-4 w-4" />}>{t('common.save')}</Button>
        </div>
      </form>
    </div>
  );
}