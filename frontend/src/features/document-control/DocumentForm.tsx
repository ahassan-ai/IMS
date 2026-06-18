import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { ArrowLeft, Save, Loader2, Upload, FileText, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import type { Department, User } from '@/types';
import { documentService } from '@/services/document.service';
import { attachmentService } from '@/services/attachment.service';
import { departmentService } from '@/services/department.service';
import { userService } from '@/services/user.service';
import api from '@/services/api';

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
  const { register, handleSubmit, reset, watch, formState: { errors } } = useForm<FormData>({ resolver: zodResolver(schema) });
  const code = watch('code');

  const { data: depts } = useQuery({ queryKey: ['departments'], queryFn: () => departmentService.getAll() });
  const departments: Department[] = Array.isArray(depts) ? depts : [];

  const { data: usersData } = useQuery({ queryKey: ['users'], queryFn: () => userService.getAll() });
  const users: User[] = Array.isArray(usersData) ? usersData : [];

  const { data: currentUser } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => api.get('/auth/profile').then((r) => r.data),
  });

  useEffect(() => {
    if (id) {
      documentService.getById(id).then((data: any) => {
        setCurrentVersion(data.currentVersion || 1);
        reset({
          title: data.title,
          code: data.code || data.documentNumber || '',
          type: data.type,
          ownerId: data.ownerId || data.owner?.id || '',
          departmentId: data.departmentId || data.department?.id || '',
          keywords: Array.isArray(data.keywords) ? data.keywords.join(', ') : data.keywords || '',
          issueDate: data.issueDate ? String(data.issueDate).split('T')[0] : '',
          pageCount: data.pageCount ? String(data.pageCount) : '',
          lastModifiedDate: data.lastModifiedDate ? String(data.lastModifiedDate).split('T')[0] : '',
          format: data.format || '',
          media: data.media || '',
          language: data.language || '',
          retentionPeriod: data.retentionPeriod || '',
        });
      });
    }
  }, [id, reset]);

  const uploadFile = async (docId: string, userId: string) => {
    if (!file) return;
    const attachment = await attachmentService.upload(file, 'document', docId, userId);
    await documentService.addVersion(docId, {
      filePath: attachment.filePath,
      changeSummary: changeSummary || `v${currentVersion + 1}`,
      createdById: userId,
    });
  };

  const onSubmit = async (data: FormData) => {
    setSubmitting(true);
    try {
      const userId = currentUser?.id || data.ownerId;
      const payload: any = {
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
    } catch (err: any) {
      const msg = err?.response?.data?.message;
      toast.error(typeof msg === 'string' ? msg : t('error.saveFailed'));
    } finally {
      setSubmitting(false);
    }
  };

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="flex items-center gap-4">
        <Button variant="ghost" onClick={() => navigate('/documents')} icon={<ArrowLeft className="h-4 w-4" />}>{t('common.back')}</Button>
        <h1 className="text-2xl font-bold">{id ? t('document.editDocument') : t('document.newDocument')}</h1>
      </div>
      <form onSubmit={handleSubmit(onSubmit)} className="bg-white dark:bg-gray-900 rounded-xl border dark:border-gray-800 p-6 space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <Input label={t('document.documentTitle')} required error={errors.title && t(errors.title.message as string)} {...register('title')} />
          <Input label={t('document.documentCode')} required error={errors.code && t(errors.code.message as string)} placeholder="DOC-XXX-000" {...register('code')} />
        </div>
        <Select label={t('document.documentType')} required options={[
          { value: 'procedure', label: t('document.procedure') },
          { value: 'work_instruction', label: t('document.workInstruction') },
          { value: 'policy', label: t('document.policy') },
          { value: 'form', label: t('document.form') },
          { value: 'record', label: t('document.record') },
          { value: 'manual', label: t('document.manual') },
        ]} {...register('type')} />
        <div className="grid grid-cols-2 gap-4">
          <Select label={t('document.department')} options={[
            { value: '', label: `— ${t('common.none')} —` },
            ...departments.map((d) => ({ value: d.id, label: d.name })),
          ]} {...register('departmentId')} />
          <Select label={t('document.owner')} required error={errors.ownerId && t(errors.ownerId.message as string)} options={[
            { value: '', label: `— ${t('common.selectUser')} —` },
            ...users.map((u) => {
              const name = u.fullName || [u.firstName, u.lastName].filter(Boolean).join(' ') || u.email;
              return { value: u.id, label: name };
            }),
          ]} {...register('ownerId')} />
        </div>
        <Input label={t('document.keywords')} placeholder="quality, audit, compliance" {...register('keywords')} />
        <div className="grid grid-cols-2 gap-4">
          <Select label={t('document.format')} options={[
            { value: '', label: `— ${t('common.none')} —` },
            { value: 'electronic', label: t('document.formatElectronic') },
            { value: 'paper', label: t('document.formatPaper') },
            { value: 'hybrid', label: t('document.formatHybrid') },
          ]} {...register('format')} />
          <Input label={t('document.media')} placeholder="PDF, Word, Excel..." {...register('media')} />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <Input label={t('document.language')} placeholder="English, Arabic..." {...register('language')} />
          <Input label={t('document.retentionPeriod')} placeholder={t('document.retentionPeriodPlaceholder')} {...register('retentionPeriod')} />
        </div>
        <div className="grid grid-cols-3 gap-4">
          <Input label={t('document.issueDate')} type="date" {...register('issueDate')} />
          <Input label={t('document.pageCount')} type="number" min="1" {...register('pageCount')} />
          <Input label={t('document.lastModifiedDate')} type="date" {...register('lastModifiedDate')} />
        </div>
        <div className="grid grid-cols-2 gap-4">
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

        {/* File Upload */}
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

        <div className="flex justify-end gap-3 pt-4">
          <Button variant="outline" onClick={() => navigate('/documents')}>{t('common.cancel')}</Button>
          <Button type="submit" disabled={submitting} icon={submitting ? undefined : <Save className="h-4 w-4" />}>
            {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : t('common.save')}
          </Button>
        </div>
      </form>
    </div>
  );
}
