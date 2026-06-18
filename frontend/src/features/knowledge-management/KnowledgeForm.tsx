import { useEffect, useState } from 'react';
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
  const [tagsInput, setTagsInput] = useState('');

  const { data: article } = useQuery({
    queryKey: ['knowledge-article', id],
    queryFn: () => knowledgeManagementService.getById(id!),
    enabled: !!id,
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

  const onSubmit = async (data: FormData) => {
    const payload = {
      title: data.title,
      type: data.type,
      content: data.content,
      category: data.category || null,
      sourceType: data.sourceType || null,
      tags: tagsInput.split(',').map((s: string) => s.trim()).filter(Boolean),
      status: data.status || 'draft',
      departmentId: data.departmentId || null,
      standard: data.standard || null,
      clause: data.clause || null,
    };
    try {
      if (id) {
        await knowledgeManagementService.update(id, payload as any);
      } else {
        await knowledgeManagementService.create(payload as any);
      }
      toast.success(t('common.success'));
      navigate('/knowledge');
    } catch {
      toast.error(t('common.error'));
    }
  };

  const departmentOptions = (Array.isArray(departments) ? departments : (departments as any)?.data || []).map((d: any) => ({
    value: d.id,
    label: d.name,
  }));

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex items-center gap-4">
        <Button variant="ghost" onClick={() => navigate('/knowledge')} icon={<ArrowLeft className="h-4 w-4" />}>{t('common.back')}</Button>
        <h1 className="text-2xl font-bold dark:text-gray-100">
          {id ? t('knowledge.editArticle') : t('knowledge.newArticle')}
        </h1>
      </div>
      <form onSubmit={handleSubmit(onSubmit)} className="bg-white dark:bg-gray-900 rounded-xl border dark:border-gray-800 p-6 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input label={t('common.title')} required {...register('title')} error={errors.title?.message as string} />
          <Select label={t('knowledge.type')} required options={[
            { value: 'lesson_learned', label: t('knowledge.lessonLearned') },
            { value: 'best_practice', label: t('knowledge.bestPractice') },
            { value: 'knowledge_base', label: t('knowledge.knowledgeBase') },
          ]} {...register('type')} />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input label={t('knowledge.category')} {...register('category')} placeholder={t('knowledge.categoryPlaceholder')} />
          <Input label={t('knowledge.tags')} value={tagsInput} onChange={(e) => setTagsInput(e.target.value)} placeholder={t('knowledge.tagsPlaceholder')} />
        </div>
        <Textarea label={t('knowledge.content')} required rows={10} {...register('content')} error={errors.content?.message as string} />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Select label={t('knowledge.sourceType')} options={[
            { value: '', label: `-- ${t('common.none')} --` },
            { value: 'audit', label: t('auditManagement.title') },
            { value: 'capa', label: t('capa.title') },
            { value: 'ncr', label: `${t('ncr.title')}` },
            { value: 'finding', label: `${t('findings.title')}` },
            { value: 'manual', label: t('knowledge.manual') },
          ]} {...register('sourceType')} />
          <Select label={t('knowledge.status')} options={[
            { value: 'draft', label: t('common.draft') },
            { value: 'published', label: t('common.published') },
            { value: 'archived', label: t('common.archived') },
          ]} {...register('status')} />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Select label={t('common.department')} options={departmentOptions} {...register('departmentId')} />
          <Input label={t('knowledge.standard')} {...register('standard')} placeholder="e.g. ISO 9001:2015" />
          <Input label={t('knowledge.clause')} {...register('clause')} placeholder="e.g. 7.5.3" />
        </div>
        <div className="flex justify-end gap-3 pt-4">
          <Button variant="outline" onClick={() => navigate('/knowledge')}>{t('common.cancel')}</Button>
          <Button type="submit" icon={<Save className="h-4 w-4" />}>{t('common.save')}</Button>
        </div>
      </form>
    </div>
  );
}