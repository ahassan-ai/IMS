import { useState, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Plus, Edit, Copy, Trash2, AlertCircle, RefreshCw } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { DataTable } from '@/components/ui/DataTable';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { BulkActionBar } from '@/components/ui/BulkActionBar';
import FilterBar, { type FilterField } from '@/components/ui/FilterBar';
import { DataExportButton } from '@/components/ui/DataExportButton';
import { ImportButton } from '@/components/ui/ImportButton';
import { useFilters } from '@/hooks/useFilters';
import { departmentService } from '@/services/department.service';
import type { Department } from '@/types';

export default function DepartmentList() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [bulkAction, setBulkAction] = useState<'delete' | null>(null);
  const { filters, setFilter, clearFilters } = useFilters();

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['departments'],
    queryFn: () => departmentService.getAll(),
  });

  const items: Department[] = Array.isArray(data) ? data : (data as unknown as { data?: Department[] })?.data ?? [];

  const filtered = useMemo(() => {
    const search = filters.search?.toLowerCase() || '';
    return items.filter((item) => {
      if (filters.status === 'active' && item.isActive === false) return false;
      if (filters.status === 'inactive' && item.isActive !== false) return false;
      if (search && !item.name.toLowerCase().includes(search) && !item.code?.toLowerCase().includes(search)) return false;
      return true;
    });
  }, [items, filters]);

  const filterFields: FilterField[] = [
    {
      key: 'status', label: 'All Statuses', type: 'select',
      options: [
        { value: 'active', label: 'Active' },
        { value: 'inactive', label: 'Inactive' },
      ],
    },
  ];

  const deleteMutation = useMutation({
    mutationFn: (id: string) => departmentService.delete(id),
    onSuccess: () => {
      toast.success(t('common.success'));
      queryClient.invalidateQueries({ queryKey: ['departments'] });
    },
    onError: () => toast.error(t('error.deleteFailed')),
  });

  const duplicateMutation = useMutation({
    mutationFn: (id: string) => departmentService.duplicate(id),
    onSuccess: () => {
      toast.success(t('common.success'));
      queryClient.invalidateQueries({ queryKey: ['departments'] });
    },
    onError: () => toast.error(t('error.duplicateFailed')),
  });

  const bulkDuplicateMutation = useMutation({
    mutationFn: async (ids: string[]) => {
      await Promise.all(ids.map((id) => departmentService.duplicate(id)));
    },
    onSuccess: () => {
      toast.success(t('common.success'));
      setSelectedIds([]);
      queryClient.invalidateQueries({ queryKey: ['departments'] });
    },
    onError: () => toast.error(t('error.duplicateFailed')),
  });

  const bulkDeleteMutation = useMutation({
    mutationFn: async (ids: string[]) => {
      await Promise.all(ids.map((id) => departmentService.delete(id)));
    },
    onSuccess: () => {
      toast.success(t('common.deleted'));
      setSelectedIds([]);
      queryClient.invalidateQueries({ queryKey: ['departments'] });
    },
    onError: () => toast.error(t('error.deleteFailed')),
  });

  const handleFilterChange = useCallback((key: string, value: string) => {
    setFilter(key, value);
  }, [setFilter]);

  const handleFilterClear = useCallback(() => {
    clearFilters();
  }, [clearFilters]);

  const handleSearch = useCallback((value: string) => {
    setFilter('search', value);
  }, [setFilter]);

  return (
    <PageHeader
      actions={
        <div className="flex items-center gap-2">
          <DataExportButton entityType="departments" />
          <ImportButton entityType="departments" onSuccess={() => queryClient.invalidateQueries({ queryKey: ['departments'] })} />
          <Button onClick={() => navigate('/departments/new')} icon={<Plus className="h-4 w-4" />}>
            {t('department.newDepartment')}
          </Button>
        </div>
      }
    >

      {isError ? (
        <div className="flex flex-col items-center justify-center py-16 gap-3 text-gray-400 dark:text-gray-500">
          <AlertCircle className="h-10 w-10" />
          <p className="text-sm">{t('common.errorOccurred')}</p>
          <button onClick={() => refetch()} className="flex items-center gap-1.5 text-xs text-primary-600 hover:underline"><RefreshCw className="h-3.5 w-3.5" /> {t('common.retry')}</button>
        </div>
      ) : (
        <DataTable
          columns={[
            { key: 'name', header: 'Name', sortable: true },
            { key: 'code', header: 'Code', sortable: true },
            {
              key: 'parent',
              header: 'Parent Department',
              render: (item: Department) => (item as Department & { parent?: { name: string } }).parent?.name || '-',
            },
            {
              key: 'manager',
              header: 'Manager',
              render: (item: Department) => {
                const m = item.manager;
                return m ? (m.fullName || [m.firstName, m.lastName].filter(Boolean).join(' ') || '-') : '-';
              },
            },
            {
              key: 'isActive',
              header: 'Status',
              render: (item: Department) => item.isActive !== false
                ? <Badge variant="success">Active</Badge>
                : <Badge variant="danger">Inactive</Badge>,
            },
            {
              key: 'actions',
              header: 'Actions',
              width: '80px',
              render: (item: Department) => (
                <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                  <button onClick={() => navigate(`/departments/${item.id}/edit`)} className="p-1.5 rounded-lg text-gray-400 hover:text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/20" title={t('common.edit')}><Edit className="h-4 w-4" /></button>
                  <button onClick={() => { duplicateMutation.mutate(item.id); }} className="p-1.5 rounded-lg text-gray-400 hover:text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/20" title={t('common.copy')}><Copy className="h-4 w-4" /></button>
                  <button onClick={() => setDeleteId(item.id)} className="p-1.5 rounded-lg text-gray-400 hover:text-critical-600 hover:bg-critical-50 dark:hover:bg-critical-900/20" title={t('common.delete')}><Trash2 className="h-4 w-4" /></button>
                </div>
              ),
            },
          ]}
          data={filtered}
          keyExtractor={(item) => item.id}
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
          onRowClick={(item) => navigate(`/departments/${item.id}/edit`)}
        />
      )}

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
        loading={bulkDuplicateMutation.isPending || bulkDeleteMutation.isPending}
      />
    </PageHeader>
  );
}
