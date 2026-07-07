import { useState, useCallback, useMemo, lazy, Suspense } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Eye, Edit, Copy, Trash2, LayoutGrid, Table as TableIcon, Check } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { DataTable } from '@/components/ui/DataTable';
import { Button } from '@/components/ui/Button';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { Badge } from '@/components/ui/Badge';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { BulkActionBar } from '@/components/ui/BulkActionBar';
import { Pagination } from '@/components/ui/Pagination';
import FilterBar from '@/components/ui/FilterBar';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import { DataExportButton } from '@/components/ui/DataExportButton';
import { ImportButton } from '@/components/ui/ImportButton';
import { useFilters } from '@/hooks/useFilters';
import { ncrService } from '@/services/ncr.service';
import type { Ncr } from '@/types';
import toast from 'react-hot-toast';

const NcrKanban = lazy(() => import('./NcrKanban').then(m => ({ default: m.NcrKanban })));

const STATUS_OPTIONS = [
  { value: 'open', label: 'Open' },
  { value: 'investigation', label: 'Investigation' },
  { value: 'corrective_action', label: 'Corrective Action' },
  { value: 'verification', label: 'Verification' },
  { value: 'closure', label: 'Closure' },
];

const RISK_OPTIONS = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
  { value: 'critical', label: 'Critical' },
];

export default function NcrList() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [view, setView] = useState<'table' | 'kanban'>('table');
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [bulkAction, setBulkAction] = useState<'delete' | 'status' | null>(null);
  const [bulkStatusTarget, setBulkStatusTarget] = useState<string>('');
  const [showStatusMenu, setShowStatusMenu] = useState(false);
  const [page, setPage] = useState(1);
  const limit = 25;
  const { filters, setFilter, clearFilters } = useFilters();

  const queryParams = {
    ...filters,
    page: String(page),
    limit: String(limit),
  };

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

  const duplicateMutation = useMutation({
    mutationFn: (id: string) => ncrService.duplicate(id),
    onSuccess: () => {
      toast.success(t('common.success'));
      queryClient.invalidateQueries({ queryKey: ['ncrs'] });
    },
    onError: () => toast.error(t('error.duplicateFailed')),
  });

  const bulkDuplicateMutation = useMutation({
    mutationFn: async (ids: string[]) => {
      await Promise.all(ids.map((id) => ncrService.duplicate(id)));
    },
    onSuccess: () => {
      toast.success(t('common.success'));
      setSelectedIds([]);
      queryClient.invalidateQueries({ queryKey: ['ncrs'] });
    },
    onError: () => toast.error(t('error.duplicateFailed')),
  });

  const bulkDeleteMutation = useMutation({
    mutationFn: async (ids: string[]) => {
      await Promise.all(ids.map((id) => ncrService.delete(id)));
    },
    onSuccess: () => {
      toast.success(t('common.deleted'));
      setSelectedIds([]);
      queryClient.invalidateQueries({ queryKey: ['ncrs'] });
    },
    onError: () => toast.error(t('error.deleteFailed')),
  });

  const bulkStatusMutation = useMutation({
    mutationFn: async ({ ids, status }: { ids: string[]; status: string }) => {
      await Promise.all(ids.map((id) => ncrService.updateStatus(id, status)));
    },
    onSuccess: () => {
      toast.success(t('common.success'));
      setSelectedIds([]);
      setBulkStatusTarget('');
      queryClient.invalidateQueries({ queryKey: ['ncrs'] });
    },
    onError: () => toast.error(t('error.updateFailed')),
  });

  const statusOptions = [
    { value: 'open', label: 'Open' },
    { value: 'investigation', label: 'Investigation' },
    { value: 'corrective_action', label: 'Corrective Action' },
    { value: 'verification', label: 'Verification' },
    { value: 'closure', label: 'Closure' },
  ];

  const handleSearch = useCallback((value: string) => {
    setFilter('search', value);
    setPage(1);
  }, [setFilter]);

  const filterFields = [
    { key: 'status', label: 'All Statuses', type: 'select' as const, options: STATUS_OPTIONS },
    { key: 'riskLevel', label: 'Risk Level', type: 'select' as const, options: RISK_OPTIONS },
    { key: 'dueDate', label: 'Due Date', type: 'date-range' as const },
  ];

  const handleFilterChange = useCallback((key: string, value: string) => {
    setFilter(key, value);
    setPage(1);
  }, [setFilter]);

  const handleFilterClear = useCallback(() => {
    clearFilters();
    setPage(1);
  }, [clearFilters]);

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
        <div className="flex items-center gap-3">
          <div className="flex bg-gray-100 dark:bg-gray-800 rounded-lg p-1">
            <button onClick={() => setView('table')} className={`p-1.5 rounded ${view === 'table' ? 'bg-white dark:bg-gray-700 shadow-sm' : ''}`}><TableIcon className="h-4 w-4" /></button>
            <button onClick={() => setView('kanban')} className={`p-1.5 rounded ${view === 'kanban' ? 'bg-white dark:bg-gray-700 shadow-sm' : ''}`}><LayoutGrid className="h-4 w-4" /></button>
          </div>
          <DataExportButton entityType="ncrs" />
          <ImportButton entityType="ncrs" onSuccess={() => queryClient.invalidateQueries({ queryKey: ['ncrs'] })} />
          <Button onClick={() => navigate('/ncrs/new')} icon={<Plus className="h-4 w-4" />}>{t('ncr.newNcr')}</Button>
        </div>
      }
    >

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
                <button onClick={() => navigate(`/ncrs/${item.id}`)} className="p-1 text-gray-400 hover:text-primary-600" title={t('common.view')}><Eye className="h-4 w-4" /></button>
                <button onClick={() => navigate(`/ncrs/${item.id}/edit`)} className="p-1 text-gray-400 hover:text-primary-600" title={t('common.edit')}><Edit className="h-4 w-4" /></button>
                <button onClick={() => { duplicateMutation.mutate(item.id); }} className="p-1 text-gray-400 hover:text-primary-600" title={t('common.copy')}><Copy className="h-4 w-4" /></button>
                <button onClick={() => setDeleteId(item.id)} className="p-1 text-gray-400 hover:text-critical-600" title={t('common.delete')}><Trash2 className="h-4 w-4" /></button>
              </div>
            )},
          ]}
          data={data?.data || []}
          keyExtractor={(item: Ncr) => item.id}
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
          onRowClick={(item: Ncr) => navigate(`/ncrs/${item.id}`)}
        />
        <Pagination currentPage={page} totalPages={Math.ceil((data?.meta?.total || 0) / limit)} total={data?.meta?.total || 0} onPageChange={setPage} />
        </>
      ) : (
        <Suspense fallback={<LoadingSpinner />}>
          <NcrKanban />
        </Suspense>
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

      <ConfirmDialog
        isOpen={bulkAction === 'status' && !!bulkStatusTarget}
        onClose={() => { setBulkAction(null); setBulkStatusTarget(''); }}
        onConfirm={() => {
          bulkStatusMutation.mutate({ ids: selectedIds, status: bulkStatusTarget });
          setBulkAction(null);
        }}
        loading={bulkStatusMutation.isPending}
        title="Change Status"
        message={`Are you sure you want to change status of ${selectedIds.length} item(s) to ${bulkStatusTarget.replace(/_/g, ' ')}?`}
      />

      <BulkActionBar
        selectedCount={selectedIds.length}
        onDelete={() => setBulkAction('delete')}
        onDuplicate={() => bulkDuplicateMutation.mutate(selectedIds)}
        onClear={() => setSelectedIds([])}
        loading={bulkDuplicateMutation.isPending || bulkDeleteMutation.isPending || bulkStatusMutation.isPending}
      >
        <div className="relative" onMouseEnter={() => setShowStatusMenu(true)} onMouseLeave={() => setShowStatusMenu(false)}>
          <button
            disabled={bulkStatusMutation.isPending}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-800 transition-colors disabled:opacity-50"
          >
            <Check className="h-4 w-4" />
            Change Status
          </button>
          {showStatusMenu && (
            <div className="absolute bottom-full left-0 mb-1 z-50 min-w-[160px] bg-white dark:bg-gray-900 rounded-lg shadow-lg border dark:border-gray-700 py-1">
              {statusOptions.map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => { setShowStatusMenu(false); setBulkStatusTarget(opt.value); setBulkAction('status'); }}
                  className="w-full px-4 py-2 text-sm text-left text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 flex items-center gap-2"
                >
                  {opt.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </BulkActionBar>
    </PageHeader>
  );
}
