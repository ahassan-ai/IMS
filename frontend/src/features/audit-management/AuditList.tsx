import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Plus, Eye, Edit, Trash2, AlertCircle, RefreshCw } from 'lucide-react';
import { DataTable } from '@/components/ui/DataTable';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Pagination } from '@/components/ui/Pagination';
import FilterBar from '@/components/ui/FilterBar';
import { auditService } from '@/services/audit.service';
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

export default function AuditList() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [filters, setFilters] = useState<Record<string, string>>({});
  const [page, setPage] = useState(1);
  const limit = 25;

  const queryParams = { ...filters, page: String(page), limit: String(limit) };

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['audits', queryParams],
    queryFn: () => auditService.getAll(queryParams),
    placeholderData: (prev) => prev,
  });

  const items = data?.data || [];
  const total = data?.total || 0;

  const filterFields = [
    {
      key: 'status', label: 'All Statuses', type: 'select' as const, options: STATUS_OPTIONS,
    },
    {
      key: 'auditType', label: 'All Types', type: 'select' as const, options: TYPE_OPTIONS,
    },
    {
      key: 'departmentId', label: 'All Departments', type: 'select' as const, options: [],
    },
    {
      key: 'siteId', label: 'All Sites', type: 'select' as const, options: [],
    },
  ];

  const deleteMutation = useMutation({
    mutationFn: (id: string) => auditService.delete(id),
    onSuccess: () => {
      toast.success(t('common.success'));
      queryClient.invalidateQueries({ queryKey: ['audits'] });
    },
    onError: () => toast.error(t('error.deleteFailed')),
  });

  const handleFilterChange = useCallback((key: string, value: string) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setPage(1);
  }, []);

  const handleFilterClear = useCallback(() => {
    setFilters({});
    setPage(1);
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">{t('auditManagement.title')}</h1>
          <p className="text-sm text-gray-400 mt-0.5">{t('auditManagement.subtitle')}</p>
        </div>
        <Button onClick={() => navigate('/audits/new')} icon={<Plus className="h-4 w-4" />}>
          {t('auditManagement.newAudit')}
        </Button>
      </div>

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
            render: (item: Audit) => item.auditNumber || item.reference,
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
              const la = item.leadAuditor as any;
              return la.fullName || [la.firstName, la.lastName].filter(Boolean).join(' ') || '-';
            },
          },
          {
            key: 'actions',
            header: t('common.actions'),
            render: (item: Audit) => (
              <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                <button onClick={() => navigate(`/audits/${item.auditNumber}`)} className="p-1 text-gray-400 hover:text-primary-600">
                  <Eye className="h-4 w-4" />
                </button>
                <button onClick={() => navigate(`/audits/${item.auditNumber}/edit`)} className="p-1 text-gray-400 hover:text-primary-600">
                  <Edit className="h-4 w-4" />
                </button>
                <button onClick={() => setDeleteId(item.id)} className="p-1 text-gray-400 hover:text-critical-600">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ),
          },
        ]}
        data={items}
        keyExtractor={(item) => item.id}
        loading={isLoading}
        searchable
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
    </div>
  );
}
