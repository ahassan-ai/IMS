import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Eye, Edit, Trash2 } from 'lucide-react';
import { DataTable } from '@/components/ui/DataTable';
import { Button } from '@/components/ui/Button';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { Badge } from '@/components/ui/Badge';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Pagination } from '@/components/ui/Pagination';
import type { Risk } from '@/types';
import toast from 'react-hot-toast';
import { riskService } from '@/services/risk.service';

const levelColors: Record<string, 'danger' | 'warning' | 'info' | 'success'> = {
  critical: 'danger', high: 'warning', medium: 'info', low: 'success', very_low: 'success',
};

export default function RiskRegister() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const limit = 25;

  const queryParams = { page: String(page), limit: String(limit) };

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['risks', queryParams],
    queryFn: () => riskService.getAll(queryParams),
    placeholderData: (prev) => prev,
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => riskService.delete(id),
    onSuccess: () => {
      toast.success(t('common.deleted'));
      queryClient.invalidateQueries({ queryKey: ['risks'] });
    },
    onError: () => toast.error(t('common.error')),
  });

  if (isError) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold dark:text-gray-100">{t('risk.title')}</h1>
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
        <h1 className="text-2xl font-bold dark:text-gray-100">{t('risk.title')}</h1>
        <Button onClick={() => navigate('/risks/new')} icon={<Plus className="h-4 w-4" />}>{t('risk.newRisk')}</Button>
      </div>
      <DataTable
        columns={[
          { key: 'title', header: t('common.title'), sortable: true },
          { key: 'category', header: t('risk.riskCategory'), sortable: true },
          { key: 'riskScore', header: t('risk.riskScore'), sortable: true },
          { key: 'riskLevel', header: t('risk.riskLevel'), render: (item: Risk) => <Badge variant={levelColors[item.riskLevel] || 'default'}>{t(`risk.${item.riskLevel}`)}</Badge> },
          { key: 'status', header: t('common.status'), render: (item: Risk) => <StatusBadge status={item.status} type="risk" /> },
          { key: 'department', header: t('risk.department'), render: (item: Risk) => item.department?.name || item.departmentId },
          { key: 'owner', header: t('risk.riskOwner'), render: (item: Risk) => item.riskOwner?.fullName || item.riskOwnerId },
          { key: 'actions', header: t('common.actions'), render: (item: Risk) => (
            <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
              <button onClick={() => navigate(`/risks/${item.id}`)} className="p-1 text-gray-400 hover:text-primary-600"><Eye className="h-4 w-4" /></button>
              <button onClick={() => navigate(`/risks/${item.id}/edit`)} className="p-1 text-gray-400 hover:text-primary-600"><Edit className="h-4 w-4" /></button>
              <button onClick={() => setDeleteId(item.id)} className="p-1 text-gray-400 hover:text-critical-600"><Trash2 className="h-4 w-4" /></button>
            </div>
          )},
        ]}
        data={data?.data || []}
        keyExtractor={(item: Risk) => item.id}
        searchable
        loading={isLoading}
        onRowClick={(item: Risk) => navigate(`/risks/${item.id}`)}
      />
      <Pagination currentPage={page} totalPages={Math.ceil((data?.total || 0) / limit)} total={data?.total || 0} onPageChange={setPage} />
      <ConfirmDialog isOpen={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={() => { if (deleteId) deleteMutation.mutate(deleteId); setDeleteId(null); }} loading={deleteMutation.isPending} />
    </div>
  );
}