import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Plus, Edit, Trash2, AlertCircle, RefreshCw, FileText } from 'lucide-react';
import { DataTable } from '@/components/ui/DataTable';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import FilterBar, { type FilterField } from '@/components/ui/FilterBar';
import { isoStandardService } from '@/services/iso-standard.service';
import type { IsoStandard } from '@/services/iso-standard.service';

export default function IsoStandardList() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [filters, setFilters] = useState<Record<string, string>>({});

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['iso-standards'],
    queryFn: () => isoStandardService.getAll(),
  });

  const items: IsoStandard[] = (data as any)?.data || Array.isArray(data) ? data as IsoStandard[] : [];

  const versions = [...new Set(items.map((s) => s.version).filter(Boolean))].sort();

  const filtered = useMemo(() => {
    return items.filter((item) => {
      if (filters.status === 'active' && item.isActive === false) return false;
      if (filters.status === 'inactive' && item.isActive !== false) return false;
      if (filters.version && item.version !== filters.version) return false;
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
    {
      key: 'version', label: 'All Versions', type: 'select',
      options: versions.map((v) => ({ value: v, label: v })),
    },
  ];

  const deleteMutation = useMutation({
    mutationFn: (id: string) => isoStandardService.delete(id),
    onSuccess: () => { toast.success(t('common.success')); queryClient.invalidateQueries({ queryKey: ['iso-standards'] }); },
    onError: () => toast.error(t('error.deleteFailed')),
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">{t('nav.isoStandards')}</h1>
          <p className="text-sm text-gray-400 mt-0.5">{t('isoStandard.subtitle')}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => navigate('/iso-standards/clauses')} icon={<FileText className="h-4 w-4" />}>{t('isoStandard.clauses')}</Button>
          <Button onClick={() => navigate('/iso-standards/new')} icon={<Plus className="h-4 w-4" />}>{t('isoStandard.newStandard')}</Button>
        </div>
      </div>
      {isError ? (
        <div className="flex flex-col items-center justify-center py-16 gap-3 text-gray-400">
          <AlertCircle className="h-10 w-10" /><p className="text-sm">{t('common.errorOccurred')}</p>
          <button onClick={() => refetch()} className="flex items-center gap-1.5 text-xs text-primary-600 hover:underline"><RefreshCw className="h-3.5 w-3.5" /> {t('common.retry')}</button>
        </div>
      ) : (
        <DataTable
          columns={[
            { key: 'name', header: 'Standard Name', sortable: true },
            { key: 'code', header: 'Code', sortable: true },
            { key: 'version', header: 'Version', sortable: true },
            {
              key: 'description', header: 'Description',
              render: (item: IsoStandard) => item.description ? (
                <span className="text-xs text-gray-400 truncate max-w-[200px] block">{item.description.length > 60 ? item.description.substring(0, 60) + '...' : item.description}</span>
              ) : '-',
            },
            {
              key: 'isActive', header: 'Status',
              render: (item: IsoStandard) => item.isActive !== false ? <Badge variant="success">Active</Badge> : <Badge variant="danger">Inactive</Badge>,
            },
            {
              key: 'actions', header: '', width: '80px',
              render: (item: IsoStandard) => (
                <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                  <button onClick={() => navigate(`/iso-standards/${item.id}/edit`)} className="p-1.5 rounded-lg text-gray-400 hover:text-primary-600"><Edit className="h-4 w-4" /></button>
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
          onRowClick={(item) => navigate(`/iso-standards/${item.id}/edit`)}
        />
      )}
      <ConfirmDialog isOpen={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={() => { if (deleteId) deleteMutation.mutate(deleteId); setDeleteId(null); }} loading={deleteMutation.isPending} />
    </div>
  );
}
