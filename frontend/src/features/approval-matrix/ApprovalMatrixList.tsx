import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Edit, Eye, Trash2, CheckCircle, Copy } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { DataTable } from '@/components/ui/DataTable';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { BulkActionBar } from '@/components/ui/BulkActionBar';
import { Pagination } from '@/components/ui/Pagination';
import FilterBar from '@/components/ui/FilterBar';
import { useFilters } from '@/hooks/useFilters';
import { approvalMatrixService } from '@/services/approval-matrix.service';
import type { ApprovalMatrix } from '@/types';
import toast from 'react-hot-toast';

export default function ApprovalMatrixList() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [bulkAction, setBulkAction] = useState<'delete' | null>(null);
  const [page, setPage] = useState(1);
  const limit = 25;
  const { filters, setFilter, clearFilters } = useFilters();

  const queryParams = {
    ...filters,
    page: String(page),
    limit: String(limit),
  };

  const { data, isLoading } = useQuery({
    queryKey: ['approval-matrices', queryParams],
    queryFn: () => approvalMatrixService.getAll(queryParams),
    placeholderData: (prev) => prev,
  });

  const items = data?.data || [];
  const total = data?.meta?.total || 0;

  const filterFields = [
    { key: 'status', label: 'All Statuses', type: 'select' as const, options: [
      { value: 'draft', label: 'Draft' },
      { value: 'active', label: 'Active' },
      { value: 'archived', label: 'Archived' },
    ]},
    { key: 'entityType', label: 'Entity Type', type: 'select' as const, options: [
      { value: 'audit', label: 'Audit' },
      { value: 'ncr', label: 'NCR' },
      { value: 'capa', label: 'CAPA' },
      { value: 'document', label: 'Document' },
      { value: 'finding', label: 'Finding' },
    ]},
  ];

  const deleteMutation = useMutation({
    mutationFn: (id: string) => approvalMatrixService.delete(id),
    onSuccess: () => {
      toast.success(t('common.success'));
      queryClient.invalidateQueries({ queryKey: ['approval-matrices'] });
    },
    onError: () => toast.error(t('common.error')),
  });

  const duplicateMutation = useMutation({
    mutationFn: (id: string) => approvalMatrixService.duplicate(id),
    onSuccess: () => {
      toast.success(t('common.success'));
      queryClient.invalidateQueries({ queryKey: ['approval-matrices'] });
    },
    onError: () => toast.error(t('common.error')),
  });

  const bulkDuplicateMutation = useMutation({
    mutationFn: async (ids: string[]) => {
      await Promise.all(ids.map((id) => approvalMatrixService.duplicate(id)));
    },
    onSuccess: () => {
      toast.success(t('common.success'));
      setSelectedIds([]);
      queryClient.invalidateQueries({ queryKey: ['approval-matrices'] });
    },
    onError: () => toast.error(t('error.duplicateFailed')),
  });

  const bulkDeleteMutation = useMutation({
    mutationFn: async (ids: string[]) => {
      await Promise.all(ids.map((id) => approvalMatrixService.delete(id)));
    },
    onSuccess: () => {
      toast.success(t('common.deleted'));
      setSelectedIds([]);
      queryClient.invalidateQueries({ queryKey: ['approval-matrices'] });
    },
    onError: () => toast.error(t('error.deleteFailed')),
  });

  const publishMutation = useMutation({
    mutationFn: (id: string) => approvalMatrixService.publish(id),
    onSuccess: () => {
      toast.success(t('approvalMatrix.publishSuccess'));
      queryClient.invalidateQueries({ queryKey: ['approval-matrices'] });
    },
    onError: () => toast.error(t('common.error')),
  });

  const entityTypeColors: Record<string, string> = {
    audit: 'bg-blue-100 text-blue-800',
    ncr: 'bg-red-100 text-red-800',
    capa: 'bg-amber-100 text-amber-800',
    document: 'bg-purple-100 text-purple-800',
    finding: 'bg-orange-100 text-orange-800',
  };

  const handleFilterChange = useCallback((key: string, value: string) => {
    setFilter(key, value);
    setPage(1);
  }, [setFilter]);

  const handleFilterClear = useCallback(() => {
    clearFilters();
    setPage(1);
  }, [clearFilters]);

  const handleSearch = useCallback((value: string) => {
    setFilter('search', value);
    setPage(1);
  }, [setFilter]);

  return (
    <PageHeader
      actions={
        <div className="flex items-center gap-2">
          <Button onClick={() => navigate('/approval-matrices/new')} icon={<Plus />}>{t('approvalMatrix.newMatrix')}</Button>
        </div>
      }
    >

      <DataTable
        columns={[
          { key: 'name', header: t('common.name'), sortable: true },
          {
            key: 'entityType',
            header: t('approvalMatrix.entityType'),
            render: (item: ApprovalMatrix) => (
              <Badge className={entityTypeColors[item.entityType] || 'bg-gray-100 text-gray-800'}>
                {item.entityType}
              </Badge>
            ),
          },
          {
            key: 'status',
            header: t('common.status'),
            render: (item: ApprovalMatrix) => (
              <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                item.status === 'active' ? 'bg-green-100 text-green-800' :
                item.status === 'draft' ? 'bg-gray-100 text-gray-800' :
                'bg-yellow-100 text-yellow-800'
              }`}>
                {item.status}
              </span>
            ),
          },
          {
            key: 'levels',
            header: t('approvalMatrix.levels'),
            render: (item: ApprovalMatrix) => <span>{(item.levels || []).length}</span>,
          },
          {
            key: 'rules',
            header: t('approvalMatrix.rules'),
            render: (item: ApprovalMatrix) => <span>{(item.rules || []).length}</span>,
          },
          {
            key: 'actions',
            header: t('common.actions'),
            render: (item: ApprovalMatrix) => (
              <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
                <button onClick={() => navigate(`/approval-matrices/${item.id}`)} title={t('common.view')}>
                  <Eye className="w-4 h-4" />
                </button>
                <button onClick={() => navigate(`/approval-matrices/${item.id}/edit`)} title={t('common.edit')}>
                  <Edit className="w-4 h-4" />
                </button>
                {item.status === 'draft' && (
                  <button onClick={() => publishMutation.mutate(item.id)} title={t('common.publish')}>
                    <CheckCircle className="w-4 h-4 text-green-500" />
                  </button>
                )}
                <button onClick={() => { duplicateMutation.mutate(item.id); }} title={t('common.copy')}>
                  <Copy className="w-4 h-4" />
                </button>
                <button onClick={() => setDeleteId(item.id)} title={t('common.delete')}>
                  <Trash2 className="w-4 h-4 text-red-500" />
                </button>
              </div>
            ),
          },
        ]}
        data={items}
        keyExtractor={(item: ApprovalMatrix) => item.id}
        loading={isLoading}
        selectable
        selectedIds={selectedIds}
        onSelectionChange={setSelectedIds}
        searchable
        searchValue={filters.search || ''}
        onSearch={handleSearch}
        filters={
          <FilterBar
            fields={filterFields}
            values={filters}
            onChange={handleFilterChange}
            onClear={handleFilterClear}
          />
        }
        onRowClick={(item: ApprovalMatrix) => navigate(`/approval-matrices/${item.id}`)}
      />

      <Pagination currentPage={page} totalPages={Math.ceil(total / limit)} total={total} pageSize={limit} onPageChange={setPage} />

      <ConfirmDialog
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={() => {
          if (deleteId) deleteMutation.mutate(deleteId);
          setDeleteId(null);
        }}
        loading={deleteMutation.isPending}
      />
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
        loading={bulkDuplicateMutation.isPending || bulkDeleteMutation.isPending}
      />
    </PageHeader>
  );
}
