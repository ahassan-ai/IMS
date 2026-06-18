import { useState, lazy, Suspense } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Eye, Edit, Trash2, LayoutGrid, Table as TableIcon } from 'lucide-react';
import { DataTable } from '@/components/ui/DataTable';
import { Button } from '@/components/ui/Button';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { Badge } from '@/components/ui/Badge';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Pagination } from '@/components/ui/Pagination';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import { ncrService } from '@/services/ncr.service';
import type { Ncr } from '@/types';
import toast from 'react-hot-toast';

const NcrKanban = lazy(() => import('./NcrKanban').then(m => ({ default: m.NcrKanban })));

export default function NcrList() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [view, setView] = useState<'table' | 'kanban'>('table');
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const limit = 25;

  const queryParams = { page: String(page), limit: String(limit) };

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['ncrs', queryParams],
    queryFn: () => ncrService.getAll(queryParams),
    placeholderData: (prev) => prev,
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => ncrService.delete(id),
    onSuccess: () => {
      toast.success(t('common.success'));
      queryClient.invalidateQueries({ queryKey: ['ncrs'] });
    },
    onError: () => toast.error(t('common.error')),
  });

  if (isError) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold dark:text-gray-100">{t('ncr.title')}</h1>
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
        <h1 className="text-2xl font-bold">{t('ncr.title')}</h1>
        <div className="flex items-center gap-3">
          <div className="flex bg-gray-100 dark:bg-gray-800 rounded-lg p-1">
            <button onClick={() => setView('table')} className={`p-1.5 rounded ${view === 'table' ? 'bg-white dark:bg-gray-700 shadow-sm' : ''}`}><TableIcon className="h-4 w-4" /></button>
            <button onClick={() => setView('kanban')} className={`p-1.5 rounded ${view === 'kanban' ? 'bg-white dark:bg-gray-700 shadow-sm' : ''}`}><LayoutGrid className="h-4 w-4" /></button>
          </div>
          <Button onClick={() => navigate('/ncrs/new')} icon={<Plus className="h-4 w-4" />}>{t('ncr.newNcr')}</Button>
        </div>
      </div>

      {view === 'table' ? (
        <>
        <DataTable
          columns={[
            { key: 'ncrNumber', header: t('ncr.ncrReference'), sortable: true },
            { key: 'title', header: t('common.title'), sortable: true },
            { key: 'severity', header: t('ncr.severity'), render: (item: Ncr) => <Badge variant={item.severity === 'critical' ? 'danger' : 'warning'}>{t(`finding.severity.${item.severity}`)}</Badge> },
            { key: 'status', header: t('common.status'), render: (item: Ncr) => <StatusBadge status={item.status} type="ncr" /> },
            { key: 'department', header: t('ncr.department') },
            { key: 'dueDate', header: t('ncr.dueDate') },
            { key: 'actions', header: t('common.actions'), render: (item: Ncr) => (
              <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
                <button onClick={() => navigate(`/ncrs/${item.id}`)} className="p-1 text-gray-400 hover:text-primary-600"><Eye className="h-4 w-4" /></button>
                <button onClick={() => navigate(`/ncrs/${item.id}/edit`)} className="p-1 text-gray-400 hover:text-primary-600"><Edit className="h-4 w-4" /></button>
                <button onClick={() => setDeleteId(item.id)} className="p-1 text-gray-400 hover:text-critical-600"><Trash2 className="h-4 w-4" /></button>
              </div>
            )},
          ]}
          data={data?.data || []}
          keyExtractor={(item: Ncr) => item.id}
          loading={isLoading}
          searchable
          onRowClick={(item: Ncr) => navigate(`/ncrs/${item.id}`)}
        />
        <Pagination currentPage={page} totalPages={Math.ceil((data?.total || 0) / limit)} total={data?.total || 0} onPageChange={setPage} />
        </>
      ) : (
        <Suspense fallback={<LoadingSpinner />}>
          <NcrKanban />
        </Suspense>
      )}
      <ConfirmDialog isOpen={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={() => { if (deleteId) deleteMutation.mutate(deleteId); setDeleteId(null); }} loading={deleteMutation.isPending} />
    </div>
  );
}
