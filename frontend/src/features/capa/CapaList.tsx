import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Eye, Edit, Trash2 } from 'lucide-react';
import { DataTable } from '@/components/ui/DataTable';
import { Button } from '@/components/ui/Button';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Pagination } from '@/components/ui/Pagination';
import { capaService } from '@/services/capa.service';
import type { CapaRecord } from '@/types';
import toast from 'react-hot-toast';

export default function CapaList() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const limit = 25;

  const queryParams = { page: String(page), limit: String(limit) };

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['capa', queryParams],
    queryFn: () => capaService.getAll(queryParams),
    placeholderData: (prev) => prev,
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => capaService.delete(id),
    onSuccess: () => {
      toast.success(t('common.success'));
      queryClient.invalidateQueries({ queryKey: ['capa'] });
    },
    onError: () => toast.error(t('common.error')),
  });

  if (isError) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold dark:text-gray-100">{t('capa.title')}</h1>
        <div className="bg-white dark:bg-gray-900 rounded-xl border dark:border-gray-800 p-8 text-center">
          <p className="text-critical-600 dark:text-critical-400 mb-4">{t('common.error')}</p>
          <Button onClick={() => refetch()}>{t('common.retry')}</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold dark:text-gray-100">{t('capa.title')}</h1>
        <Button onClick={() => navigate('/capa/new')} icon={<Plus className="h-4 w-4" />}>{t('capa.newCapa')}</Button>
      </div>
      <DataTable
        columns={[
          { key: 'reference', header: t('capa.capaReference'), sortable: true },
          { key: 'title', header: t('common.title'), sortable: true },
          { key: 'type', header: t('capa.capaType'), render: (item: CapaRecord) => <span className="capitalize">{item.type}</span> },
          { key: 'status', header: t('common.status'), render: (item: CapaRecord) => <StatusBadge status={item.status} type="capa" /> },
          { key: 'sourceNcr', header: t('capa.sourceNcr'), render: (item: CapaRecord) => item.sourceNcr?.reference || item.sourceNcrId || '-' },
          { key: 'targetDate', header: t('capa.targetDate') },
          { key: 'actions', header: t('common.actions'), render: (item: CapaRecord) => (
            <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
              <button onClick={() => navigate(`/capa/${item.id}`)} className="p-1 text-gray-400 hover:text-primary-600"><Eye className="h-4 w-4" /></button>
              <button onClick={() => navigate(`/capa/${item.id}/edit`)} className="p-1 text-gray-400 hover:text-primary-600"><Edit className="h-4 w-4" /></button>
              <button onClick={() => setDeleteId(item.id)} className="p-1 text-gray-400 hover:text-critical-600"><Trash2 className="h-4 w-4" /></button>
            </div>
          )},
        ]}
        data={data?.data || []}
        keyExtractor={(item: CapaRecord) => item.id}
        loading={isLoading}
        searchable
        onRowClick={(item: CapaRecord) => navigate(`/capa/${item.id}`)}
      />
      <Pagination currentPage={page} totalPages={Math.ceil((data?.total || 0) / limit)} total={data?.total || 0} onPageChange={setPage} />
      <ConfirmDialog isOpen={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={() => { if (deleteId) deleteMutation.mutate(deleteId); setDeleteId(null); }} loading={deleteMutation.isPending} />
    </div>
  );
}