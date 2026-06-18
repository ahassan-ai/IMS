import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Plus, Edit, Trash2, AlertCircle, RefreshCw } from 'lucide-react';
import { DataTable } from '@/components/ui/DataTable';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import FilterBar, { type FilterField } from '@/components/ui/FilterBar';
import { departmentService } from '@/services/department.service';
import type { Department } from '@/types';

export default function DepartmentList() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [filters, setFilters] = useState<Record<string, string>>({});

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['departments'],
    queryFn: () => departmentService.getAll(),
  });

  const items: Department[] = (data as any)?.data || Array.isArray(data) ? data as Department[] : [];

  const filtered = useMemo(() => {
    return items.filter((item) => {
      if (filters.status === 'active' && item.isActive === false) return false;
      if (filters.status === 'inactive' && item.isActive !== false) return false;
      return true;
    });
  }, [items, filters]);

  const filterFields: FilterField[] = [
    {
      key: 'status', label: 'All Statuses', type: 'select',
      options: [
        { value: 'active', label: 'Active' },
        { value: 'inactive', label: 'Inactive' },
      ],
    },
  ];

  const deleteMutation = useMutation({
    mutationFn: (id: string) => departmentService.delete(id),
    onSuccess: () => {
      toast.success(t('common.success'));
      queryClient.invalidateQueries({ queryKey: ['departments'] });
    },
    onError: () => toast.error(t('error.deleteFailed')),
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">{t('department.title')}</h1>
          <p className="text-sm text-gray-400 mt-0.5">{t('department.subtitle')}</p>
        </div>
        <Button onClick={() => navigate('/departments/new')} icon={<Plus className="h-4 w-4" />}>
          {t('department.newDepartment')}
        </Button>
      </div>

      {isError ? (
        <div className="flex flex-col items-center justify-center py-16 gap-3 text-gray-400 dark:text-gray-500">
          <AlertCircle className="h-10 w-10" />
          <p className="text-sm">{t('common.errorOccurred')}</p>
          <button onClick={() => refetch()} className="flex items-center gap-1.5 text-xs text-primary-600 hover:underline"><RefreshCw className="h-3.5 w-3.5" /> {t('common.retry')}</button>
        </div>
      ) : (
        <DataTable
          columns={[
            { key: 'name', header: 'Name', sortable: true },
            { key: 'code', header: 'Code', sortable: true },
            {
              key: 'parent',
              header: 'Parent Department',
              render: (item: Department) => (item as any).parent?.name || '-',
            },
            {
              key: 'manager',
              header: 'Manager',
              render: (item: Department) => {
                const m = (item as any).manager;
                return m ? (m.fullName || [m.firstName, m.lastName].filter(Boolean).join(' ') || '-') : '-';
              },
            },
            {
              key: 'isActive',
              header: 'Status',
              render: (item: Department) => item.isActive !== false
                ? <Badge variant="success">Active</Badge>
                : <Badge variant="danger">Inactive</Badge>,
            },
            {
              key: 'actions',
              header: '',
              width: '80px',
              render: (item: Department) => (
                <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                  <button onClick={() => navigate(`/departments/${item.id}/edit`)} className="p-1.5 rounded-lg text-gray-400 hover:text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/20"><Edit className="h-4 w-4" /></button>
                  <button onClick={() => setDeleteId(item.id)} className="p-1.5 rounded-lg text-gray-400 hover:text-critical-600 hover:bg-critical-50 dark:hover:bg-critical-900/20"><Trash2 className="h-4 w-4" /></button>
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
          onRowClick={(item) => navigate(`/departments/${item.id}/edit`)}
        />
      )}

      <ConfirmDialog isOpen={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={() => { if (deleteId) deleteMutation.mutate(deleteId); setDeleteId(null); }} loading={deleteMutation.isPending} />
    </div>
  );
}
