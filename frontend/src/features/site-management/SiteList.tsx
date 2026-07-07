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
import { siteService } from '@/services/site.service';
import type { Site } from '@/types';

export default function SiteList() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [bulkAction, setBulkAction] = useState<'delete' | null>(null);
  const { filters, setFilter, clearFilters } = useFilters();

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['sites'],
    queryFn: () => siteService.getAll(),
  });

  const items: Site[] = Array.isArray(data) ? data : [];

  const countries = [...new Set(items.map((s) => s.country).filter(Boolean))].sort();

  const filtered = useMemo(() => {
    const search = filters.search?.toLowerCase() || '';
    return items.filter((item) => {
      if (filters.status === 'active' && item.isActive === false) return false;
      if (filters.status === 'inactive' && item.isActive !== false) return false;
      if (filters.country && item.country !== filters.country) return false;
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
    {
      key: 'country', label: 'All Countries', type: 'select',
      options: countries.map((c) => ({ value: c, label: c })),
    },
  ];

  const deleteMutation = useMutation({
    mutationFn: (id: string) => siteService.delete(id),
    onSuccess: () => { toast.success(t('common.success')); queryClient.invalidateQueries({ queryKey: ['sites'] }); },
    onError: () => toast.error(t('error.deleteFailed')),
  });

  const duplicateMutation = useMutation({
    mutationFn: (id: string) => siteService.duplicate(id),
    onSuccess: () => {
      toast.success(t('common.success'));
      queryClient.invalidateQueries({ queryKey: ['sites'] });
    },
    onError: () => toast.error(t('error.duplicateFailed')),
  });

  const bulkDuplicateMutation = useMutation({
    mutationFn: async (ids: string[]) => {
      await Promise.all(ids.map((id) => siteService.duplicate(id)));
    },
    onSuccess: () => {
      toast.success(t('common.success'));
      setSelectedIds([]);
      queryClient.invalidateQueries({ queryKey: ['sites'] });
    },
    onError: () => toast.error(t('error.duplicateFailed')),
  });

  const bulkDeleteMutation = useMutation({
    mutationFn: async (ids: string[]) => {
      await Promise.all(ids.map((id) => siteService.delete(id)));
    },
    onSuccess: () => {
      toast.success(t('common.deleted'));
      setSelectedIds([]);
      queryClient.invalidateQueries({ queryKey: ['sites'] });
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
          <DataExportButton entityType="sites" />
          <ImportButton entityType="sites" onSuccess={() => queryClient.invalidateQueries({ queryKey: ['sites'] })} />
          <Button onClick={() => navigate('/sites/new')} icon={<Plus className="h-4 w-4" />}>{t('site.newSite')}</Button>
        </div>
      }
    >
      {isError ? (
        <div className="flex flex-col items-center justify-center py-16 gap-3 text-gray-400">
          <AlertCircle className="h-10 w-10" /><p className="text-sm">{t('common.errorOccurred')}</p>
          <button onClick={() => refetch()} className="flex items-center gap-1.5 text-xs text-primary-600 hover:underline"><RefreshCw className="h-3.5 w-3.5" /> {t('common.retry')}</button>
        </div>
      ) : (
        <DataTable
          columns={[
            { key: 'name', header: 'Name', sortable: true },
            { key: 'code', header: 'Code', sortable: true },
            { key: 'address', header: 'Address' },
            { key: 'city', header: 'City' },
            { key: 'country', header: 'Country' },
            {
              key: 'isActive', header: 'Status',
              render: (item: Site) => item.isActive !== false ? <Badge variant="success">Active</Badge> : <Badge variant="danger">Inactive</Badge>,
            },
            {
              key: 'actions', header: 'Actions', width: '80px',
              render: (item: Site) => (
                <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                  <button onClick={() => navigate(`/sites/${item.id}/edit`)} className="p-1.5 rounded-lg text-gray-400 hover:text-primary-600" title={t('common.edit')}><Edit className="h-4 w-4" /></button>
                  <button onClick={() => { duplicateMutation.mutate(item.id); }} className="p-1.5 rounded-lg text-gray-400 hover:text-primary-600" title={t('common.copy')}><Copy className="h-4 w-4" /></button>
                  <button onClick={() => setDeleteId(item.id)} className="p-1.5 rounded-lg text-gray-400 hover:text-critical-600" title={t('common.delete')}><Trash2 className="h-4 w-4" /></button>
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
          onRowClick={(item) => navigate(`/sites/${item.id}/edit`)}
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
