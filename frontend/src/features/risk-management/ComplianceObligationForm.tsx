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
import { FormField } from '@/components/form/FormField';
import { riskService } from '@/services/risk.service';
import { isoStandardService } from '@/services/iso-standard.service';
import { userService } from '@/services/user.service';
import type { IsoClause } from '@/services/iso-standard.service';
import type { User } from '@/types';

const schema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string().min(1, 'Description is required'),
  regulatoryBody: z.string().optional(),
  clauseId: z.string().min(1, 'Clause is required'),
  complianceStatus: z.string().optional(),
  evidenceUrl: z.string().optional(),
  ownerId: z.string().min(1, 'Owner is required'),
  dueDate: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

export default function ComplianceObligationForm() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams();

  const { data: obligation } = useQuery({
    queryKey: ['compliance-obligation', id],
    queryFn: () => riskService.getComplianceObligation(id!),
    enabled: !!id,
  });

  const { data: clauses } = useQuery({
    queryKey: ['clauses'],
    queryFn: () => isoStandardService.getAllClauses(),
  });

  const { data: users } = useQuery({
    queryKey: ['users'],
    queryFn: () => userService.getAll(),
  });

  const { register, handleSubmit, reset, formState: { errors } } = useForm<FormData>({ resolver: zodResolver(schema) });

  useEffect(() => {
    if (obligation) {
      reset({
        title: obligation.title,
        description: obligation.description,
        regulatoryBody: obligation.regulatoryBody || '',
        clauseId: obligation.clauseId || '',
        complianceStatus: obligation.complianceStatus || '',
        evidenceUrl: obligation.evidenceUrl || '',
        ownerId: obligation.ownerId || '',
        dueDate: obligation.dueDate ? obligation.dueDate.split('T')[0] : '',
      });
    }
  }, [obligation, reset]);

  const toArray = <T,>(input: unknown): T[] => {
    if (Array.isArray(input)) return input as T[];
    if (input && typeof input === 'object' && 'data' in (input as Record<string, unknown>)) {
      const data = (input as Record<string, unknown>).data;
      if (Array.isArray(data)) return data as T[];
    }
    return [];
  };

  const clausesList = toArray<IsoClause>(clauses);
  const usersList = toArray<User>(users);

  const clauseOptions = clausesList.map((c) => ({
    value: c.id,
    label: `${c.clauseNumber} - ${c.title}`,
  }));

  const userOptions = usersList.map((u) => ({
    value: u.id,
    label: `${u.firstName || ''} ${u.lastName || ''}`.trim() || u.email,
  }));

  const onSubmit = async (formData: FormData) => {
    try {
      if (id) {
        await riskService.updateComplianceObligation(id, formData);
      } else {
        await riskService.createComplianceObligation(formData);
      }
      toast.success(t('common.success'));
      navigate('/compliance-obligations');
    } catch {
      toast.error(t('common.error'));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" onClick={() => navigate('/compliance-obligations')} icon={<ArrowLeft className="h-4 w-4" />} />
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
            {id ? t('risk.editRisk') : t('common.create')} {t('nav.complianceObligations')}
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">{t('risk.complianceSubtitle')}</p>
        </div>
      </div>
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-6">
          <div className="space-y-6">
            <div className="bg-white dark:bg-gray-900 rounded-xl border dark:border-gray-800 p-6">
              <h2 className="text-xs font-bold text-gray-900 dark:text-gray-100 uppercase tracking-wider mb-5 pb-3 border-b-2 border-primary-500">
                {t('risk.riskDetails')}
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField name="title" register={register} errors={errors} label={t('risk.complianceObligationTitle')} required />
                <FormField name="regulatoryBody" register={register} errors={errors} label="Regulatory Body" />
                <div className="md:col-span-2">
                  <FormField name="description" register={register} errors={errors} label={t('common.description')} type="textarea" rows={3} />
                </div>
                <FormField name="clauseId" register={register} errors={errors} label="ISO Clause" type="select" required options={clauseOptions} />
                <FormField name="ownerId" register={register} errors={errors} label={t('common.assignedTo')} type="select" required options={userOptions} />
                <FormField
                  name="complianceStatus"
                  register={register}
                  errors={errors}
                  label={t('risk.complianceStatus')}
                  type="select"
                  options={[
                    { value: 'compliant', label: t('risk.compliant') },
                    { value: 'partially_compliant', label: t('risk.partiallyCompliant') },
                    { value: 'non_compliant', label: t('risk.nonCompliant') },
                    { value: 'not_assessed', label: t('risk.notAssessed') },
                  ]}
                />
                <FormField name="evidenceUrl" register={register} errors={errors} label="Evidence URL" />
                <FormField name="dueDate" register={register} errors={errors} label={t('common.dueDate')} type="input" htmlType="date" />
              </div>
            </div>
          </div>
          <div>
            <div className="bg-white dark:bg-gray-900 rounded-xl border dark:border-gray-800 p-5 sticky top-4 space-y-4">
              <h3 className="text-xs font-bold text-gray-900 dark:text-gray-100 uppercase tracking-wider">{t('auditManagement.workflowActions')}</h3>
              <div className="flex flex-col gap-2">
                <Button variant="outline" className="w-full justify-center" icon={<Save className="h-4 w-4" />} type="submit">
                  {t('common.save')}
                </Button>
                <Button variant="ghost" className="w-full justify-center text-gray-500" onClick={() => navigate('/compliance-obligations')}>
                  {t('common.cancel')}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
