import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Eye, Edit, Trash2, BookOpen, Lightbulb, Award } from 'lucide-react';
import { clsx } from 'clsx';
import { DataTable } from '@/components/ui/DataTable';
import { Button } from '@/components/ui/Button';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { knowledgeManagementService } from '@/services/knowledge-management.service';
import type { KnowledgeArticle } from '@/types';
import toast from 'react-hot-toast';

const typeIcons: Record<string, React.ReactNode> = {
  lesson_learned: <Lightbulb className="h-4 w-4" />,
  best_practice: <Award className="h-4 w-4" />,
  knowledge_base: <BookOpen className="h-4 w-4" />,
};

export default function KnowledgeList() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState('all');

  const tabs = [
    { key: 'all', label: t('common.all') },
    { key: 'lesson_learned', label: t('knowledge.lessonLearned') },
    { key: 'best_practice', label: t('knowledge.bestPractice') },
    { key: 'knowledge_base', label: t('knowledge.knowledgeBase') },
  ];

  const params: Record<string, string> = {};
  if (activeTab !== 'all') params.type = activeTab;

  const { data: articles, isLoading, isError, refetch } = useQuery({
    queryKey: ['knowledge-articles', activeTab],
    queryFn: () => knowledgeManagementService.getAll(params),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => knowledgeManagementService.delete(id),
    onSuccess: () => {
      toast.success(t('common.deleted'));
      queryClient.invalidateQueries({ queryKey: ['knowledge-articles'] });
    },
    onError: () => toast.error(t('common.error')),
  });

  if (isError) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold dark:text-gray-100">{t('knowledge.title')}</h1>
        <div className="bg-white dark:bg-gray-900 rounded-xl border dark:border-gray-800 p-8 text-center">
          <p className="text-critical-600 dark:text-critical-400 mb-4">{t('common.error')}</p>
          <Button onClick={() => refetch()}>{t('common.retry')}</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold dark:text-gray-100">{t('knowledge.title')}</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">{t('knowledge.subtitle')}</p>
        </div>
        <Button onClick={() => navigate('/knowledge/new')} icon={<Plus className="h-4 w-4" />}>{t('knowledge.newArticle')}</Button>
      </div>

      <div className="flex gap-2 flex-wrap border-b dark:border-gray-800 pb-3">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={clsx(
              'px-4 py-1.5 rounded-full text-sm font-medium transition-colors',
              activeTab === tab.key
                ? 'bg-primary-100 text-primary-700 dark:bg-primary-900/30 dark:text-primary-400'
                : 'text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800',
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <DataTable
        columns={[
          {
            key: 'type', header: t('knowledge.type'), render: (item: KnowledgeArticle) => (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300">
                {typeIcons[item.type]}
                {t(`knowledge.${item.type}`)}
              </span>
            ),
          },
          { key: 'articleNumber', header: t('knowledge.reference'), sortable: true },
          { key: 'title', header: t('common.title'), sortable: true },
          { key: 'category', header: t('knowledge.category'), render: (item: KnowledgeArticle) => item.category || '—' },
          { key: 'status', header: t('common.status'), render: (item: KnowledgeArticle) => <StatusBadge status={item.status} type="document" /> },
          { key: 'author', header: t('knowledge.author'), render: (item: KnowledgeArticle) => item.author?.fullName || item.authorId || '—' },
          { key: 'createdAt', header: t('common.createdAt'), render: (item: KnowledgeArticle) => new Date(item.createdAt).toLocaleDateString() },
          {
            key: 'actions', header: t('common.actions'), render: (item: KnowledgeArticle) => (
              <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
                <button onClick={() => navigate(`/knowledge/${item.id}`)} className="p-1 text-gray-400 hover:text-primary-600"><Eye className="h-4 w-4" /></button>
                <button onClick={() => navigate(`/knowledge/${item.id}/edit`)} className="p-1 text-gray-400 hover:text-primary-600"><Edit className="h-4 w-4" /></button>
                <button onClick={() => setDeleteId(item.id)} className="p-1 text-gray-400 hover:text-critical-600"><Trash2 className="h-4 w-4" /></button>
              </div>
            ),
          },
        ]}
        data={articles || []}
        keyExtractor={(item: KnowledgeArticle) => item.id}
        searchable
        loading={isLoading}
        onRowClick={(item: KnowledgeArticle) => navigate(`/knowledge/${item.id}`)}
      />

      <ConfirmDialog
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={() => { if (deleteId) deleteMutation.mutate(deleteId); setDeleteId(null); }}
        loading={deleteMutation.isPending}
      />
    </div>
  );
}