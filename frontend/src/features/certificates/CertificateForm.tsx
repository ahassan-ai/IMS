import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { ArrowLeft, ArrowRight, BookOpen, Save, Loader2, FileText, Upload, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { FormField } from '@/components/form/FormField';
import { StatusInfoPopover } from '@/components/ui/StatusInfoPopover';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import { certificateService, type OrganizationCertificate } from '@/services/certificate.service';
import { isoStandardService, type IsoStandard } from '@/services/iso-standard.service';
import { attachmentService } from '@/services/attachment.service';
import { useAuth } from '@/hooks/useAuth';

const schema = z.object({
  certificateNumber: z.string().min(1, 'validation.required'),
  issuingBody: z.string().min(1, 'validation.required'),
  issueDate: z.string().min(1, 'validation.required'),
  expiryDate: z.string().optional(),
  scope: z.string().optional(),
  status: z.string().min(1, 'validation.required'),
  attachmentUrl: z.string().optional(),
  notes: z.string().optional(),
  standardId: z.string().min(1, 'validation.required'),
});

type FormData = z.infer<typeof schema>;

export default function CertificateForm() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const isEdit = !!id;
  const [file, setFile] = useState<File | null>(null);
  const [nextStatus, setNextStatus] = useState('');

  const { data: existing, isLoading: loadingExisting } = useQuery({
    queryKey: ['certificate', id],
    queryFn: () => certificateService.getById(id!),
    enabled: isEdit,
    staleTime: 0,
  });

  const { data: standardsData } = useQuery({
    queryKey: ['iso-standards', 'all'],
    queryFn: () => isoStandardService.getAll({ page: '1', limit: '100' }),
  });

  const { register, handleSubmit, reset, watch, setValue, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { status: 'active' },
  });

  const attachmentUrl = watch('attachmentUrl');

  useEffect(() => {
    if (existing) {
      reset({
        certificateNumber: existing.certificateNumber,
        issuingBody: existing.issuingBody,
        issueDate: existing.issueDate,
        expiryDate: existing.expiryDate || '',
        scope: existing.scope || '',
        status: existing.status,
        attachmentUrl: existing.attachmentUrl || '',
        notes: existing.notes || '',
        standardId: existing.standardId || '',
      });
    }
  }, [existing, reset]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setFile(f);
  };

  const statusMutation = useMutation({
    mutationFn: (status: string) => certificateService.updateStatus(id!, status),
    onSuccess: () => {
      toast.success(t('common.success'));
      queryClient.invalidateQueries({ queryKey: ['certificate', id] });
      setNextStatus('');
    },
    onError: () => toast.error(t('error.updateFailed')),
  });

  const handleAdvanceStatus = () => {
    if (!nextStatus || !isEdit) return;
    statusMutation.mutate(nextStatus);
  };

  const mutation = useMutation({
    mutationFn: async (data: FormData) => {
      const payload = {
        ...data,
        status: (data.status || 'active'),
        expiryDate: data.expiryDate || undefined,
        standardId: data.standardId || undefined,
      };
      const result = isEdit
        ? await certificateService.update(id!, payload as Partial<OrganizationCertificate>)
        : await certificateService.create(payload as Partial<OrganizationCertificate>);
      if (file && user) {
        try {
          const entityId = result.id;
          const res = await attachmentService.upload(file, 'organization_certificate', entityId, user.id);
          const url = res.data?.id ? `/api/v1/attachments/${res.data.id}/download` : '';
          if (url) {
            await certificateService.update(entityId, { attachmentUrl: url });
          }
        } catch {
          throw new Error(t('error.uploadFailed'));
        }
      }
      return result;
    },
    onSuccess: () => {
      toast.success(t('common.success'));
      queryClient.invalidateQueries({ queryKey: ['certificates'] });
      queryClient.invalidateQueries({ queryKey: ['certificates-stats'] });
      navigate('/certificates');
    },
    onError: (err: Error) => toast.error(err.message || t('error.saveFailed')),
  });

  const onSubmit = (data: FormData) => mutation.mutate(data);

  const statusOptions = ['active', 'expired', 'suspended', 'withdrawn'];
  const standards = standardsData?.data ?? [];

  const certificateStatuses = [
    { key: 'active', bg: 'bg-green-50 dark:bg-green-900/30', text: 'text-green-700 dark:text-green-400', dot: 'bg-green-600' },
    { key: 'expired', bg: 'bg-gray-100 dark:bg-gray-800', text: 'text-slate-600 dark:text-slate-400', dot: 'bg-slate-400' },
    { key: 'suspended', bg: 'bg-orange-50 dark:bg-orange-900/30', text: 'text-orange-700 dark:text-orange-400', dot: 'bg-orange-500' },
    { key: 'withdrawn', bg: 'bg-red-50 dark:bg-red-900/30', text: 'text-red-700 dark:text-red-400', dot: 'bg-red-500' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={() => navigate('/certificates')} icon={<ArrowLeft className="h-4 w-4" />} />
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
              {isEdit ? t('certificate.editCertificate') : t('certificate.newCertificate')}
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">{t('certificate.formSubtitle')}</p>
          </div>
        </div>
      </div>
      {loadingExisting ? (
        <div className="flex justify-center py-16"><LoadingSpinner size="lg" /></div>
      ) : (
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-6">
          <div className="space-y-6">
            <div className="bg-white dark:bg-gray-900 rounded-xl border dark:border-gray-800 p-6">
              <div className="flex items-center gap-2 mb-5 pb-3 border-b-2 border-primary-500">
                <span className="w-6 h-6 rounded-full bg-primary-500 text-white flex items-center justify-center text-xs font-bold">1</span>
                <h2 className="text-xs font-bold text-gray-900 dark:text-gray-100 uppercase tracking-wider">
                  {t('certificate.certificateDetails')}
                </h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField name="certificateNumber" register={register} errors={errors} label={t('certificate.certificateNumber')} required />
                <FormField name="issuingBody" register={register} errors={errors} label={t('certificate.issuingBody')} required />
                <FormField name="issueDate" register={register} errors={errors} label={t('certificate.issueDate')} required htmlType="date" />
                <FormField name="expiryDate" register={register} errors={errors} label={t('certificate.expiryDate')} htmlType="date" />
                <FormField name="standardId" register={register} errors={errors} label={t('certificate.standard')} required type="select" options={standards.map((s: IsoStandard) => ({ value: s.id, label: `${s.code} - ${s.name}` }))} placeholder={t('common.none')} />
                <FormField name="status" register={register} errors={errors} label={t('common.status')} required type="select" options={statusOptions.map((opt) => ({ value: opt, label: t(`certificate.status.${opt}`) }))} placeholder={t('common.none')} />
              </div>
            </div>
            <div className="bg-white dark:bg-gray-900 rounded-xl border dark:border-gray-800 p-6">
              <div className="flex items-center gap-2 mb-5 pb-3 border-b-2 border-primary-500">
                <span className="w-6 h-6 rounded-full bg-primary-500 text-white flex items-center justify-center text-xs font-bold">2</span>
                <h2 className="text-xs font-bold text-gray-900 dark:text-gray-100 uppercase tracking-wider">
                  {t('certificate.scope')}
                </h2>
              </div>
              <div className="grid grid-cols-1 gap-4">
                <FormField name="scope" register={register} errors={errors} label={t('certificate.scope')} type="textarea" rows={3} />
                <FormField name="notes" register={register} errors={errors} label={t('certificate.notes')} type="textarea" rows={2} />
              </div>
            </div>
            <div className="bg-white dark:bg-gray-900 rounded-xl border dark:border-gray-800 p-6">
              <div className="flex items-center gap-2 mb-5 pb-3 border-b-2 border-primary-500">
                <span className="w-6 h-6 rounded-full bg-primary-500 text-white flex items-center justify-center text-xs font-bold">3</span>
                <h2 className="text-xs font-bold text-gray-900 dark:text-gray-100 uppercase tracking-wider">
                  {t('certificate.attachment')}
                </h2>
              </div>
              <div className="grid grid-cols-1 gap-4">
                <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-4">
                  {attachmentUrl ? (
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <FileText className="h-6 w-6 text-primary-500" />
                        <a href={attachmentUrl} target="_blank" rel="noopener noreferrer" className="text-sm text-primary-600 hover:underline truncate">{t('certificate.viewFile')}</a>
                      </div>
                      <button type="button" onClick={() => setValue('attachmentUrl', '')} className="p-1 text-gray-400 hover:text-critical-600"><X className="h-4 w-4" /></button>
                    </div>
                  ) : (
                    <label className="flex flex-col items-center gap-2 cursor-pointer">
                      <>
                        <Upload className="h-6 w-6 text-gray-400" />
                        <span className="text-sm text-gray-500">{t('certificate.uploadFile')}</span>
                        <span className="text-xs text-gray-400">PDF, DOC, DOCX, PNG, JPG</span>
                      </>
                      <input type="file" className="hidden" accept=".pdf,.doc,.docx,.png,.jpg,.jpeg" onChange={handleFileChange} />
                    </label>
                  )}
                </div>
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
                  variant="outline"
                  className="w-full justify-center"
                  icon={mutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                  type="submit"
                  disabled={mutation.isPending}
                >
                  {mutation.isPending ? t('common.saving') : t('common.save')}
                </Button>
                <Button
                  variant="ghost"
                  className="w-full justify-center text-gray-500"
                  onClick={() => navigate('/certificates')}
                >
                  {t('common.cancel')}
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
                      {statusOptions.map((opt) => (
                        <option key={opt} value={opt}>{t(`certificate.status.${opt}`)}</option>
                      ))}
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
                  {certificateStatuses.map((s, i) => (
                    <div key={s.key}>
                      <div className="flex items-center gap-1.5">
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${s.bg} ${s.text}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${s.dot}`} />
                          {t(`certificate.status.${s.key}`)}
                        </span>
                        <StatusInfoPopover status={s.key} type="certificate" />
                      </div>
                      {i < certificateStatuses.length - 1 && <div className="pl-[10px] text-gray-300 dark:text-gray-600 text-xs leading-none">↓</div>}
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
                  {certificateStatuses.map((s) => {
                    const camel = s.key.replace(/_([a-z])/g, (_, l) => l.toUpperCase());
                    const action = t(`certificate.referenceData.${camel}.action`, { defaultValue: '' });
                    const responsible = t(`certificate.referenceData.${camel}.responsible`, { defaultValue: '' });
                    if (!action && !responsible) return null;
                    return (
                      <div key={s.key} className="flex items-start gap-2 text-xs">
                        <span className={`w-1.5 h-1.5 rounded-full ${s.dot} mt-1.5 shrink-0`} />
                        <div className="flex-1 min-w-0">
                          <span className="font-medium text-gray-700 dark:text-gray-300">{t(`certificate.status.${s.key}`)}</span>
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
      )}
    </div>
  );
}
