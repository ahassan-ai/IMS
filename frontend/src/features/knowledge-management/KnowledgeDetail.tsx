import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Edit, BookOpen, Lightbulb, Award, Calendar, User, Tag, Building2, FileText, Globe } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { StatusBadge } from '@/components/ui/StatusBadge';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import { knowledgeManagementService } from '@/services/knowledge-management.service';
import type { KnowledgeArticle } from '@/types';

const typeConfig: Record<string, { icon: React.ReactNode; label: string; color: string }> = {
  lesson_learned: { icon: <Lightbulb className="h-5 w-5" />, label: 'lessonLearned', color: 'text-amber-600 bg-amber-50 dark:text-amber-400 dark:bg-amber-900/20' },
  best_practice: { icon: <Award className="h-5 w-5" />, label: 'bestPractice', color: 'text-green-600 bg-green-50 dark:text-green-400 dark:bg-green-900/20' },
  knowledge_base: { icon: <BookOpen className="h-5 w-5" />, label: 'knowledgeBase', color: 'text-blue-600 bg-blue-50 dark:text-blue-400 dark:bg-blue-900/20' },
};

export default function KnowledgeDetail() {
  const { t } = useTranslation();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const { data: article, isLoading, isError } = useQuery({
    queryKey: ['knowledge-article', id],
    queryFn: () => knowledgeManagementService.getById(id!),
    enabled: !!id,
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="md" />
      </div>
    );
  }

  if (isError || !article) {
    return (
      <div className="space-y-6">
        <Button variant="ghost" onClick={() => navigate('/knowledge')} icon={<ArrowLeft className="h-4 w-4" />}>{t('common.back')}</Button>
        <div className="bg-white dark:bg-gray-900 rounded-xl border dark:border-gray-800 p-8 text-center">
          <p className="text-gray-500">{t('common.error')}</p>
        </div>
      </div>
    );
  }

  const typeInfo = typeConfig[article.type] || typeConfig.knowledge_base;

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={() => navigate('/knowledge')} icon={<ArrowLeft className="h-4 w-4" />}>{t('common.back')}</Button>
          <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium ${typeInfo.color}`}>
            {typeInfo.icon}
            {t(`knowledge.${typeInfo.label}`)}
          </span>
        </div>
        <Button onClick={() => navigate(`/knowledge/${id}/edit`)} icon={<Edit className="h-4 w-4" />}>{t('common.edit')}</Button>
      </div>

      <div className="bg-white dark:bg-gray-900 rounded-xl border dark:border-gray-800 p-6 space-y-6">
        <div>
          <p className="text-xs text-gray-400 mb-1">{article.articleNumber}</p>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">{article.title}</h1>
          <div className="flex items-center gap-4 mt-3 text-sm text-gray-500">
            {article.author && (
              <span className="inline-flex items-center gap-1.5">
                <User className="h-3.5 w-3.5" />
                {article.author.fullName}
              </span>
            )}
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5" />
              {new Date(article.createdAt).toLocaleDateString()}
            </span>
            <StatusBadge status={article.status} type="document" />
          </div>
        </div>

        {article.tags && article.tags.length > 0 && (
          <div className="flex items-center gap-2 flex-wrap">
            <Tag className="h-3.5 w-3.5 text-gray-400" />
            {article.tags.map((tag, i) => (
              <span key={i} className="px-2 py-0.5 rounded-full text-xs bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400">
                {tag}
              </span>
            ))}
          </div>
        )}

        <div className="prose prose-sm dark:prose-invert max-w-none whitespace-pre-wrap text-gray-700 dark:text-gray-300 leading-relaxed">
          {article.content}
        </div>

        {(article.category || article.department || article.standard || article.clause) && (
          <div className="border-t border-gray-100 dark:border-gray-800 pt-4">
            <h3 className="text-sm font-medium text-gray-500 mb-3">{t('knowledge.metadata')}</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              {article.category && (
                <div>
                  <p className="text-xs text-gray-400">{t('knowledge.category')}</p>
                  <p className="text-gray-700 dark:text-gray-300 mt-0.5">{article.category}</p>
                </div>
              )}
              {article.department && (
                <div>
                  <p className="text-xs text-gray-400">{t('common.department')}</p>
                  <p className="text-gray-700 dark:text-gray-300 mt-0.5">{article.department.name}</p>
                </div>
              )}
              {article.standard && (
                <div>
                  <p className="text-xs text-gray-400">{t('knowledge.standard')}</p>
                  <p className="text-gray-700 dark:text-gray-300 mt-0.5">{article.standard}</p>
                </div>
              )}
              {article.clause && (
                <div>
                  <p className="text-xs text-gray-400">{t('knowledge.clause')}</p>
                  <p className="text-gray-700 dark:text-gray-300 mt-0.5">{article.clause}</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}