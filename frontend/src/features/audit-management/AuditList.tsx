import { useState, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Plus, Eye, Edit, Copy, Trash2, AlertCircle, RefreshCw, Repeat, Check } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { DataTable } from '@/components/ui/DataTable';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { BulkActionBar } from '@/components/ui/BulkActionBar';
import { Pagination } from '@/components/ui/Pagination';
import FilterBar from '@/components/ui/FilterBar';
import { DataExportButton } from '@/components/ui/DataExportButton';
import { ImportButton } from '@/components/ui/ImportButton';

import { useFilters } from '@/hooks/useFilters';
import { auditService } from '@/services/audit.service';
import { departmentService } from '@/services/department.service';
import { siteService } from '@/services/site.service';
import type { Audit } from '@/types';

const STATUS_OPTIONS = [
  { value: 'draft', label: 'Draft' },
  { value: 'planned', label: 'Planned' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'completed', label: 'Completed' },
  { value: 'overdue', label: 'Overdue' },
  { value: 'cancelled', label: 'Cancelled' },
];

const TYPE_OPTIONS = [
  { value: 'internal', label: 'Internal' },
  { value: 'external', label: 'External' },
  { value: 'supplier', label: 'Supplier' },
  { value: 'certification', label: 'Certification' },
  { value: 'surveillance', label: 'Surveillance' },
];

const RISK_LEVEL_OPTIONS = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
  { value: 'critical', label: 'Critical' },
];

export default function AuditList() {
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
  const { filters, setFilter, clearFilters } = useFilters();

  const { data: departments } = useQuery({
    queryKey: ['departments'],
    queryFn: () => departmentService.getAll(),
  });

  const { data: sites } = useQuery({
    queryKey: ['sites'],
    queryFn: () => siteService.getAll(),
  });

  const queryParams = {
    ...filters,
    page: String(page),
    limit: String(limit),
  };

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['audits', queryParams],
    queryFn: () => auditService.getAll(queryParams),
    placeholderData: (prev) => prev,
  });

  const handleSearch = useCallback((value: string) => {
    setFilter('search', value);
    setPage(1);
  }, [setFilter]);

  const raw = data?.data;
  const items: Audit[] = Array.isArray(raw) ? raw : ((raw ?? {}) as Record<string, unknown>)?.data as Audit[] || [];
  const total: number = Array.isArray(raw) ? (data?.meta?.total ?? 0) : ((raw ?? {}) as Record<string, unknown>)?.total as number || 0;

  const departmentOptions = ((departments || []) as { id: string; name: string }[]).map((d) => ({
    value: d.id,
    label: d.name,
  }));

  const siteOptions = ((sites || []) as { id: string; name: string }[]).map((s) => ({
    value: s.id,
    label: s.name,
  }));

  const filterFields = [
    { key: 'status', label: 'All Statuses', type: 'select' as const, options: STATUS_OPTIONS },
    { key: 'auditType', label: 'All Types', type: 'select' as const, options: TYPE_OPTIONS },
    { key: 'riskLevel', label: 'Risk Level', type: 'select' as const, options: RISK_LEVEL_OPTIONS },
    { key: 'departmentId', label: 'Department', type: 'multi-select' as const, options: departmentOptions },
    { key: 'siteId', label: 'Site', type: 'multi-select' as const, options: siteOptions },
    { key: 'startDate', label: 'Date Range', type: 'date-range' as const },
  ];

  const deleteMutation = useMutation({
    mutationFn: (id: string) => auditService.delete(id),
    onSuccess: () => {
      toast.success(t('common.success'));
      queryClient.invalidateQueries({ queryKey: ['audits'] });
    },
    onError: () => toast.error(t('error.deleteFailed')),
  });

  const duplicateMutation = useMutation({
    mutationFn: (id: string) => auditService.duplicate(id),
    onSuccess: () => {
      toast.success(t('common.success'));
      queryClient.invalidateQueries({ queryKey: ['audits'] });
    },
    onError: () => toast.error(t('error.duplicateFailed')),
  });

  const recurringMutation = useMutation({
    mutationFn: () => auditService.generateRecurring(),
    onSuccess: (result) => {
      const count = Array.isArray(result) ? result.length : 0;
      toast.success(`Generated ${count} recurring audit(s)`);
      queryClient.invalidateQueries({ queryKey: ['audits'] });
    },
    onError: () => toast.error('Failed to generate recurring audits'),
  });

  const bulkDuplicateMutation = useMutation({
    mutationFn: async (ids: string[]) => {
      await Promise.all(ids.map((id) => auditService.duplicate(id)));
    },
    onSuccess: () => {
      toast.success(t('common.success'));
      setSelectedIds([]);
      queryClient.invalidateQueries({ queryKey: ['audits'] });
    },
    onError: () => toast.error(t('error.duplicateFailed')),
  });

  const bulkDeleteMutation = useMutation({
    mutationFn: async (ids: string[]) => {
      await Promise.all(ids.map((id) => auditService.delete(id)));
    },
    onSuccess: () => {
      toast.success(t('common.deleted'));
      setSelectedIds([]);
      queryClient.invalidateQueries({ queryKey: ['audits'] });
    },
    onError: () => toast.error(t('error.deleteFailed')),
  });

  const bulkStatusMutation = useMutation({
    mutationFn: async ({ ids, status }: { ids: string[]; status: string }) => {
      await Promise.all(ids.map((id) => auditService.updateStatus(id, status)));
    },
    onSuccess: () => {
      toast.success(t('common.success'));
      setSelectedIds([]);
      setBulkStatusTarget('');
      queryClient.invalidateQueries({ queryKey: ['audits'] });
    },
    onError: () => toast.error(t('error.updateFailed')),
  });

  const statusOptions = [
    { value: 'draft', label: 'Draft' },
    { value: 'planned', label: 'Planned' },
    { value: 'in_progress', label: 'In Progress' },
    { value: 'completed', label: 'Completed' },
    { value: 'overdue', label: 'Overdue' },
    { value: 'cancelled', label: 'Cancelled' },
  ];

  const handleFilterChange = useCallback((key: string, value: string) => {
    setFilter(key, value);
    setPage(1);
  }, [setFilter]);

  const handleFilterClear = useCallback(() => {
    clearFilters();
    setPage(1);
  }, [clearFilters]);

  return (
    <PageHeader
      actions={
        <div className="flex items-center gap-2">
          <DataExportButton entityType="audits" />
          <ImportButton entityType="audits" onSuccess={() => queryClient.invalidateQueries({ queryKey: ['audits'] })} />
          <Button
            variant="outline"
            onClick={() => recurringMutation.mutate()}
            loading={recurringMutation.isPending}
            icon={<Repeat className="h-4 w-4" />}
          >
            Generate Recurring
          </Button>
          <Button onClick={() => navigate('/audits/new')} icon={<Plus className="h-4 w-4" />}>
            {t('auditManagement.newAudit')}
          </Button>
        </div>
      }
    >

      {isError ? (
        <div className="flex flex-col items-center justify-center py-16 gap-3 text-gray-400 dark:text-gray-500">
          <AlertCircle className="h-10 w-10" />
          <p className="text-sm">{t('common.errorOccurred')}</p>
          <button onClick={() => refetch()} className="flex items-center gap-1.5 text-xs text-primary-600 dark:text-primary-400 hover:underline">
            <RefreshCw className="h-3.5 w-3.5" /> {t('common.retry')}
          </button>
        </div>
      ) : (
      <>
      <DataTable
        columns={[
          {
            key: 'auditNumber',
            header: t('auditManagement.auditReference'),
            sortable: true,
            render: (item: Audit) => item.auditNumber,
          },
          { key: 'title', header: t('common.title'), sortable: true },
          {
            key: 'type',
            header: t('common.type'),
            render: (item: Audit) => <Badge variant="info">{t(`audit.type.${item.auditType || item.type}`)}</Badge>,
          },
          {
            key: 'status',
            header: t('common.status'),
            render: (item: Audit) => <StatusBadge status={item.status} type="audit" />,
          },
          {
            key: 'department',
            header: t('auditManagement.department'),
            render: (item: Audit) => {
              if (typeof item.department === 'string') return item.department;
              return item.department?.name || '-';
            },
          },
          {
            key: 'startDate',
            header: t('auditManagement.startDate'),
            render: (item: Audit) => item.startDate,
          },
          {
            key: 'leadAuditor',
            header: t('auditManagement.leadAuditor'),
            render: (item: Audit) => {
              if (!item.leadAuditor) return '-';
              return item.leadAuditor.fullName || [item.leadAuditor.firstName, item.leadAuditor.lastName].filter(Boolean).join(' ') || '-';
            },
          },
          {
            key: 'actions',
            header: t('common.actions'),
            render: (item: Audit) => (
              <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                <button onClick={() => navigate(`/audits/${item.auditNumber}`)} className="p-1 text-gray-400 hover:text-primary-600" title={t('common.view')}>
                  <Eye className="h-4 w-4" />
                </button>
                <button onClick={() => navigate(`/audits/${item.auditNumber}/edit`)} className="p-1 text-gray-400 hover:text-primary-600" title={t('common.edit')}>
                  <Edit className="h-4 w-4" />
                </button>
                <button onClick={() => { duplicateMutation.mutate(item.id); }} className="p-1 text-gray-400 hover:text-primary-600" title={t('common.copy')}>
                  <Copy className="h-4 w-4" />
                </button>
                <button onClick={() => setDeleteId(item.id)} className="p-1 text-gray-400 hover:text-critical-600" title={t('common.delete')}>
                  <Trash2 className="h-4 w-4" />
                </button>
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
        onRowClick={(item) => navigate(`/audits/${item.auditNumber}`)}
      />
      <Pagination currentPage={page} totalPages={Math.ceil(total / limit)} total={total} onPageChange={setPage} />
      </>
      )}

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
