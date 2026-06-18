import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import {
  Plus, Edit, Trash2, AlertCircle, RefreshCw,
  Calendar, Building2, User, ChevronRight,
} from 'lucide-react';
import { DataTable } from '@/components/ui/DataTable';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import FilterBar, { type FilterField } from '@/components/ui/FilterBar';
import { auditProgramService } from '@/services/audit-program.service';
import { departmentService } from '@/services/department.service';
import type { AuditProgram } from '@/types';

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
  const [filters, setFilters] = useState<Record<string, string>>({});

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['audit-programs'],
    queryFn: () => auditProgramService.getAll({ limit: '100' }),
  });

  const { data: deptsData } = useQuery({ queryKey: ['departments'], queryFn: () => departmentService.getAll() });

  const items = (data?.data || []) as any[];
  const departments: any[] = Array.isArray(deptsData) ? deptsData : [];

  const years = [...new Set(items.map((p) => p.year))].sort((a, b) => b - a);

  const filtered = useMemo(() => {
    return items.filter((item) => {
      if (filters.year && String(item.year) !== filters.year) return false;
      if (filters.status && item.status !== filters.status) return false;
      if (filters.departmentId) {
        const deptIds = item.programDepartments?.map((pd: any) => pd.departmentId).filter(Boolean);
        if (!deptIds?.includes(filters.departmentId)) return false;
      }
      return true;
    });
  }, [items, filters]);

  const filterFields: FilterField[] = [
    {
      key: 'year', label: 'All Years', type: 'select',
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
      key: 'departmentId', label: 'All Departments', type: 'select',
      options: departments.map((d: any) => ({ value: d.id, label: d.name })),
    },
  ];

  const deleteMutation = useMutation({
    mutationFn: (id: string) => auditProgramService.delete(id),
    onSuccess: () => {
      toast.success(t('common.success'));
      queryClient.invalidateQueries({ queryKey: ['audit-programs'] });
    },
    onError: () => toast.error(t('error.deleteFailed')),
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
            {t('auditProgram.title')}
          </h1>
          <p className="text-sm text-gray-400 mt-0.5">{t('auditProgram.subtitle')}</p>
        </div>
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
      </div>

      {isError ? (
        <div className="flex flex-col items-center justify-center py-20 gap-3 text-gray-400 dark:text-gray-500">
          <AlertCircle className="h-10 w-10" />
          <p className="text-sm">{t('common.errorOccurred')}</p>
          <button onClick={() => refetch()} className="flex items-center gap-1.5 text-xs text-primary-600 dark:text-primary-400 hover:underline">
            <RefreshCw className="h-3.5 w-3.5" /> {t('common.retry')}
          </button>
        </div>
      ) : (
      <DataTable
        columns={[
          {
            key: 'name',
            header: t('auditProgram.programName'),
            sortable: true,
            render: (item: any) => (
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
            render: (item: any) => {
              const depts = item.programDepartments?.map((pd: any) => pd.department?.name).filter(Boolean);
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
            render: (item: any) => (
              <span className="text-gray-700 dark:text-gray-300">{item.schedules?.length || 0}</span>
            ),
          },
          {
            key: 'status',
            header: t('common.status'),
            render: (item: any) => (
              <StatusBadge status={item.status} type="audit" />
            ),
          },
          {
            key: 'createdBy',
            header: t('common.createdBy'),
            render: (item: any) => {
              const user = item.createdBy;
              if (!user) return '-';
              const name = user.fullName || [user.firstName, user.lastName].filter(Boolean).join(' ') || user.email;
              return (
                <div className="flex items-center gap-1.5 text-sm text-gray-600 dark:text-gray-400">
                  <User className="h-3.5 w-3.5" /> {name}
                </div>
              );
            },
          },
          {
            key: 'actions',
            header: '',
            width: '80px',
            render: (item: any) => (
              <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                <button onClick={() => navigate(`/audit-programs/${item.id}/edit`)} className="p-1.5 rounded-lg text-gray-400 hover:text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-colors">
                  <Edit className="h-4 w-4" />
                </button>
                <button onClick={() => setDeleteId(item.id)} className="p-1.5 rounded-lg text-gray-400 hover:text-critical-600 hover:bg-critical-50 dark:hover:bg-critical-900/20 transition-colors">
                  <Trash2 className="h-4 w-4" />
                </button>
                <ChevronRight className="h-4 w-4 text-gray-300" />
              </div>
            ),
          },
        ]}
        data={filtered}
        keyExtractor={(item: any) => item.id}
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
        onRowClick={(item: any) => navigate(`/audit-programs/${item.id}/edit`)}
      />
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
