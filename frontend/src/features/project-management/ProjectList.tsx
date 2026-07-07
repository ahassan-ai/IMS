import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Plus, Edit, Trash2, AlertCircle, RefreshCw, Copy } from 'lucide-react';
import { format, differenceInDays, parseISO } from 'date-fns';
import { PageHeader } from '@/components/layout/PageHeader';
import { DataTable } from '@/components/ui/DataTable';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { BulkActionBar } from '@/components/ui/BulkActionBar';
import { Pagination } from '@/components/ui/Pagination';
import FilterBar, { type FilterField } from '@/components/ui/FilterBar';
import { DataExportButton } from '@/components/ui/DataExportButton';
import { ImportButton } from '@/components/ui/ImportButton';

import { useFilters } from '@/hooks/useFilters';
import { projectService, type Project } from '@/services/project.service';
import { siteService } from '@/services/site.service';
import { departmentService } from '@/services/department.service';
import type { Site } from '@/types';
import type { Department } from '@/types';

export default function ProjectList() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [bulkAction, setBulkAction] = useState<'delete' | null>(null);
  const [page, setPage] = useState(1);
  const limit = 25;
  const { filters, setFilter, clearFilters } = useFilters();

  const queryParams = {
    ...filters,
    page: String(page),
    limit: String(limit),
  };

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['projects', queryParams],
    queryFn: () => projectService.getAll(queryParams),
    placeholderData: (prev) => prev,
  });

  const { data: sitesData } = useQuery({ queryKey: ['sites'], queryFn: () => siteService.getAll() });
  const { data: deptsData } = useQuery({ queryKey: ['departments'], queryFn: () => departmentService.getAll() });

  const items: Project[] = data?.data || [];
  const total = data?.meta?.total || 0;
  const sites: Site[] = Array.isArray(sitesData) ? sitesData : [];
  const departments: Department[] = Array.isArray(deptsData) ? deptsData : [];

  const filterFields: FilterField[] = [
    {
      key: 'status', label: 'All Statuses', type: 'select',
      options: [
        { value: 'active', label: 'Active' },
        { value: 'inactive', label: 'Inactive' },
        { value: 'on_hold', label: 'On Hold' },
        { value: 'completed', label: 'Completed' },
        { value: 'cancelled', label: 'Cancelled' },
      ],
    },
    {
      key: 'siteId', label: 'All Sites', type: 'select',
      options: sites.map((s: Site) => ({ value: s.id, label: s.name })),
    },
    {
      key: 'departmentId', label: 'All Departments', type: 'select',
      options: departments.map((d: Department) => ({ value: d.id, label: d.name })),
    },
  ];

  const deleteMutation = useMutation({
    mutationFn: (id: string) => projectService.delete(id),
    onSuccess: () => { toast.success(t('common.success')); queryClient.invalidateQueries({ queryKey: ['projects'] }); },
    onError: () => toast.error(t('error.deleteFailed')),
  });

  const duplicateMutation = useMutation({
    mutationFn: (id: string) => projectService.duplicate(id),
    onSuccess: () => { toast.success(t('common.success')); queryClient.invalidateQueries({ queryKey: ['projects'] }); },
    onError: () => toast.error(t('error.deleteFailed')),
  });

  const bulkDuplicateMutation = useMutation({
    mutationFn: async (ids: string[]) => {
      await Promise.all(ids.map((id) => projectService.duplicate(id)));
    },
    onSuccess: () => {
      toast.success(t('common.success'));
      setSelectedIds([]);
      queryClient.invalidateQueries({ queryKey: ['projects'] });
    },
    onError: () => toast.error(t('error.duplicateFailed')),
  });

  const bulkDeleteMutation = useMutation({
    mutationFn: async (ids: string[]) => {
      await Promise.all(ids.map((id) => projectService.delete(id)));
    },
    onSuccess: () => {
      toast.success(t('common.deleted'));
      setSelectedIds([]);
      queryClient.invalidateQueries({ queryKey: ['projects'] });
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

  return (
    <PageHeader
      actions={
        <div className="flex items-center gap-2">
          <DataExportButton entityType="projects" />
          <ImportButton entityType="projects" onSuccess={() => queryClient.invalidateQueries({ queryKey: ['projects'] })} />
          <Button onClick={() => navigate('/projects/new')} icon={<Plus className="h-4 w-4" />}>{t('project.newProject')}</Button>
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
            { key: 'code', header: 'Code', sortable: true },
            { key: 'name', header: 'Name', sortable: true },
            {
              key: 'site', header: 'Site',
              render: (item: Project) => item.site?.name || '-',
            },
            {
              key: 'department', header: 'Department',
              render: (item: Project) => item.department?.name || '-',
            },
            {
              key: 'status', header: 'Status',
              render: (item: Project) => {
                const status = item.status || 'active';
                return status === 'active' ? <Badge variant="success">Active</Badge>
                  : status === 'completed' ? <Badge variant="info">Completed</Badge>
                  : status === 'on_hold' ? <Badge variant="warning">On Hold</Badge>
                  : status === 'cancelled' ? <Badge variant="danger">Cancelled</Badge>
                  : <Badge variant="danger">Inactive</Badge>;
              },
            },
            {
              key: 'remaining', header: 'Remaining', sortable: false,
              render: (item: Project) => {
                if (!item.endDate) return <span className="text-gray-400">—</span>;
                if (item.status === 'completed' || item.status === 'cancelled') return <span className="text-gray-400">—</span>;
                const days = differenceInDays(parseISO(item.endDate), new Date());
                if (days < 0) return <Badge variant="danger">{Math.abs(days)} days overdue</Badge>;
                if (days === 0) return <Badge variant="warning">Due today</Badge>;
                if (days <= 7) return <Badge variant="warning">{days} days left</Badge>;
                return <span className="text-gray-600 dark:text-gray-400">{days} days</span>;
              },
            },
            {
              key: 'endDate', header: 'End Date',
              render: (item: Project) => item.endDate ? format(parseISO(item.endDate), 'yyyy-MM-dd') : <span className="text-gray-400">—</span>,
            },
            {
              key: 'actions', header: 'Actions', width: '80px',
              render: (item: Project) => (
                <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                  <button onClick={() => navigate(`/projects/${item.id}/edit`)} className="p-1.5 rounded-lg text-gray-400 hover:text-primary-600" title={t('common.edit')}><Edit className="h-4 w-4" /></button>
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
          onRowClick={(item) => navigate(`/projects/${item.id}/edit`)}
        />
        <Pagination currentPage={page} totalPages={Math.ceil(total / limit)} total={total} pageSize={limit} onPageChange={setPage} />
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
