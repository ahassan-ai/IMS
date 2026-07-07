import { useState, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Plus, Edit, Trash2, AlertCircle, RefreshCw, ShieldCheck, AlertTriangle, Clock, CalendarX, Paperclip, Copy, Check } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { DataTable } from '@/components/ui/DataTable';
import { Pagination } from '@/components/ui/Pagination';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { BulkActionBar } from '@/components/ui/BulkActionBar';
import FilterBar, { type FilterField } from '@/components/ui/FilterBar';
import { DataExportButton } from '@/components/ui/DataExportButton';
import { ImportButton } from '@/components/ui/ImportButton';

import { useFilters } from '@/hooks/useFilters';
import { certificateService } from '@/services/certificate.service';
import type { OrganizationCertificate } from '@/services/certificate.service';

const statusBadge: Record<string, { variant: 'success' | 'warning' | 'danger' | 'default'; labelKey: string }> = {
  active: { variant: 'success', labelKey: 'certificate.status.active' },
  expired: { variant: 'danger', labelKey: 'certificate.status.expired' },
  suspended: { variant: 'warning', labelKey: 'certificate.status.suspended' },
  withdrawn: { variant: 'default', labelKey: 'certificate.status.withdrawn' },
};

function remainingDaysColor(days: number | null | undefined): string {
  if (days == null) return 'text-gray-400';
  if (days < 0) return 'text-red-600 font-semibold';
  if (days <= 30) return 'text-orange-600 font-semibold';
  if (days <= 90) return 'text-amber-600';
  return 'text-green-600';
}

function formatDays(t: (key: string, opts?: Record<string, unknown>) => string, days: number | null | undefined): string {
  if (days == null) return '-';
  if (days < 0) return t('certificate.expiredAgo', { days: Math.abs(days) });
  return t('certificate.remainingDays', { days });
}

export default function CertificateList() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [bulkAction, setBulkAction] = useState<'delete' | 'status' | null>(null);
  const [bulkStatusTarget, setBulkStatusTarget] = useState<string>('');
  const [showStatusMenu, setShowStatusMenu] = useState(false);
  const { filters, setFilter, clearFilters } = useFilters();
  const [page, setPage] = useState(1);

  const queryParams = useMemo(() => {
    const params: Record<string, string> = { page: String(page), limit: '10' };
    if (filters.search) params.search = filters.search;
    if (filters.status) params.status = filters.status;
    if (filters.issuingBody) params.issuingBody = filters.issuingBody;
    return params;
  }, [page, filters]);

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['certificates', queryParams],
    queryFn: () => certificateService.getAll(queryParams),
    staleTime: 30_000,
  });

  const { data: stats } = useQuery({
    queryKey: ['certificates-stats'],
    queryFn: () => certificateService.getStats(),
    staleTime: 60_000,
    refetchInterval: 30000,
  });

  const items = data?.data ?? [];
  const total = data?.meta?.total ?? 0;
  const totalPages = data?.meta?.totalPages ?? 1;

  const statCards = useMemo(() => [
    { label: t('certificate.stats.total'), value: stats?.total ?? 0, icon: ShieldCheck, color: 'text-blue-600', bg: 'bg-blue-50 dark:bg-blue-900/20' },
    { label: t('certificate.stats.active'), value: stats?.active ?? 0, icon: ShieldCheck, color: 'text-green-600', bg: 'bg-green-50 dark:bg-green-900/20' },
    { label: t('certificate.stats.expired'), value: stats?.expired ?? 0, icon: CalendarX, color: 'text-red-600', bg: 'bg-red-50 dark:bg-red-900/20' },
    { label: t('certificate.stats.expiringSoon', { days: 30 }), value: stats?.expiringSoon ?? 0, icon: AlertTriangle, color: 'text-orange-600', bg: 'bg-orange-50 dark:bg-orange-900/20' },
    { label: t('certificate.stats.avgRemaining'), value: stats?.avgRemainingDays != null ? t('certificate.remainingDays', { days: stats.avgRemainingDays }) : '-', icon: Clock, color: 'text-purple-600', bg: 'bg-purple-50 dark:bg-purple-900/20' },
    { label: t('certificate.stats.withoutExpiry'), value: stats?.withoutExpiry ?? 0, icon: AlertCircle, color: 'text-gray-600', bg: 'bg-gray-50 dark:bg-gray-800' },
  ], [stats, t]);

  const filterFields: FilterField[] = [
    {
      key: 'status', label: 'All Statuses', type: 'select',
      options: [
        { value: 'active', label: t('certificate.status.active') },
        { value: 'expired', label: t('certificate.status.expired') },
        { value: 'suspended', label: t('certificate.status.suspended') },
        { value: 'withdrawn', label: t('certificate.status.withdrawn') },
      ],
    },
  ];

  const deleteMutation = useMutation({
    mutationFn: (id: string) => certificateService.delete(id),
    onSuccess: () => { toast.success(t('common.success')); queryClient.invalidateQueries({ queryKey: ['certificates'] }); queryClient.invalidateQueries({ queryKey: ['certificates-stats'] }); },
    onError: () => toast.error(t('error.deleteFailed')),
  });

  const duplicateMutation = useMutation({
    mutationFn: (id: string) => certificateService.duplicate(id),
    onSuccess: () => { toast.success(t('common.success')); queryClient.invalidateQueries({ queryKey: ['certificates'] }); queryClient.invalidateQueries({ queryKey: ['certificates-stats'] }); },
    onError: () => toast.error(t('error.duplicateFailed')),
  });

  const bulkDuplicateMutation = useMutation({
    mutationFn: async (ids: string[]) => {
      const results = await Promise.allSettled(ids.map((id) => certificateService.duplicate(id)));
      const failed = results.filter((r) => r.status === 'rejected');
      if (failed.length > 0) {
        const notFound = failed.filter((r) => (r as PromiseRejectedResult).reason?.response?.status === 404).length;
        const otherErrors = failed.length - notFound;
        const messages: string[] = [];
        if (notFound > 0) messages.push(t('error.duplicateNotFound', { count: notFound }));
        if (otherErrors > 0) messages.push(t('error.duplicateOther', { count: otherErrors }));
        throw new Error(messages.join('. ') || t('error.duplicateFailed'));
      }
    },
    onSuccess: () => {
      toast.success(t('common.success'));
      setSelectedIds([]);
      queryClient.invalidateQueries({ queryKey: ['certificates'] });
      queryClient.invalidateQueries({ queryKey: ['certificates-stats'] });
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const bulkDeleteMutation = useMutation({
    mutationFn: async (ids: string[]) => {
      await Promise.all(ids.map((id) => certificateService.delete(id)));
    },
    onSuccess: () => {
      toast.success(t('common.deleted'));
      setSelectedIds([]);
      queryClient.invalidateQueries({ queryKey: ['certificates'] });
      queryClient.invalidateQueries({ queryKey: ['certificates-stats'] });
    },
    onError: () => toast.error(t('error.deleteFailed')),
  });

  const bulkStatusMutation = useMutation({
    mutationFn: async ({ ids, status }: { ids: string[]; status: string }) => {
      await certificateService.bulkUpdateStatus(ids, status);
    },
    onSuccess: () => {
      toast.success(t('common.success'));
      setSelectedIds([]);
      setBulkStatusTarget('');
      queryClient.invalidateQueries({ queryKey: ['certificates'] });
      queryClient.invalidateQueries({ queryKey: ['certificates-stats'] });
    },
    onError: () => toast.error(t('error.updateFailed')),
  });

  const statusOptions = [
    { value: 'active', label: t('certificate.status.active') },
    { value: 'expired', label: t('certificate.status.expired') },
    { value: 'suspended', label: t('certificate.status.suspended') },
    { value: 'withdrawn', label: t('certificate.status.withdrawn') },
  ];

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
          <DataExportButton entityType="organization_certificates" filters={filters} />
          <ImportButton entityType="organization_certificates" onSuccess={() => { queryClient.invalidateQueries({ queryKey: ['certificates'] }); queryClient.invalidateQueries({ queryKey: ['certificates-stats'] }); }} />
          <Button onClick={() => navigate('/certificates/new')} icon={<Plus className="h-4 w-4" />}>{t('certificate.newCertificate')}</Button>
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
          {stats && (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-6">
              {statCards.map((card) => {
                const Icon = card.icon;
                return (
                  <Card key={card.label} className={`${card.bg} border-0 p-4`}>
                    <div className="flex items-center gap-3">
                      <div className={`${card.color}`}><Icon className="h-5 w-5" /></div>
                      <div>
                        <p className="text-xs text-gray-500 dark:text-gray-400">{card.label}</p>
                        <p className={`text-lg font-bold ${card.color}`}>{card.value}</p>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
          <DataTable
            columns={[
              { key: 'certificateNumber', header: t('certificate.certificateNumber'), sortable: true },
              { key: 'issuingBody', header: t('certificate.issuingBody'), sortable: true },
              {
                key: 'standard', header: t('certificate.standard'),
                render: (item: OrganizationCertificate) => item.standard ? `${item.standard.code} - ${item.standard.name}` : '-',
              },
              { key: 'issueDate', header: t('certificate.issueDate'), sortable: true },
              {
                key: 'expiryDate', header: t('certificate.expiryDate'),
                render: (item: OrganizationCertificate) => item.expiryDate || '-',
              },
              {
                key: 'attachmentUrl', header: t('certificate.attachment'),
                render: (item: OrganizationCertificate) => item.attachmentUrl ? (
                  <a href={item.attachmentUrl} target="_blank" rel="noopener noreferrer"
                     onClick={(e) => e.stopPropagation()}
                     className="inline-flex items-center gap-1 text-primary-600 hover:underline text-sm">
                    <Paperclip className="h-3.5 w-3.5" />{t('certificate.viewFile')}
                  </a>
                ) : <span className="text-gray-300">-</span>,
              },
              {
                key: 'remainingDays', header: t('certificate.remaining'),
                render: (item: OrganizationCertificate) => (
                  <span className={remainingDaysColor(item.remainingDays)}>
                    {formatDays(t, item.remainingDays)}
                  </span>
                ),
              },
              {
                key: 'validityDays', header: t('certificate.validity'),
                render: (item: OrganizationCertificate) => item.validityDays != null ? t('certificate.durationDays', { days: item.validityDays }) : '-',
              },
              {
                key: 'status', header: t('common.status'),
                render: (item: OrganizationCertificate) => {
                  const cfg = statusBadge[item.status] || statusBadge.active;
                  return <Badge variant={cfg.variant}>{t(cfg.labelKey)}</Badge>;
                },
              },
              {
                key: 'actions', header: 'Actions', width: '80px',
                render: (item: OrganizationCertificate) => (
                  <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                    <button onClick={() => navigate(`/certificates/${item.id}/edit`)} className="p-1.5 rounded-lg text-gray-400 hover:text-primary-600" title={t('common.edit')}><Edit className="h-4 w-4" /></button>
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
            onRowClick={(item) => navigate(`/certificates/${item.id}/edit`)}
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

      <ConfirmDialog
        isOpen={bulkAction === 'status' && !!bulkStatusTarget}
        onClose={() => { setBulkAction(null); setBulkStatusTarget(''); }}
        onConfirm={() => {
          bulkStatusMutation.mutate({ ids: selectedIds, status: bulkStatusTarget });
          setBulkAction(null);
        }}
        loading={bulkStatusMutation.isPending}
        title={t('certificate.bulkStatusTitle')}
        message={t('certificate.bulkStatusMessage', { status: t(`certificate.status.${bulkStatusTarget}`), count: selectedIds.length })}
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
            {t('certificate.changeStatus')}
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
