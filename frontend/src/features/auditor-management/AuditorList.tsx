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
import { Badge } from '@/components/ui/Badge';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { BulkActionBar } from '@/components/ui/BulkActionBar';
import { Pagination } from '@/components/ui/Pagination';
import FilterBar from '@/components/ui/FilterBar';
import { DataExportButton } from '@/components/ui/DataExportButton';
import { ImportButton } from '@/components/ui/ImportButton';

import { useFilters } from '@/hooks/useFilters';
import { auditorService } from '@/services/auditor.service';
import type { Auditor } from '@/types';

export default function AuditorList() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [bulkAction, setBulkAction] = useState<'delete' | null>(null);
  const limit = 25;
  const { filters, setFilter, clearFilters } = useFilters();

  const queryParams = {
    ...filters,
    page: String(page),
    limit: String(limit),
  };

  const { data, isLoading } = useQuery({
    queryKey: ['auditors', queryParams],
    queryFn: () => auditorService.getAll(queryParams),
    placeholderData: (prev) => prev,
  });

  const items = data?.data || [];
  const total = data?.meta?.total || 0;

  const filterFields = [
    { key: 'status', label: 'All Statuses', type: 'select' as const, options: [
      { value: 'active', label: 'Active' },
      { value: 'inactive', label: 'Inactive' },
    ]},
    { key: 'type', label: 'Auditor Type', type: 'select' as const, options: [
      { value: 'internal', label: 'Internal' },
      { value: 'external', label: 'External' },
      { value: 'lead', label: 'Lead' },
    ]},
  ];

  const deleteMutation = useMutation({
    mutationFn: (id: string) => auditorService.delete(id),
    onSuccess: () => {
      toast.success(t('common.deleted'));
      queryClient.invalidateQueries({ queryKey: ['auditors'] });
    },
    onError: () => toast.error(t('common.error')),
  });

  const duplicateMutation = useMutation({
    mutationFn: (id: string) => auditorService.duplicate(id),
    onSuccess: () => {
      toast.success(t('common.success'));
      queryClient.invalidateQueries({ queryKey: ['auditors'] });
    },
    onError: () => toast.error(t('error.duplicateFailed')),
  });

  const bulkDuplicateMutation = useMutation({
    mutationFn: async (ids: string[]) => {
      await Promise.all(ids.map((id) => auditorService.duplicate(id)));
    },
    onSuccess: () => {
      toast.success(t('common.success'));
      setSelectedIds([]);
      queryClient.invalidateQueries({ queryKey: ['auditors'] });
    },
    onError: () => toast.error(t('error.duplicateFailed')),
  });

  const bulkDeleteMutation = useMutation({
    mutationFn: async (ids: string[]) => {
      await Promise.all(ids.map((id) => auditorService.delete(id)));
    },
    onSuccess: () => {
      toast.success(t('common.deleted'));
      setSelectedIds([]);
      queryClient.invalidateQueries({ queryKey: ['auditors'] });
    },
    onError: () => toast.error(t('error.deleteFailed')),
  });

  const handleDelete = async (id: string) => {
    if (!confirm(t('common.confirmDelete'))) return;
    deleteMutation.mutate(id);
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
          <DataExportButton entityType="auditors" />
          <ImportButton entityType="auditors" onSuccess={() => queryClient.invalidateQueries({ queryKey: ['auditors'] })} />
          <Button onClick={() => navigate('/auditors/new')} icon={<Plus className="h-4 w-4" />}>{t('auditor.newAuditor')}</Button>
        </div>
      }
    >
      <DataTable
        columns={[
          { key: 'fullName', header: t('auditor.fullName'), sortable: true },
          { key: 'employeeId', header: t('auditor.employeeId') },
          { key: 'email', header: t('auditor.email') },
          { key: 'type', header: t('auditor.auditorType'), render: (item) => <span className="capitalize">{item.type}</span> },
          { key: 'department', header: t('auditor.department'), render: (item) => item.department?.name || '-' },
          { key: 'position', header: t('auditor.position'), render: (item) => item.position || '-' },
          { key: 'auditCount', header: t('auditor.auditCount'), sortable: true },
          { key: 'status', header: t('common.status'), render: (item) => <StatusBadge status={item.status} type="auditor" /> },
          { key: 'actions', header: t('common.actions'), render: (item) => (
            <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
              <button onClick={() => navigate(`/auditors/${item.id}`)} className="p-1 text-gray-400 hover:text-primary-600" title={t('common.view')}><Eye className="h-4 w-4" /></button>
              <button onClick={() => navigate(`/auditors/${item.id}/edit`)} className="p-1 text-gray-400 hover:text-primary-600" title={t('common.edit')}><Edit className="h-4 w-4" /></button>
              <button onClick={() => { duplicateMutation.mutate(item.id); }} className="p-1 text-gray-400 hover:text-primary-600" title={t('common.copy')}><Copy className="h-4 w-4" /></button>
              <button onClick={() => handleDelete(item.id)} className="p-1 text-gray-400 hover:text-critical-600" title={t('common.delete')}><Trash2 className="h-4 w-4" /></button>
            </div>
          )},
        ]}
        data={items}
        keyExtractor={(item) => item.id}
        searchable
        searchValue={filters.search || ''}
        onSearch={handleSearch}
        loading={isLoading}
        selectable
        selectedIds={selectedIds}
        onSelectionChange={setSelectedIds}
        filters={
          <FilterBar
            fields={filterFields}
            values={filters}
            onChange={handleFilterChange}
            onClear={handleFilterClear}
          />
        }
        onRowClick={(item) => navigate(`/auditors/${item.id}`)}
      />
      <Pagination currentPage={page} totalPages={Math.ceil(total / limit)} total={total} pageSize={limit} onPageChange={setPage} />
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
