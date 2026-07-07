import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Eye, Edit, Copy, Trash2, Check } from 'lucide-react';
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

import type { Asset } from '@/types';
import toast from 'react-hot-toast';
import { assetManagementService } from '@/services/asset-management.service';

const statusColors: Record<string, 'danger' | 'warning' | 'info' | 'success' | 'default'> = {
  active: 'success',
  inactive: 'default',
  under_maintenance: 'warning',
  retired: 'info',
  lost: 'danger',
};

export default function AssetList() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [bulkAction, setBulkAction] = useState<'delete' | 'status' | null>(null);
  const [bulkStatusTarget, setBulkStatusTarget] = useState<string>('');
  const [showStatusMenu, setShowStatusMenu] = useState(false);
  const [page, setPage] = useState(1);
  const limit = 25;

  const queryParams = { page: String(page), limit: String(limit) };

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['assets', queryParams],
    queryFn: () => assetManagementService.getAssets(queryParams),
    placeholderData: (prev) => prev,
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => assetManagementService.deleteAsset(id),
    onSuccess: () => {
      toast.success(t('common.deleted'));
      queryClient.invalidateQueries({ queryKey: ['assets'] });
    },
    onError: () => toast.error(t('common.error')),
  });

  const duplicateMutation = useMutation({
    mutationFn: (id: string) => assetManagementService.duplicateAsset(id),
    onSuccess: () => {
      toast.success(t('common.success'));
      queryClient.invalidateQueries({ queryKey: ['assets'] });
    },
    onError: () => toast.error(t('error.duplicateFailed')),
  });

  const bulkDeleteMutation = useMutation({
    mutationFn: async (ids: string[]) => {
      await Promise.all(ids.map((id) => assetManagementService.deleteAsset(id)));
    },
    onSuccess: () => {
      toast.success(t('common.deleted'));
      setSelectedIds([]);
      queryClient.invalidateQueries({ queryKey: ['assets'] });
    },
    onError: () => toast.error(t('error.deleteFailed')),
  });

  const bulkDuplicateMutation = useMutation({
    mutationFn: async (ids: string[]) => {
      await Promise.all(ids.map((id) => assetManagementService.duplicateAsset(id)));
    },
    onSuccess: () => {
      toast.success(t('common.success'));
      setSelectedIds([]);
      queryClient.invalidateQueries({ queryKey: ['assets'] });
    },
    onError: () => toast.error(t('error.duplicateFailed')),
  });

  const bulkStatusMutation = useMutation({
    mutationFn: async ({ ids, status }: { ids: string[]; status: string }) => {
      await Promise.all(ids.map((id) => assetManagementService.updateAsset(id, { status } as any)));
    },
    onSuccess: () => {
      toast.success(t('common.success'));
      setSelectedIds([]);
      setBulkStatusTarget('');
      queryClient.invalidateQueries({ queryKey: ['assets'] });
    },
    onError: () => toast.error(t('error.updateFailed')),
  });

  const statusOptions = [
    { value: 'active', label: 'Active' },
    { value: 'inactive', label: 'Inactive' },
    { value: 'under_maintenance', label: 'Under Maintenance' },
    { value: 'retired', label: 'Retired' },
    { value: 'lost', label: 'Lost' },
  ];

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
          <DataExportButton entityType="assets" />
          <ImportButton entityType="assets" onSuccess={() => queryClient.invalidateQueries({ queryKey: ['assets'] })} />
          <Button onClick={() => navigate('/asset-management/new')} icon={<Plus className="h-4 w-4" />}>{t('assetManagement.newAsset')}</Button>
        </div>
      }
    >
      <DataTable
        columns={[
          { key: 'assetNumber', header: t('assetManagement.assetNumber'), sortable: true },
          { key: 'name', header: t('common.name'), sortable: true },
          { key: 'category', header: t('assetManagement.category'), sortable: true, render: (item: Asset) => item.category ? <Badge variant="info">{item.category}</Badge> : '-' },
          { key: 'location', header: t('assetManagement.location'), render: (item: Asset) => item.location || '-' },
          { key: 'status', header: t('common.status'), render: (item: Asset) => <StatusBadge status={item.status} type="asset" /> },
          { key: 'nextCalibrationDue', header: t('assetManagement.nextCalibrationDue'), render: (item: Asset) => item.nextCalibrationDue ? new Date(item.nextCalibrationDue).toLocaleDateString() : '-' },
          { key: 'actions', header: t('common.actions'), render: (item: Asset) => (
            <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
              <button onClick={() => navigate(`/asset-management/${item.id}`)} className="p-1 text-gray-400 hover:text-primary-600" title={t('common.view')}><Eye className="h-4 w-4" /></button>
              <button onClick={() => navigate(`/asset-management/${item.id}/edit`)} className="p-1 text-gray-400 hover:text-primary-600" title={t('common.edit')}><Edit className="h-4 w-4" /></button>
              <button onClick={() => duplicateMutation.mutate(item.id)} className="p-1 text-gray-400 hover:text-primary-600" title={t('common.copy')}><Copy className="h-4 w-4" /></button>
              <button onClick={() => setDeleteId(item.id)} className="p-1 text-gray-400 hover:text-critical-600" title={t('common.delete')}><Trash2 className="h-4 w-4" /></button>
            </div>
          )},
        ]}
        data={data?.data || []}
        keyExtractor={(item: Asset) => item.id}
        searchable
        loading={isLoading}
        selectable
        selectedIds={selectedIds}
        onSelectionChange={setSelectedIds}
        onRowClick={(item: Asset) => navigate(`/asset-management/${item.id}`)}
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
