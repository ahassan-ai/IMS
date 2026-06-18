import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Edit, Eye, Trash2, CheckCircle } from 'lucide-react';
import { DataTable } from '@/components/ui/DataTable';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Pagination } from '@/components/ui/Pagination';
import { workflowDesignerService } from '@/services/workflow-designer.service';
import type { WorkflowDefinition } from '@/types';
import toast from 'react-hot-toast';

export default function WorkflowList() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const limit = 25;

  const queryParams = { page: String(page), limit: String(limit) };

  const { data, isLoading } = useQuery({
    queryKey: ['workflow-definitions', queryParams],
    queryFn: () => workflowDesignerService.getAllDefinitions(queryParams),
    placeholderData: (prev) => prev,
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => workflowDesignerService.deleteDefinition(id),
    onSuccess: () => {
      toast.success(t('common.success'));
      queryClient.invalidateQueries({ queryKey: ['workflow-definitions'] });
    },
    onError: () => toast.error(t('common.error')),
  });

  const publishMutation = useMutation({
    mutationFn: (id: string) => workflowDesignerService.publishDefinition(id),
    onSuccess: () => {
      toast.success(t('workflowDesigner.publishSuccess'));
      queryClient.invalidateQueries({ queryKey: ['workflow-definitions'] });
    },
    onError: () => toast.error(t('common.error')),
  });

  const entityTypeColors: Record<string, string> = {
    audit: 'bg-blue-100 text-blue-800',
    ncr: 'bg-red-100 text-red-800',
    capa: 'bg-amber-100 text-amber-800',
    document: 'bg-purple-100 text-purple-800',
    finding: 'bg-orange-100 text-orange-800',
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{t('workflowDesigner.title')}</h1>
        <Button onClick={() => navigate('/workflows/new')} icon={<Plus />}>{t('workflowDesigner.newWorkflow')}</Button>
      </div>

      <DataTable
        columns={[
          { key: 'name', header: t('common.name'), sortable: true },
          {
            key: 'entityType',
            header: t('workflowDesigner.entityType'),
            render: (item: WorkflowDefinition) => (
              <Badge className={entityTypeColors[item.entityType] || 'bg-gray-100 text-gray-800'}>
                {item.entityType}
              </Badge>
            ),
          },
          {
            key: 'status',
            header: t('common.status'),
            render: (item: WorkflowDefinition) => (
              <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                item.status === 'active' ? 'bg-green-100 text-green-800' :
                item.status === 'draft' ? 'bg-gray-100 text-gray-800' :
                'bg-yellow-100 text-yellow-800'
              }`}>
                {item.status}
              </span>
            ),
          },
          { key: 'version', header: t('workflowDesigner.version') },
          {
            key: 'stages',
            header: t('workflowDesigner.stages'),
            render: (item: WorkflowDefinition) => <span>{(item.stages || []).length}</span>,
          },
          {
            key: 'actions',
            header: t('common.actions'),
            render: (item: WorkflowDefinition) => (
              <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
                <button onClick={() => navigate(`/workflows/${item.id}`)} title={t('common.view')}>
                  <Eye className="w-4 h-4" />
                </button>
                <button onClick={() => navigate(`/workflows/${item.id}/edit`)} title={t('common.edit')}>
                  <Edit className="w-4 h-4" />
                </button>
                {item.status === 'draft' && (
                  <button onClick={() => publishMutation.mutate(item.id)} title={t('common.publish')}>
                    <CheckCircle className="w-4 h-4 text-green-500" />
                  </button>
                )}
                <button onClick={() => setDeleteId(item.id)} title={t('common.delete')}>
                  <Trash2 className="w-4 h-4 text-red-500" />
                </button>
              </div>
            ),
          },
        ]}
        data={Array.isArray(data) ? data : []}
        keyExtractor={(item: WorkflowDefinition) => item.id}
        loading={isLoading}
        searchable
        onRowClick={(item: WorkflowDefinition) => navigate(`/workflows/${item.id}`)}
      />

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
