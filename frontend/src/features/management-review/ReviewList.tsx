import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Plus, Eye, Edit, Copy, Trash2 } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { DataTable } from '@/components/ui/DataTable';
import { Button } from '@/components/ui/Button';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Pagination } from '@/components/ui/Pagination';
import { useFilters } from '@/hooks/useFilters';
import { managementReviewService } from '@/services/management-review.service';
import type { ManagementReview } from '@/types';

export default function ReviewList() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const limit = 25;
  const { filters, setFilter } = useFilters();

  const queryParams = {
    ...filters,
    page: String(page),
    limit: String(limit),
  };

  const { data, isLoading } = useQuery({
    queryKey: ['management-review', queryParams],
    queryFn: () => managementReviewService.getAll(queryParams),
    placeholderData: (prev) => prev,
  });

  const reviews = data?.data || [];
  const total = data?.meta?.total || 0;

  const deleteMutation = useMutation({
    mutationFn: (id: string) => managementReviewService.delete(id),
    onSuccess: () => {
      toast.success(t('common.deleted'));
      queryClient.invalidateQueries({ queryKey: ['management-review'] });
    },
    onError: () => toast.error(t('common.error')),
  });

  const duplicateMutation = useMutation({
    mutationFn: (id: string) => managementReviewService.duplicate(id),
    onSuccess: () => {
      toast.success(t('common.success'));
      queryClient.invalidateQueries({ queryKey: ['management-review'] });
    },
    onError: () => toast.error(t('error.duplicateFailed')),
  });

  const handleSearch = useCallback((value: string) => {
    setFilter('search', value);
    setPage(1);
  }, [setFilter]);

  return (
    <PageHeader
      actions={
        <div className="flex items-center gap-2">
          <Button onClick={() => navigate('/management-review/new')} icon={<Plus className="h-4 w-4" />}>{t('managementReview.newReview')}</Button>
        </div>
      }
    >
      <DataTable
        columns={[
          { key: 'title', header: t('common.title'), sortable: true },
          { key: 'date', header: t('managementReview.reviewDate'), render: (item: ManagementReview) => item.reviewDate ? new Date(item.reviewDate).toLocaleDateString() : '—' },
          { key: 'period', header: t('managementReview.reviewPeriod'), render: (item) => item.period ? <span className="capitalize">{t(`managementReview.${item.period}`)}</span> : '—' },
          { key: 'status', header: t('common.status'), render: (item) => <StatusBadge status={item.status} type="review" /> },
          { key: 'chairperson', header: t('managementReview.chairperson'), render: (item: ManagementReview) => item.chairperson?.fullName || item.chairperson?.firstName || '—' },
          { key: 'actions', header: t('common.actions'), render: (item) => (
            <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
              <button onClick={() => navigate(`/management-review/${item.id}`)} className="p-1 text-gray-400 hover:text-primary-600" title={t('common.view')}><Eye className="h-4 w-4" /></button>
              <button onClick={() => navigate(`/management-review/${item.id}/edit`)} className="p-1 text-gray-400 hover:text-primary-600" title={t('common.edit')}><Edit className="h-4 w-4" /></button>
              <button onClick={() => duplicateMutation.mutate(item.id)} className="p-1 text-gray-400 hover:text-primary-600" title={t('common.copy')}><Copy className="h-4 w-4" /></button>
              <button onClick={() => setDeleteId(item.id)} className="p-1 text-gray-400 hover:text-critical-600" title={t('common.delete')}><Trash2 className="h-4 w-4" /></button>
            </div>
          )},
        ]}
        data={reviews}
        keyExtractor={(item) => item.id}
        searchable
        searchValue={filters.search || ''}
        onSearch={handleSearch}
        loading={isLoading}
        onRowClick={(item) => navigate(`/management-review/${item.id}`)}
      />
      <Pagination currentPage={page} totalPages={Math.ceil(total / limit)} total={total} pageSize={limit} onPageChange={setPage} />
      <ConfirmDialog isOpen={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={() => { if (deleteId) deleteMutation.mutate(deleteId); setDeleteId(null); }} loading={deleteMutation.isPending} />
    </PageHeader>
  );
}
