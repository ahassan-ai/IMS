import { useState, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Plus, Edit, Trash2, AlertCircle, RefreshCw, FileText, Copy } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { DataTable } from '@/components/ui/DataTable';
import { Pagination } from '@/components/ui/Pagination';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { BulkActionBar } from '@/components/ui/BulkActionBar';
import FilterBar, { type FilterField } from '@/components/ui/FilterBar';
import { DataExportButton } from '@/components/ui/DataExportButton';
import { ImportButton } from '@/components/ui/ImportButton';
import { useFilters } from '@/hooks/useFilters';
import { isoStandardService } from '@/services/iso-standard.service';
import type { IsoStandard } from '@/services/iso-standard.service';

export default function IsoStandardList() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [bulkAction, setBulkAction] = useState<'delete' | null>(null);
  const { filters, setFilter, clearFilters } = useFilters();
  const [page, setPage] = useState(1);

  const queryParams = useMemo(() => {
    const params: Record<string, string> = { page: String(page), limit: '10' };
    if (filters.search) params.search = filters.search;
    if (filters.status) params.status = filters.status;
    if (filters.version) params.version = filters.version;
    return params;
  }, [page, filters]);

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['iso-standards', queryParams],
    queryFn: () => isoStandardService.getAll(queryParams),
  });

  const items = data?.data ?? [];
  const total = data?.meta?.total ?? 0;
  const totalPages = data?.meta?.totalPages ?? 1;

  const versions = useMemo(() => {
    if (!items.length) return [];
    return [...new Set(items.map((s) => s.version).filter(Boolean))].sort();
  }, [items]);

  const statusOptions = [
    { value: 'draft', label: 'Draft', variant: 'warning' as const },
    { value: 'published', label: 'Published', variant: 'info' as const },
    { value: 'active', label: 'Active', variant: 'success' as const },
    { value: 'archived', label: 'Archived', variant: 'default' as const },
    { value: 'obsolete', label: 'Obsolete', variant: 'danger' as const },
  ];

  const filterFields: FilterField[] = [
    {
      key: 'status', label: 'All Statuses', type: 'select',
      options: statusOptions.map(s => ({ value: s.value, label: s.label })),
    },
    ...(versions.length > 0 ? [{
      key: 'version' as const, label: 'All Versions' as const, type: 'select' as const,
      options: versions.map((v) => ({ value: v, label: v })),
    }] : []),
  ];

  const deleteMutation = useMutation({
    mutationFn: (id: string) => isoStandardService.delete(id),
    onSuccess: () => { toast.success(t('common.success')); queryClient.invalidateQueries({ queryKey: ['iso-standards'] }); },
    onError: () => toast.error(t('error.deleteFailed')),
  });

  const duplicateMutation = useMutation({
    mutationFn: (id: string) => isoStandardService.duplicate(id),
    onSuccess: () => { toast.success(t('common.success')); queryClient.invalidateQueries({ queryKey: ['iso-standards'] }); },
    onError: () => toast.error(t('error.deleteFailed')),
  });

  const bulkDuplicateMutation = useMutation({
    mutationFn: async (ids: string[]) => {
      await Promise.all(ids.map((id) => isoStandardService.duplicate(id)));
    },
    onSuccess: () => {
      toast.success(t('common.success'));
      setSelectedIds([]);
      queryClient.invalidateQueries({ queryKey: ['iso-standards'] });
    },
    onError: () => toast.error(t('error.duplicateFailed')),
  });

  const bulkDeleteMutation = useMutation({
    mutationFn: async (ids: string[]) => {
      await Promise.all(ids.map((id) => isoStandardService.delete(id)));
    },
    onSuccess: () => {
      toast.success(t('common.deleted'));
      setSelectedIds([]);
      queryClient.invalidateQueries({ queryKey: ['iso-standards'] });
    },
    onError: () => toast.error(t('error.deleteFailed')),
  });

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

  const handlePageChange = useCallback((newPage: number) => {
    setPage(newPage);
  }, []);

  return (
    <PageHeader
      actions={
        <div className="flex gap-2">
          <DataExportButton entityType="iso_standards" />
          <ImportButton entityType="iso_standards" onSuccess={() => queryClient.invalidateQueries({ queryKey: ['iso-standards'] })} />
          <Button variant="outline" onClick={() => navigate('/iso-standards/clauses')} icon={<FileText className="h-4 w-4" />}>{t('isoStandard.clauses')}</Button>
          <Button onClick={() => navigate('/iso-standards/new')} icon={<Plus className="h-4 w-4" />}>{t('isoStandard.newStandard')}</Button>
        </div>
      }
    >
      {isError ? (
        <div className="flex flex-col items-center justify-center py-16 gap-3 text-gray-400">
          <AlertCircle className="h-10 w-10" /><p className="text-sm">{t('common.errorOccurred')}</p>
          <button onClick={() => refetch()} className="flex items-center gap-1.5 text-xs text-primary-600 hover:underline"><RefreshCw className="h-3.5 w-3.5" /> {t('common.retry')}</button>
        </div>
      ) : (
        <>
          <DataTable
            columns={[
              { key: 'name', header: 'Standard Name', sortable: true },
              { key: 'code', header: 'Code', sortable: true },
              { key: 'version', header: 'Version', sortable: true },
              {
                key: 'description', header: 'Description',
                render: (item: IsoStandard) => item.description ? (
                  <span className="text-xs text-gray-400 truncate max-w-[200px] block">{item.description.length > 60 ? item.description.substring(0, 60) + '...' : item.description}</span>
                ) : '-',
              },
              {
                key: 'status', header: 'Status',
                render: (item: IsoStandard) => {
                  const opt = statusOptions.find(s => s.value.toLowerCase() === (item.status || '').toLowerCase());
                  return <Badge variant={opt?.variant || 'default'}>{opt?.label || item.status || 'Draft'}</Badge>;
                },
              },
              {
                key: 'actions', header: 'Actions', width: '80px',
                render: (item: IsoStandard) => (
                  <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                    <button onClick={() => navigate(`/iso-standards/${item.id}/edit`)} className="p-1.5 rounded-lg text-gray-400 hover:text-primary-600" title={t('common.edit')}><Edit className="h-4 w-4" /></button>
                    <button onClick={() => { duplicateMutation.mutate(item.id); }} className="p-1.5 rounded-lg text-gray-400 hover:text-primary-600" title={t('common.copy')}><Copy className="h-4 w-4" /></button>
                    <button onClick={() => setDeleteId(item.id)} className="p-1.5 rounded-lg text-gray-400 hover:text-critical-600" title={t('common.delete')}><Trash2 className="h-4 w-4" /></button>
                  </div>
                ),
              },
            ]}
            data={items}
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
            onRowClick={(item) => navigate(`/iso-standards/${item.id}/edit`)}
          />
          <Pagination
            currentPage={page}
            totalPages={totalPages}
            total={total}
            onPageChange={handlePageChange}
          />
        </>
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