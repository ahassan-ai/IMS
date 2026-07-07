import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Eye, Edit, Trash2, Copy } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { DataTable } from '@/components/ui/DataTable';
import { Button } from '@/components/ui/Button';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { Badge } from '@/components/ui/Badge';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { BulkActionBar } from '@/components/ui/BulkActionBar';
import { Pagination } from '@/components/ui/Pagination';
import { DataExportButton } from '@/components/ui/DataExportButton';
import { ImportButton } from '@/components/ui/ImportButton';
import type { TrainingPlan } from '@/types';
import toast from 'react-hot-toast';
import { trainingService } from '@/services/training.service';

export default function TrainingPlanList() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [bulkAction, setBulkAction] = useState<'delete' | null>(null);
  const [page, setPage] = useState(1);
  const limit = 25;

  const queryParams = { page: String(page), limit: String(limit) };

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['trainingPlans', queryParams],
    queryFn: () => trainingService.getPlans(queryParams),
    placeholderData: (prev) => prev,
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => trainingService.deletePlan(id),
    onSuccess: () => {
      toast.success(t('common.deleted'));
      queryClient.invalidateQueries({ queryKey: ['trainingPlans'] });
    },
    onError: () => toast.error(t('common.error')),
  });

  const duplicateMutation = useMutation({
    mutationFn: (id: string) => trainingService.duplicatePlan(id),
    onSuccess: () => {
      toast.success(t('common.duplicated'));
      queryClient.invalidateQueries({ queryKey: ['trainingPlans'] });
    },
    onError: () => toast.error(t('common.error')),
  });

  const bulkDuplicateMutation = useMutation({
    mutationFn: async (ids: string[]) => {
      await Promise.all(ids.map((id) => trainingService.duplicatePlan(id)));
    },
    onSuccess: () => {
      toast.success(t('common.duplicated'));
      setSelectedIds([]);
      queryClient.invalidateQueries({ queryKey: ['trainingPlans'] });
    },
    onError: () => toast.error(t('error.duplicateFailed')),
  });

  const bulkDeleteMutation = useMutation({
    mutationFn: async (ids: string[]) => {
      await Promise.all(ids.map((id) => trainingService.deletePlan(id)));
    },
    onSuccess: () => {
      toast.success(t('common.deleted'));
      setSelectedIds([]);
      queryClient.invalidateQueries({ queryKey: ['trainingPlans'] });
    },
    onError: () => toast.error(t('error.deleteFailed')),
  });

  if (isError) {
    return (
      <PageHeader>
        <div className="bg-white dark:bg-gray-900 rounded-xl border dark:border-gray-800 p-8 text-center">
          <p className="text-critical-600 dark:text-critical-400 mb-4">{t('common.error')}</p>
          <Button onClick={() => refetch()}>{t('common.retry')}</Button>
        </div>
      </PageHeader>
    );
  }

  return (
    <PageHeader
      actions={
        <div className="flex items-center gap-2">
          <DataExportButton entityType="training-plans" />
          <ImportButton entityType="training-plans" onSuccess={() => queryClient.invalidateQueries({ queryKey: ['trainingPlans'] })} />
          <Button onClick={() => navigate('/training/new')} icon={<Plus className="h-4 w-4" />}>{t('training.newPlan')}</Button>
        </div>
      }
    >
      <DataTable
        columns={[
          { key: 'planNumber', header: t('training.planNumber'), sortable: true },
          { key: 'title', header: t('common.title'), sortable: true },
          { key: 'year', header: t('training.year'), sortable: true, render: (item: TrainingPlan) => <Badge variant="info">{item.year}</Badge> },
          { key: 'status', header: t('common.status'), render: (item: TrainingPlan) => <StatusBadge status={item.status} type="training" /> },
          { key: 'createdAt', header: t('common.createdAt'), render: (item: TrainingPlan) => new Date(item.createdAt).toLocaleDateString() },
          { key: 'actions', header: t('common.actions'), render: (item: TrainingPlan) => (
            <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
              <button onClick={() => navigate(`/training/${item.id}`)} className="p-1 text-gray-400 hover:text-primary-600" title={t('common.view')}><Eye className="h-4 w-4" /></button>
              <button onClick={() => navigate(`/training/${item.id}/edit`)} className="p-1 text-gray-400 hover:text-primary-600" title={t('common.edit')}><Edit className="h-4 w-4" /></button>
              <button onClick={() => duplicateMutation.mutate(item.id)} className="p-1 text-gray-400 hover:text-primary-600" title={t('common.duplicate')}><Copy className="h-4 w-4" /></button>
              <button onClick={() => setDeleteId(item.id)} className="p-1 text-gray-400 hover:text-critical-600" title={t('common.delete')}><Trash2 className="h-4 w-4" /></button>
            </div>
          )},
        ]}
        data={data?.data || []}
        keyExtractor={(item: TrainingPlan) => item.id}
        searchable
        loading={isLoading}
        selectable
        selectedIds={selectedIds}
        onSelectionChange={setSelectedIds}
        onRowClick={(item: TrainingPlan) => navigate(`/training/${item.id}`)}
      />
      <Pagination currentPage={page} totalPages={Math.ceil((data?.meta?.total || 0) / limit)} total={data?.meta?.total || 0} onPageChange={setPage} />
      <ConfirmDialog isOpen={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={() => { if (deleteId) deleteMutation.mutate(deleteId); setDeleteId(null); }} loading={deleteMutation.isPending} />
      <ConfirmDialog
        isOpen={bulkAction === 'delete'}
        onClose={() => setBulkAction(null)}
        onConfirm={() => {
          bulkDeleteMutation.mutate(selectedIds);
          setBulkAction(null);
        }}
        loading={bulkDeleteMutation.isPending}
      />

      <BulkActionBar
        selectedCount={selectedIds.length}
        onDelete={() => setBulkAction('delete')}
        onDuplicate={() => bulkDuplicateMutation.mutate(selectedIds)}
        onClear={() => setSelectedIds([])}
        loading={bulkDeleteMutation.isPending || bulkDuplicateMutation.isPending}
      />
    </PageHeader>
  );
}
