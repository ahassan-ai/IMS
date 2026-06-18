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
import { riskService } from '@/services/risk.service';
import { departmentService } from '@/services/department.service';

const schema = z.object({
  title: z.string().min(1, 'Title is required'),
  category: z.string().min(1, 'Category is required'),
  likelihood: z.string().min(1, 'Likelihood is required'),
  impact: z.string().min(1, 'Impact is required'),
  description: z.string().optional(),
  ownerId: z.string().optional(),
  departmentId: z.string().optional(),
  mitigationPlan: z.string().optional(),
});

export default function RiskForm() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams();

  const { data: risk } = useQuery({
    queryKey: ['risk', id],
    queryFn: () => riskService.getById(id!),
    enabled: !!id,
  });

  const { data: departments } = useQuery({
    queryKey: ['departments'],
    queryFn: () => departmentService.getAll(),
  });

  const { register, handleSubmit, reset, formState: { errors } } = useForm({ resolver: zodResolver(schema) });

  useEffect(() => {
    if (risk) {
      reset({
        title: risk.title,
        description: risk.description || '',
        category: risk.category,
        likelihood: String(risk.likelihood),
        impact: String(risk.impact),
        ownerId: risk.riskOwnerId || '',
        departmentId: risk.departmentId || '',
        mitigationPlan: '',
      });
    }
  }, [risk, reset]);

  const onSubmit = async (data: Record<string, any>) => {
    const payload: any = {
      ...data,
      likelihood: Number(data.likelihood) as 1|2|3|4|5,
      impact: Number(data.impact) as 1|2|3|4|5,
      riskOwnerId: data.ownerId,
      departmentId: data.departmentId,
    };
    try {
      if (id) {
        await riskService.update(id, payload);
      } else {
        await riskService.create(payload);
      }
      toast.success(t('common.success'));
      navigate('/risks');
    } catch {
      toast.error(t('common.error'));
    }
  };

  const departmentOptions = (Array.isArray(departments) ? departments : (departments as any)?.data || []).map((d: any) => ({
    value: d.id,
    label: d.name,
  }));

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="flex items-center gap-4">
        <Button variant="ghost" onClick={() => navigate('/risks')} icon={<ArrowLeft className="h-4 w-4" />}>{t('common.back')}</Button>
        <h1 className="text-2xl font-bold dark:text-gray-100">{id ? t('risk.editRisk') : t('risk.newRisk')}</h1>
      </div>
      <form onSubmit={handleSubmit(onSubmit)} className="bg-white dark:bg-gray-900 rounded-xl border dark:border-gray-800 p-6 space-y-4">
        <Input label={t('risk.riskTitle')} required {...register('title')} error={errors.title?.message as string} />
        <Textarea label={t('risk.riskDescription')} rows={3} {...register('description')} />
        <Select label={t('risk.riskCategory')} required options={[
          { value: 'strategic', label: t('risk.strategic') },
          { value: 'operational', label: t('risk.operational') },
          { value: 'financial', label: t('risk.financial') },
          { value: 'compliance', label: t('risk.compliance') },
          { value: 'quality', label: t('risk.quality') },
          { value: 'hse', label: t('risk.hse') },
        ]} {...register('category')} />
        <div className="grid grid-cols-2 gap-4">
          <Select label={t('risk.likelihood')} required options={[1,2,3,4,5].map(n => ({ value: String(n), label: `${n} - ${t('riskMatrix.' + ['rare','unlikely','possible','likely','veryLikely'][n-1])}` }))} {...register('likelihood')} />
          <Select label={t('risk.impact')} required options={[1,2,3,4,5].map(n => ({ value: String(n), label: `${n} - ${t('riskMatrix.' + ['negligible','minor','moderate','major','catastrophic'][n-1])}` }))} {...register('impact')} />
        </div>
        <Select label={t('risk.department')} options={departmentOptions} {...register('departmentId')} />
        <Textarea label={t('risk.mitigationPlan')} rows={3} {...register('mitigationPlan')} />
        <div className="flex justify-end gap-3 pt-4">
          <Button variant="outline" onClick={() => navigate('/risks')}>{t('common.cancel')}</Button>
          <Button type="submit" icon={<Save className="h-4 w-4" />}>{t('common.save')}</Button>
        </div>
      </form>
    </div>
  );
}