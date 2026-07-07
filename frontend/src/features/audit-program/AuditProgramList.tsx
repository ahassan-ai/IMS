import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import {
  Plus, Edit, Copy, Trash2, AlertCircle, RefreshCw,
  Calendar, Building2, User, Loader2,
} from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { DataTable } from '@/components/ui/DataTable';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { BulkActionBar } from '@/components/ui/BulkActionBar';
import { Pagination } from '@/components/ui/Pagination';
import FilterBar from '@/components/ui/FilterBar';
import { useFilters } from '@/hooks/useFilters';

import { auditProgramService } from '@/services/audit-program.service';
import { departmentService } from '@/services/department.service';
import type { AuditProgram, Department, User as AppUser } from '@/types';

function getStatusBadgeVariant(status: string): 'info' | 'success' | 'warning' | 'default' {
  switch (status) {
    case 'active': return 'success';
    case 'draft': return 'warning';
    case 'completed': return 'info';
    default: return 'default';
  }
}

export default function AuditProgramList() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [bulkAction, setBulkAction] = useState<'delete' | null>(null);
  const [generatingId, setGeneratingId] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const limit = 25;
  const { filters, setFilter, clearFilters } = useFilters();

  const { data: departments } = useQuery({
    queryKey: ['departments'],
    queryFn: () => departmentService.getAll(),
  });

  const queryParams = {
    ...filters,
    page: String(page),
    limit: String(limit),
  };

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['audit-programs', queryParams],
    queryFn: () => auditProgramService.getAll(queryParams),
    placeholderData: (prev) => prev,
  });

  const items: AuditProgram[] = data?.data || [];
  const total = data?.meta?.total || 0;

  const departmentOptions = ((departments || []) as Department[]).map((d: Department) => ({
    value: d.id,
    label: d.name,
  }));

  const yearValues = [...new Set(items.map((p: AuditProgram) => p.year))] as number[];
  const years = yearValues.sort((a, b) => b - a);

  const filterFields: import('@/components/ui/FilterBar').FilterField[] = [
    {
      key: 'year', label: 'All Years', type: 'select' as const,
      options: years.map((y) => ({ value: String(y), label: String(y) })),
    },
    {
      key: 'status', label: 'All Statuses', type: 'select',
      options: [
        { value: 'draft', label: 'Draft' },
        { value: 'active', label: 'Active' },
        { value: 'completed', label: 'Completed' },
      ],
    },
    {
      key: 'departmentId', label: 'All Departments', type: 'multi-select',
      options: departmentOptions,
    },
  ];

  const handleError = (err: unknown, fallback: string) => {
    const axiosErr = err as { response?: { data?: { message?: string } }; serverMessage?: string };
    toast.error(axiosErr?.response?.data?.message || axiosErr?.serverMessage || fallback);
  };

  const deleteMutation = useMutation({
    mutationFn: (id: string) => auditProgramService.delete(id),
    onSuccess: () => {
      toast.success(t('common.success'));
      queryClient.invalidateQueries({ queryKey: ['audit-programs'] });
    },
    onError: (err) => handleError(err, t('error.deleteFailed')),
  });

  const duplicateMutation = useMutation({
    mutationFn: (id: string) => auditProgramService.duplicate(id),
    onSuccess: () => {
      toast.success(t('common.success'));
      queryClient.invalidateQueries({ queryKey: ['audit-programs'] });
    },
    onError: (err) => handleError(err, t('error.duplicateFailed')),
  });

  const bulkDuplicateMutation = useMutation({
    mutationFn: async (ids: string[]) => {
      await Promise.all(ids.map((id) => auditProgramService.duplicate(id)));
    },
    onSuccess: () => {
      toast.success(t('common.success'));
      setSelectedIds([]);
      queryClient.invalidateQueries({ queryKey: ['auditPrograms'] });
    },
    onError: (err) => handleError(err, t('error.duplicateFailed')),
  });

  const bulkDeleteMutation = useMutation({
    mutationFn: async (ids: string[]) => {
      await Promise.all(ids.map((id) => auditProgramService.delete(id)));
    },
    onSuccess: () => {
      toast.success(t('common.deleted'));
      setSelectedIds([]);
      queryClient.invalidateQueries({ queryKey: ['auditPrograms'] });
    },
    onError: (err) => handleError(err, t('error.deleteFailed')),
  });

  const generateSchedule = async (id: string) => {
    setGeneratingId(id);
    try {
      await auditProgramService.generateSchedule(id);
      toast.success(t('common.success'));
      queryClient.invalidateQueries({ queryKey: ['audit-programs'] });
    } catch (err) {
      handleError(err, t('error.serverError'));
    } finally {
      setGeneratingId(null);
    }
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
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => navigate('/audit-programs/schedule')}>
            <Calendar className="h-4 w-4 mr-1.5" /> {t('auditProgram.scheduleView')}
          </Button>
          <Button variant="outline" onClick={() => navigate('/audit-programs/matrix')}>
            <Building2 className="h-4 w-4 mr-1.5" /> {t('auditProgram.matrixView')}
          </Button>
          <Button onClick={() => navigate('/audit-programs/new')} icon={<Plus className="h-4 w-4" />}>
            {t('auditProgram.newProgram')}
          </Button>
        </div>
      }
    >

      {isError ? (
        <div className="flex flex-col items-center justify-center py-20 gap-3 text-gray-400 dark:text-gray-500">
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
            key: 'name',
            header: t('auditProgram.programName'),
            sortable: true,
            render: (item: AuditProgram) => (
              <div>
                <div className="font-medium text-gray-900 dark:text-gray-100">{item.name}</div>
                {item.description && (
                  <div className="text-xs text-gray-400 truncate max-w-[250px]">
                    {item.description.length > 80 ? item.description.substring(0, 80) + '...' : item.description}
                  </div>
                )}
              </div>
            ),
          },
          { key: 'year', header: t('auditProgram.year'), sortable: true },
          {
            key: 'departments',
            header: t('auditProgram.departments'),
            render: (item: AuditProgram) => {
              const depts = item.programDepartments?.map((pd) => pd.department?.name).filter(Boolean) as string[];
              return depts?.length ? (
                <div className="flex flex-wrap gap-1">
                  {depts.slice(0, 3).map((d: string) => (
                    <Badge key={d} variant="default">{d}</Badge>
                  ))}
                  {depts.length > 3 && <span className="text-xs text-gray-400">+{depts.length - 3}</span>}
                </div>
              ) : '-';
            },
          },
          {
            key: 'schedules',
            header: t('auditProgram.auditCount'),
            render: (item: AuditProgram) => (
              <span className="text-gray-700 dark:text-gray-300">{item.schedules?.length || 0}</span>
            ),
          },
          {
            key: 'status',
            header: t('common.status'),
            render: (item: AuditProgram) => (
              <StatusBadge status={item.status} type="audit_program" />
            ),
          },
          {
            key: 'createdBy',
            header: t('common.createdBy'),
            render: (item: AuditProgram) => {
              const user = item.createdBy;
              if (!user) return '-';
              const name = [user.firstName, user.lastName].filter(Boolean).join(' ') || user.email || '';
              return (
                <div className="flex items-center gap-1.5 text-sm text-gray-600 dark:text-gray-400">
                  <User className="h-3.5 w-3.5" /> {name}
                </div>
              );
            },
          },
          {
            key: 'actions',
            header: t('common.actions'),
            render: (item: AuditProgram) => (
              <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                <button
                  onClick={() => generateSchedule(item.id)}
                  className="p-1 text-gray-400 hover:text-primary-600"
                  title="Generate Schedule"
                  disabled={generatingId === item.id}
                >
                  {generatingId === item.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Calendar className="h-4 w-4" />}
                </button>
                <button
                  onClick={() => navigate(`/audit-programs/${item.id}/edit`)}
                  className="p-1 text-gray-400 hover:text-primary-600"
                  title={t('common.edit')}
                >
                  <Edit className="h-4 w-4" />
                </button>
                <button
                  onClick={() => { duplicateMutation.mutate(item.id); }}
                  className="p-1 text-gray-400 hover:text-primary-600"
                  title={t('common.copy')}
                >
                  <Copy className="h-4 w-4" />
                </button>
                <button
                  onClick={() => setDeleteId(item.id)}
                  className="p-1 text-gray-400 hover:text-critical-600"
                  title={t('common.delete')}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ),
          },
        ]}
        data={items}
        keyExtractor={(item: AuditProgram) => item.id}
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
        onRowClick={(item: AuditProgram) => navigate(`/audit-programs/${item.id}/edit`)}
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
