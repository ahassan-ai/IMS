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
import type { CustomerSatisfactionSurvey } from '@/types';
import toast from 'react-hot-toast';
import { customerSatisfactionService } from '@/services/customer-satisfaction.service';

export default function SurveyList() {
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
    queryKey: ['surveys', queryParams],
    queryFn: () => customerSatisfactionService.getSurveys(queryParams),
    placeholderData: (prev) => prev,
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => customerSatisfactionService.deleteSurvey(id),
    onSuccess: () => {
      toast.success(t('common.deleted'));
      queryClient.invalidateQueries({ queryKey: ['surveys'] });
    },
    onError: () => toast.error(t('common.error')),
  });

  const duplicateMutation = useMutation({
    mutationFn: (id: string) => customerSatisfactionService.duplicateSurvey(id),
    onSuccess: () => {
      toast.success(t('common.duplicated'));
      queryClient.invalidateQueries({ queryKey: ['surveys'] });
    },
    onError: () => toast.error(t('common.error')),
  });

  const bulkDuplicateMutation = useMutation({
    mutationFn: async (ids: string[]) => {
      await Promise.all(ids.map((id) => customerSatisfactionService.duplicateSurvey(id)));
    },
    onSuccess: () => {
      toast.success(t('common.duplicated'));
      setSelectedIds([]);
      queryClient.invalidateQueries({ queryKey: ['surveys'] });
    },
    onError: () => toast.error(t('error.duplicateFailed')),
  });

  const bulkDeleteMutation = useMutation({
    mutationFn: async (ids: string[]) => {
      await Promise.all(ids.map((id) => customerSatisfactionService.deleteSurvey(id)));
    },
    onSuccess: () => {
      toast.success(t('common.deleted'));
      setSelectedIds([]);
      queryClient.invalidateQueries({ queryKey: ['surveys'] });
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
          <DataExportButton entityType="customer-satisfaction" />
          <ImportButton entityType="customer-satisfaction" onSuccess={() => queryClient.invalidateQueries({ queryKey: ['surveys'] })} />
          <Button onClick={() => navigate('/customer-satisfaction/new')} icon={<Plus className="h-4 w-4" />}>{t('customerSatisfaction.newSurvey')}</Button>
        </div>
      }
    >
      <DataTable
        columns={[
          { key: 'surveyNumber', header: t('customerSatisfaction.surveyNumber'), sortable: true },
          { key: 'title', header: t('common.title'), sortable: true },
          { key: 'surveyType', header: t('customerSatisfaction.surveyType'), sortable: true, render: (item: CustomerSatisfactionSurvey) => item.surveyType ? <Badge variant="info">{item.surveyType}</Badge> : '-' },
          { key: 'status', header: t('common.status'), render: (item: CustomerSatisfactionSurvey) => <StatusBadge status={item.status} type="survey" /> },
          { key: 'startDate', header: t('customerSatisfaction.startDate'), render: (item: CustomerSatisfactionSurvey) => new Date(item.startDate).toLocaleDateString() },
          { key: 'endDate', header: t('customerSatisfaction.endDate'), render: (item: CustomerSatisfactionSurvey) => item.endDate ? new Date(item.endDate).toLocaleDateString() : '-' },
          { key: 'actions', header: t('common.actions'), render: (item: CustomerSatisfactionSurvey) => (
            <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
              <button onClick={() => navigate(`/customer-satisfaction/${item.id}`)} className="p-1 text-gray-400 hover:text-primary-600" title={t('common.view')}><Eye className="h-4 w-4" /></button>
              <button onClick={() => navigate(`/customer-satisfaction/${item.id}/edit`)} className="p-1 text-gray-400 hover:text-primary-600" title={t('common.edit')}><Edit className="h-4 w-4" /></button>
              <button onClick={() => duplicateMutation.mutate(item.id)} className="p-1 text-gray-400 hover:text-primary-600" title={t('common.duplicate')}><Copy className="h-4 w-4" /></button>
              <button onClick={() => setDeleteId(item.id)} className="p-1 text-gray-400 hover:text-critical-600" title={t('common.delete')}><Trash2 className="h-4 w-4" /></button>
            </div>
          )},
        ]}
        data={data?.data || []}
        keyExtractor={(item: CustomerSatisfactionSurvey) => item.id}
        searchable
        loading={isLoading}
        selectable
        selectedIds={selectedIds}
        onSelectionChange={setSelectedIds}
        onRowClick={(item: CustomerSatisfactionSurvey) => navigate(`/customer-satisfaction/${item.id}`)}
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
