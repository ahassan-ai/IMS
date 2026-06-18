import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Plus, Edit, Trash2, AlertCircle, RefreshCw } from 'lucide-react';
import { format, differenceInDays, parseISO } from 'date-fns';
import { DataTable } from '@/components/ui/DataTable';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import FilterBar, { type FilterField } from '@/components/ui/FilterBar';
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
  const [filters, setFilters] = useState<Record<string, string>>({});

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['projects'],
    queryFn: () => projectService.getAll(),
  });

  const { data: sitesData } = useQuery({ queryKey: ['sites'], queryFn: () => siteService.getAll() });
  const { data: deptsData } = useQuery({ queryKey: ['departments'], queryFn: () => departmentService.getAll() });

  const items: Project[] = Array.isArray(data) ? data as Project[] : [];
  const sites: any[] = Array.isArray(sitesData) ? sitesData : [];
  const departments: any[] = Array.isArray(deptsData) ? deptsData : [];

  const filtered = useMemo(() => {
    return items.filter((item) => {
      if (filters.status && filters.status !== 'all' && item.status !== filters.status) return false;
      if (filters.siteId && item.siteId !== filters.siteId) return false;
      if (filters.departmentId && item.departmentId !== filters.departmentId) return false;
      return true;
    });
  }, [items, filters]);

  const filterFields: FilterField[] = [
    {
      key: 'status', label: 'All Statuses', type: 'select',
      options: [
        { value: 'all', label: 'All Statuses' },
        { value: 'active', label: 'Active' },
        { value: 'inactive', label: 'Inactive' },
        { value: 'on_hold', label: 'On Hold' },
        { value: 'completed', label: 'Completed' },
        { value: 'cancelled', label: 'Cancelled' },
      ],
    },
    {
      key: 'siteId', label: 'All Sites', type: 'select',
      options: sites.map((s: any) => ({ value: s.id, label: s.name })),
    },
    {
      key: 'departmentId', label: 'All Departments', type: 'select',
      options: departments.map((d: any) => ({ value: d.id, label: d.name })),
    },
  ];

  const deleteMutation = useMutation({
    mutationFn: (id: string) => projectService.delete(id),
    onSuccess: () => { toast.success(t('common.success')); queryClient.invalidateQueries({ queryKey: ['projects'] }); },
    onError: () => toast.error(t('error.deleteFailed')),
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">{t('project.title')}</h1>
          <p className="text-sm text-gray-400 mt-0.5">{t('project.subtitle')}</p>
        </div>
        <Button onClick={() => navigate('/projects/new')} icon={<Plus className="h-4 w-4" />}>{t('project.newProject')}</Button>
      </div>
      {isError ? (
        <div className="flex flex-col items-center justify-center py-16 gap-3 text-gray-400">
          <AlertCircle className="h-10 w-10" /><p className="text-sm">{t('common.errorOccurred')}</p>
          <button onClick={() => refetch()} className="flex items-center gap-1.5 text-xs text-primary-600 hover:underline"><RefreshCw className="h-3.5 w-3.5" /> {t('common.retry')}</button>
        </div>
      ) : (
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
              key: 'actions', header: '', width: '80px',
              render: (item: Project) => (
                <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                  <button onClick={() => navigate(`/projects/${item.id}/edit`)} className="p-1.5 rounded-lg text-gray-400 hover:text-primary-600"><Edit className="h-4 w-4" /></button>
                  <button onClick={() => setDeleteId(item.id)} className="p-1.5 rounded-lg text-gray-400 hover:text-critical-600"><Trash2 className="h-4 w-4" /></button>
                </div>
              ),
            },
          ]}
          data={filtered}
          keyExtractor={(item) => item.id}
          loading={isLoading}
          searchable
          filters={
            <FilterBar
              fields={filterFields}
              values={filters}
              onChange={(key, value) => setFilters((prev) => ({ ...prev, [key]: value }))}
              onClear={() => setFilters({})}
            />
          }
          onRowClick={(item) => navigate(`/projects/${item.id}/edit`)}
        />
      )}
      <ConfirmDialog isOpen={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={() => { if (deleteId) deleteMutation.mutate(deleteId); setDeleteId(null); }} loading={deleteMutation.isPending} />
    </div>
  );
}
