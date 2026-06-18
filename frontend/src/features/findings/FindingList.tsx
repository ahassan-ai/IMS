import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Edit, Eye, Trash2 } from 'lucide-react';
import { DataTable } from '@/components/ui/DataTable';
import { Button } from '@/components/ui/Button';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { Badge } from '@/components/ui/Badge';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Pagination } from '@/components/ui/Pagination';
import { findingService } from '@/services/finding.service';
import type { Finding } from '@/types';
import toast from 'react-hot-toast';

const severityColors: Record<string, 'danger' | 'warning' | 'info' | 'purple'> = {
  critical: 'danger', major: 'warning', minor: 'info', observation: 'purple',
};

export default function FindingList() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const limit = 25;

  const queryParams = { page: String(page), limit: String(limit) };

  const { data, isLoading } = useQuery({
    queryKey: ['findings', queryParams],
    queryFn: () => findingService.getAll(queryParams),
    placeholderData: (prev) => prev,
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => findingService.delete(id),
    onSuccess: () => {
      toast.success(t('common.success'));
      queryClient.invalidateQueries({ queryKey: ['findings'] });
    },
    onError: () => toast.error(t('common.error')),
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{t('findings.title')}</h1>
        <Button onClick={() => navigate('/findings/new')} icon={<Plus className="h-4 w-4" />}>{t('findings.newFinding')}</Button>
      </div>
      <DataTable
        columns={[
          { key: 'findingNumber', header: t('findings.findingReference'), sortable: true },
          { key: 'severity', header: t('findings.severity'), render: (item: Finding) => <Badge variant={severityColors[item.severity] || 'default'}>{t(`finding.severity.${item.severity}`)}</Badge> },
          { key: 'status', header: t('common.status'), render: (item: Finding) => <StatusBadge status={item.status} type="finding" /> },
          { key: 'department', header: t('findings.department'), render: (item: any) => item.department?.name || item.departmentId || '—' },
          { key: 'audit', header: t('findings.sourceAudit'), render: (item: any) => item.audit?.auditNumber || item.auditId || '—' },
          { key: 'document', header: 'Procedure/Instruction', render: (item: any) => item.document?.title || '—' },
          { key: 'dueDate', header: t('findings.dueDate') },
          { key: 'actions', header: t('common.actions'), render: (item: Finding) => (
            <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
              <button onClick={() => navigate(`/findings/${item.id}`)} className="p-1 text-gray-400 hover:text-primary-600"><Eye className="h-4 w-4" /></button>
              <button onClick={() => navigate(`/findings/${item.id}/edit`)} className="p-1 text-gray-400 hover:text-primary-600"><Edit className="h-4 w-4" /></button>
              <button onClick={() => setDeleteId(item.id)} className="p-1 text-gray-400 hover:text-critical-600"><Trash2 className="h-4 w-4" /></button>
            </div>
          )},
        ]}
        data={data?.data || []}
        keyExtractor={(item: Finding) => item.id}
        loading={isLoading}
        searchable
        onRowClick={(item: Finding) => navigate(`/findings/${item.id}`)}
      />
      <Pagination currentPage={page} totalPages={Math.ceil((data?.total || 0) / limit)} total={data?.total || 0} onPageChange={setPage} />
      <ConfirmDialog isOpen={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={() => { if (deleteId) deleteMutation.mutate(deleteId); setDeleteId(null); }} loading={deleteMutation.isPending} />
    </div>
  );
}
