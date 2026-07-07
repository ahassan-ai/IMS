import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useQuery, useQueryClient, useMutation } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { ArrowLeft, Save, Loader2, Upload, FileText, X, ArrowRight, BookOpen } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { FormField } from '@/components/form/FormField';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { StatusInfoPopover } from '@/components/ui/StatusInfoPopover';
import type { Department, User, Document } from '@/types';
import { documentService } from '@/services/document.service';
import { departmentService } from '@/services/department.service';
import { userService } from '@/services/user.service';
import { authService } from '@/services/auth.service';

const schema = z.object({
  title: z.string().min(1, 'validation.required'),
  code: z.string().min(1, 'validation.required'),
  type: z.string().min(1, 'validation.required'),
  ownerId: z.string().min(1, 'validation.required'),
  departmentId: z.string().optional(),
  keywords: z.string().optional(),
  issueDate: z.string().optional(),
  pageCount: z.string().optional(),
  lastModifiedDate: z.string().optional(),
  format: z.string().optional(),
  media: z.string().optional(),
  language: z.string().optional(),
  retentionPeriod: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

export default function DocumentForm() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams();
  const queryClient = useQueryClient();
  const [file, setFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [currentVersion, setCurrentVersion] = useState(1);
  const [changeSummary, setChangeSummary] = useState('');
  const [nextStatus, setNextStatus] = useState<string>('');
  const { register, handleSubmit, reset, watch, formState: { errors } } = useForm<FormData>({ resolver: zodResolver(schema) });
  const code = watch('code');

  const { data: depts } = useQuery({ queryKey: ['departments'], queryFn: () => departmentService.getAll() });
  const departments: Department[] = Array.isArray(depts) ? depts : [];

  const { data: usersData } = useQuery({ queryKey: ['users'], queryFn: () => userService.getAll() });
  const users: User[] = Array.isArray(usersData) ? usersData : [];

  const { data: currentUser } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => authService.getProfile(),
  });

  const [docStatus, setDocStatus] = useState<string>('');

  useEffect(() => {
    if (id) {
      documentService.getById(id).then((data) => {
        const doc = data as Document;
        setCurrentVersion(doc.currentVersion || 1);
        setDocStatus(doc.status || '');
        reset({
          title: doc.title,
          code: doc.code || '',
          type: doc.type,
          ownerId: doc.ownerId || doc.owner?.id || '',
          departmentId: doc.departmentId || doc.department?.id || '',
          keywords: Array.isArray(doc.keywords) ? doc.keywords.join(', ') : doc.keywords || '',
          issueDate: doc.issueDate ? String(doc.issueDate).split('T')[0] : '',
          pageCount: doc.pageCount ? String(doc.pageCount) : '',
          lastModifiedDate: doc.lastModifiedDate ? String(doc.lastModifiedDate).split('T')[0] : '',
          format: doc.format || '',
          media: doc.media || '',
          language: doc.language || '',
          retentionPeriod: doc.retentionPeriod || '',
        });
      });
    }
  }, [id, reset]);

  const statusMutation = useMutation({
    mutationFn: (status: string) => documentService.updateStatus(id!, status),
    onSuccess: () => {
      toast.success(t('common.success'));
      queryClient.invalidateQueries({ queryKey: ['document', id] });
      documentService.getById(id!).then((data) => setDocStatus((data as Document).status));
      setNextStatus('');
    },
    onError: () => toast.error(t('error.updateFailed')),
  });

  const handleAdvanceStatus = () => {
    if (!nextStatus || !id) return;
    statusMutation.mutate(nextStatus);
  };

  const uploadFile = async (docId: string, userId: string) => {
    if (!file) return;
    await documentService.addVersion(docId, file, {
      changeSummary: changeSummary || `v${currentVersion + 1}`,
      createdById: userId,
    });
  };

  const onSubmit = async (data: FormData) => {
    setSubmitting(true);
    try {
      const userId = currentUser?.id || data.ownerId;
      const payload: Record<string, unknown> = {
        title: data.title,
        type: data.type,
        ownerId: data.ownerId,
      };
      if (data.code) payload.code = data.code;
      if (data.departmentId) payload.departmentId = data.departmentId;
      if (data.issueDate) payload.issueDate = data.issueDate;
      if (data.pageCount) payload.pageCount = parseInt(data.pageCount, 10);
      if (data.lastModifiedDate) payload.lastModifiedDate = data.lastModifiedDate;
      if (data.keywords) {
        payload.keywords = data.keywords.split(',').map((k) => k.trim()).filter(Boolean);
      }
      if (data.format) payload.format = data.format;
      if (data.media) payload.media = data.media;
      if (data.language) payload.language = data.language;
      if (data.retentionPeriod) payload.retentionPeriod = data.retentionPeriod;

      if (id) {
        await documentService.update(id, payload);
        if (file) await uploadFile(id, userId);
      } else {
        const created = await documentService.create(payload);
        if (file) await uploadFile(created.id, userId);
      }
      queryClient.invalidateQueries({ queryKey: ['documents'] });
      toast.success(t('common.success'));
      navigate('/documents');
    } catch {
      toast.error(t('error.saveFailed'));
    } finally {
      setSubmitting(false);
    }
  };

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const statusFlow = [
    { key: 'draft', labelKey: 'document.draft', bg: 'bg-gray-100 dark:bg-gray-800', text: 'text-slate-600 dark:text-slate-400', dot: 'bg-slate-400' },
    { key: 'under_review', labelKey: 'document.underReview', bg: 'bg-orange-50 dark:bg-orange-900/30', text: 'text-orange-700 dark:text-orange-400', dot: 'bg-orange-500' },
    { key: 'approved', labelKey: 'document.approved', bg: 'bg-blue-50 dark:bg-blue-900/30', text: 'text-blue-700 dark:text-blue-400', dot: 'bg-blue-500' },
    { key: 'published', labelKey: 'document.published', bg: 'bg-green-50 dark:bg-green-900/30', text: 'text-green-700 dark:text-green-400', dot: 'bg-green-600' },
    { key: 'obsolete', labelKey: 'document.obsolete', bg: 'bg-gray-100 dark:bg-gray-800', text: 'text-slate-600 dark:text-slate-400', dot: 'bg-slate-400' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={() => navigate('/documents')} icon={<ArrowLeft className="h-4 w-4" />} />
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
              {id ? t('document.editDocument') : t('document.newDocument')}
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">{t('document.formSubtitle')}</p>
          </div>
        </div>
      </div>
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-6">
          <div className="space-y-6">
            <div className="bg-white dark:bg-gray-900 rounded-xl border dark:border-gray-800 p-6">
              <div className="flex items-center gap-2 mb-5 pb-3 border-b-2 border-primary-500">
                <span className="w-6 h-6 rounded-full bg-primary-500 text-white flex items-center justify-center text-xs font-bold">1</span>
                <h2 className="text-xs font-bold text-gray-900 dark:text-gray-100 uppercase tracking-wider">
                  {t('document.documentDetails')}
                </h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField name="title" label={t('document.documentTitle')} required register={register} errors={errors} />
                <FormField name="code" label={t('document.documentCode')} required placeholder="DOC-XXX-000" register={register} errors={errors} />
                <FormField name="type" label={t('document.documentType')} required type="select" options={[
                  { value: 'procedure', label: t('document.procedure') },
                  { value: 'work_instruction', label: t('document.workInstruction') },
                  { value: 'policy', label: t('document.policy') },
                  { value: 'form', label: t('document.form') },
                  { value: 'record', label: t('document.record') },
                  { value: 'manual', label: t('document.manual') },
                ]} register={register} errors={errors} />
                <FormField name="departmentId" label={t('document.department')} type="select" options={[
                  { value: '', label: `— ${t('common.none')} —` },
                  ...departments.map((d) => ({ value: d.id, label: d.name })),
                ]} register={register} errors={errors} />
                <FormField name="ownerId" label={t('document.owner')} required type="select" options={[
                  { value: '', label: `— ${t('common.selectUser')} —` },
                  ...users.map((u) => {
                    const name = u.fullName || [u.firstName, u.lastName].filter(Boolean).join(' ') || u.email;
                    return { value: u.id, label: name };
                  }),
                ]} register={register} errors={errors} />
              </div>
            </div>
            <div className="bg-white dark:bg-gray-900 rounded-xl border dark:border-gray-800 p-6">
              <div className="flex items-center gap-2 mb-5 pb-3 border-b-2 border-primary-500">
                <span className="w-6 h-6 rounded-full bg-primary-500 text-white flex items-center justify-center text-xs font-bold">2</span>
                <h2 className="text-xs font-bold text-gray-900 dark:text-gray-100 uppercase tracking-wider">
                  {t('document.metadata')}
                </h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField name="keywords" label={t('document.keywords')} placeholder="quality, audit, compliance" register={register} errors={errors} />
                <FormField name="format" label={t('document.format')} type="select" options={[
                  { value: '', label: `— ${t('common.none')} —` },
                  { value: 'electronic', label: t('document.formatElectronic') },
                  { value: 'paper', label: t('document.formatPaper') },
                  { value: 'hybrid', label: t('document.formatHybrid') },
                ]} register={register} errors={errors} />
                <FormField name="media" label={t('document.media')} placeholder="PDF, Word, Excel..." register={register} errors={errors} />
                <FormField name="language" label={t('document.language')} placeholder="English, Arabic..." register={register} errors={errors} />
                <FormField name="retentionPeriod" label={t('document.retentionPeriod')} placeholder={t('document.retentionPeriodPlaceholder')} register={register} errors={errors} />
                <FormField name="issueDate" label={t('document.issueDate')} htmlType="date" register={register} errors={errors} />
                <FormField name="pageCount" label={t('document.pageCount')} htmlType="number" register={register} errors={errors} />
                <FormField name="lastModifiedDate" label={t('document.lastModifiedDate')} htmlType="date" register={register} errors={errors} />
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{t('document.version')}</label>
                  <div className="w-full rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 px-3 py-2 text-sm text-gray-700 dark:text-gray-300">
                    v{currentVersion}{id ? '' : ` → v${currentVersion + 1}`}
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{t('document.documentNumber')}</label>
                  <div className="w-full rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 px-3 py-2 text-sm text-gray-700 dark:text-gray-300 font-mono">
                    {id ? (code || '—') : t('document.autoGenerated')}
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white dark:bg-gray-900 rounded-xl border dark:border-gray-800 p-6">
              <div className="flex items-center gap-2 mb-5 pb-3 border-b-2 border-primary-500">
                <span className="w-6 h-6 rounded-full bg-primary-500 text-white flex items-center justify-center text-xs font-bold">3</span>
                <h2 className="text-xs font-bold text-gray-900 dark:text-gray-100 uppercase tracking-wider">
                  {t('document.files')}
                </h2>
              </div>
              <div className="grid grid-cols-1 gap-4">
                <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-6">
                  {file ? (
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <FileText className="h-8 w-8 text-primary-500" />
                        <div>
                          <p className="text-sm font-medium text-gray-900 dark:text-gray-100">{file.name}</p>
                          <p className="text-xs text-gray-500">{formatSize(file.size)}</p>
                        </div>
                      </div>
                      <button type="button" onClick={() => setFile(null)} className="p-1 text-gray-400 hover:text-critical-600">
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  ) : (
                    <label className="flex flex-col items-center gap-2 cursor-pointer">
                      <Upload className="h-8 w-8 text-gray-400" />
                      <span className="text-sm text-gray-500">{t('document.uploadFile')}</span>
                      <span className="text-xs text-gray-400">PDF, DOC, DOCX, XLS, XLSX</span>
                      <input
                        type="file"
                        className="hidden"
                        accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx"
                        onChange={(e) => setFile(e.target.files?.[0] || null)}
                      />
                    </label>
                  )}
                </div>
                {file && (
                  <Input
                    label={t('document.changeSummary')}
                    placeholder={id ? t('document.newVersionSummary') : t('document.initialVersion')}
                    value={changeSummary}
                    onChange={(e) => setChangeSummary(e.target.value)}
                  />
                )}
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
                  icon={submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                  type="submit"
                  disabled={submitting}
                >
                  {submitting ? t('common.saving') : t('common.save')}
                </Button>
                <Button
                  variant="ghost"
                  className="w-full justify-center text-gray-500"
                  onClick={() => navigate('/documents')}
                >
                  {t('common.cancel')}
                </Button>
              </div>

              {id && (
                <div className="border-t dark:border-gray-700 pt-4">
                  <p className="text-xs font-semibold text-gray-900 dark:text-gray-100 mb-3">
                    {t('auditManagement.advanceStatus')}
                  </p>
                  <select
                    value={nextStatus}
                    onChange={(e) => setNextStatus(e.target.value)}
                    className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm dark:bg-gray-900 dark:border-gray-600 dark:text-gray-100 mb-2"
                  >
                    <option value="">{t('common.selectPlaceholder')}</option>
                    <option value="review">{t('document.underReview')}</option>
                    <option value="approved">{t('document.approved')}</option>
                    <option value="published">{t('document.published')}</option>
                    <option value="obsolete">{t('document.obsolete')}</option>
                  </select>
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
                  {statusFlow.map((s, i) => (
                    <div key={s.key}>
                      <div className="flex items-center gap-1.5">
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${s.bg} ${s.text}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${s.dot}`} />
                          {t(s.labelKey)}
                        </span>
                        <StatusInfoPopover status={s.key} type="document" />
                      </div>
                      {i < statusFlow.length - 1 && <div className="pl-[10px] text-gray-300 dark:text-gray-600 text-xs leading-none">↓</div>}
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
                  {statusFlow.map((s) => {
                    const camel = s.key.replace(/_([a-z])/g, (_, l) => l.toUpperCase());
                    const refKey = `document.referenceData.${camel}`;
                    const action = t(`${refKey}.action`, { defaultValue: '' });
                    const responsible = t(`${refKey}.responsible`, { defaultValue: '' });
                    if (!action && !responsible) return null;
                    return (
                      <div key={s.key} className="flex items-start gap-2 text-xs">
                        <span className={`w-1.5 h-1.5 rounded-full ${s.dot} mt-1.5 shrink-0`} />
                        <div className="flex-1 min-w-0">
                          <span className="font-medium text-gray-700 dark:text-gray-300">{t(s.labelKey)}</span>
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
