import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import { ArrowLeft, ArrowRight, BookOpen, Save } from 'lucide-react';
import { FormField } from '@/components/form/FormField';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { StatusInfoPopover } from '@/components/ui/StatusInfoPopover';
import type { KnowledgeArticle } from '@/types';
import { knowledgeManagementService } from '@/services/knowledge-management.service';
import { departmentService } from '@/services/department.service';

const schema = z.object({
  title: z.string().min(1, 'Title is required'),
  type: z.string().min(1, 'Type is required'),
  content: z.string().min(1, 'Content is required'),
  category: z.string().optional(),
  sourceType: z.string().optional(),
  tags: z.string().optional(),
  status: z.string().optional(),
  departmentId: z.string().optional(),
  standard: z.string().optional(),
  clause: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

export default function KnowledgeForm() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams();
  const queryClient = useQueryClient();
  const isEdit = !!id;
  const [tagsInput, setTagsInput] = useState('');
  const [nextStatus, setNextStatus] = useState('');

  const { data: article } = useQuery({
    queryKey: ['knowledge-article', id],
    queryFn: () => knowledgeManagementService.getById(id!),
    enabled: isEdit,
  });

  const { data: departments } = useQuery({
    queryKey: ['departments'],
    queryFn: () => departmentService.getAll(),
  });

  const { register, handleSubmit, reset, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { status: 'draft' },
  });

  useEffect(() => {
    if (article) {
      reset({
        title: article.title,
        type: article.type,
        content: article.content,
        category: article.category || '',
        sourceType: article.sourceType || '',
        tags: (article.tags || []).join(', '),
        status: article.status,
        departmentId: article.departmentId || '',
        standard: article.standard || '',
        clause: article.clause || '',
      });
      setTagsInput((article.tags || []).join(', '));
    }
  }, [article, reset]);

  const statusMutation = useMutation({
    mutationFn: (status: string) => knowledgeManagementService.updateStatus(id!, status),
    onSuccess: () => {
      toast.success(t('common.success'));
      queryClient.invalidateQueries({ queryKey: ['knowledge-article', id] });
      setNextStatus('');
    },
    onError: () => toast.error(t('error.updateFailed')),
  });

  const handleAdvanceStatus = () => {
    if (!nextStatus || !isEdit) return;
    statusMutation.mutate(nextStatus);
  };

  const onSubmit = async (data: FormData) => {
    const payload: Partial<KnowledgeArticle> = {
      title: data.title,
      type: data.type as KnowledgeArticle['type'],
      content: data.content,
      category: data.category || undefined,
      sourceType: data.sourceType || undefined,
      tags: tagsInput.split(',').map((s: string) => s.trim()).filter(Boolean),
      status: data.status as KnowledgeArticle['status'] || 'draft',
      departmentId: data.departmentId || undefined,
      standard: data.standard || undefined,
      clause: data.clause || undefined,
    };
    try {
      if (id) {
        await knowledgeManagementService.update(id, payload);
      } else {
        await knowledgeManagementService.create(payload);
      }
      toast.success(t('common.success'));
      queryClient.invalidateQueries({ queryKey: ['knowledge-articles'] });
      navigate('/knowledge');
    } catch {
      toast.error(t('common.error'));
    }
  };

  const deptList = (Array.isArray(departments) ? departments : []) as { id: string; name: string }[];
  const departmentOptions = deptList.map((d) => ({
    value: d.id,
    label: d.name,
  }));

  const knowledgeStatuses = [
    { key: 'draft', bg: 'bg-gray-100 dark:bg-gray-800', text: 'text-slate-600 dark:text-slate-400', dot: 'bg-slate-400' },
    { key: 'published', bg: 'bg-green-50 dark:bg-green-900/30', text: 'text-green-700 dark:text-green-400', dot: 'bg-green-600' },
    { key: 'archived', bg: 'bg-gray-100 dark:bg-gray-800', text: 'text-slate-600 dark:text-slate-400', dot: 'bg-slate-400' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" onClick={() => navigate('/knowledge')} icon={<ArrowLeft className="h-4 w-4" />}>{t('common.back')}</Button>
        <h1 className="text-2xl font-bold dark:text-gray-100">
          {id ? t('knowledge.editArticle') : t('knowledge.newArticle')}
        </h1>
      </div>
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-6">
          <div className="bg-white dark:bg-gray-900 rounded-xl border dark:border-gray-800 p-6 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField name="title" register={register} errors={errors} label={t('common.title')} required />
              <FormField name="type" register={register} errors={errors} label={t('knowledge.type')} type="select" required options={[
                { value: 'lesson_learned', label: t('knowledge.lessonLearned') },
                { value: 'best_practice', label: t('knowledge.bestPractice') },
                { value: 'knowledge_base', label: t('knowledge.knowledgeBase') },
              ]} />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField name="category" register={register} errors={errors} label={t('knowledge.category')} placeholder={t('knowledge.categoryPlaceholder')} />
              <Input label={t('knowledge.tags')} value={tagsInput} onChange={(e) => setTagsInput(e.target.value)} placeholder={t('knowledge.tagsPlaceholder')} />
            </div>
            <FormField name="content" register={register} errors={errors} label={t('knowledge.content')} type="textarea" required rows={10} />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField name="sourceType" register={register} errors={errors} label={t('knowledge.sourceType')} type="select" options={[
                { value: '', label: `-- ${t('common.none')} --` },
                { value: 'audit', label: t('auditManagement.title') },
                { value: 'capa', label: t('capa.title') },
                { value: 'ncr', label: `${t('ncr.title')}` },
                { value: 'finding', label: `${t('findings.title')}` },
                { value: 'manual', label: t('knowledge.manual') },
              ]} />
              <FormField name="status" register={register} errors={errors} label={t('knowledge.status')} type="select" options={[
                { value: 'draft', label: t('common.draft') },
                { value: 'published', label: t('common.published') },
                { value: 'archived', label: t('common.archived') },
              ]} />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <FormField name="departmentId" register={register} errors={errors} label={t('common.department')} type="select" options={departmentOptions} />
              <FormField name="standard" register={register} errors={errors} label={t('knowledge.standard')} placeholder="e.g. ISO 9001:2015" />
              <FormField name="clause" register={register} errors={errors} label={t('knowledge.clause')} placeholder="e.g. 7.5.3" />
            </div>
          </div>

          <div>
            <div className="bg-white dark:bg-gray-900 rounded-xl border dark:border-gray-800 p-5 sticky top-4 space-y-4">
              <h3 className="text-xs font-bold text-gray-900 dark:text-gray-100 uppercase tracking-wider">
                {t('auditManagement.workflowActions')}
              </h3>
              <div className="flex flex-col gap-2">
                <Button type="submit" className="w-full justify-center" icon={<Save className="h-4 w-4" />}>{t('common.save')}</Button>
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
                      <option value="draft">{t('common.draft')}</option>
                      <option value="published">{t('common.published')}</option>
                      <option value="archived">{t('common.archived')}</option>
                    </select>
                  </div>
                  <Button
                    variant="secondary"
                    className="w-full justify-center text-xs"
                    icon={statusMutation.isPending ? null : <ArrowRight className="h-3.5 w-3.5" />}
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
                  {knowledgeStatuses.map((s, i) => (
                    <div key={s.key}>
                      <div className="flex items-center gap-1.5">
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${s.bg} ${s.text}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${s.dot}`} />
                          {t(`knowledge.status.${s.key}`)}
                        </span>
                        <StatusInfoPopover status={s.key} type="knowledge" />
                      </div>
                      {i < knowledgeStatuses.length - 1 && <div className="pl-[10px] text-gray-300 dark:text-gray-600 text-xs leading-none">↓</div>}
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
                  {knowledgeStatuses.map((s) => {
                    const camel = s.key.replace(/_([a-z])/g, (_, l) => l.toUpperCase());
                    const action = t(`knowledge.referenceData.${camel}.action`, { defaultValue: '' });
                    const responsible = t(`knowledge.referenceData.${camel}.responsible`, { defaultValue: '' });
                    if (!action && !responsible) return null;
                    return (
                      <div key={s.key} className="flex items-start gap-2 text-xs">
                        <span className={`w-1.5 h-1.5 rounded-full ${s.dot} mt-1.5 shrink-0`} />
                        <div className="flex-1 min-w-0">
                          <span className="font-medium text-gray-700 dark:text-gray-300">{t(`knowledge.status.${s.key}`)}</span>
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
