import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { ArrowLeft, Plus, Edit, Trash2, AlertCircle, RefreshCw } from 'lucide-react';
import { DataTable } from '@/components/ui/DataTable';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { isoStandardService, type IsoClause } from '@/services/iso-standard.service';

export default function ClauseList() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const { data: stdData } = useQuery({
    queryKey: ['iso-standards'],
    queryFn: () => isoStandardService.getAll(),
  });
  const standards: any[] = (stdData as any)?.data || Array.isArray(stdData) ? stdData as any[] : [];

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['iso-clauses'],
    queryFn: () => isoStandardService.getAllClauses(),
  });

  const items: IsoClause[] = (data as any)?.data || Array.isArray(data) ? data as IsoClause[] : [];

  const getStandardName = (stdId: string) => standards.find((s: any) => s.id === stdId)?.name || stdId;

  const deleteMutation = useMutation({
    mutationFn: (id: string) => isoStandardService.deleteClause(id),
    onSuccess: () => { toast.success(t('common.success')); queryClient.invalidateQueries({ queryKey: ['iso-clauses'] }); },
    onError: () => toast.error(t('error.deleteFailed')),
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={() => navigate('/iso-standards')} icon={<ArrowLeft className="h-4 w-4" />}>{t('common.back')}</Button>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">{t('isoStandard.clauses')}</h1>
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
            {
              key: 'standardId', header: 'Standard',
              render: (item: IsoClause) => <Badge variant="info">{getStandardName(item.standardId)}</Badge>,
            },
            { key: 'clauseNumber', header: 'Clause', sortable: true },
            { key: 'title', header: 'Title', sortable: true },
            {
              key: 'description', header: 'Description',
              render: (item: IsoClause) => item.description || '-',
            },
            {
              key: 'parentId', header: 'Parent Clause',
              render: (item: IsoClause) => {
                if (!item.parentId) return '-';
                const parent = items.find((c) => c.id === item.parentId);
                return parent ? `${parent.clauseNumber} - ${parent.title}` : item.parentId;
              },
            },
            {
              key: 'actions', header: '', width: '80px',
              render: (item: IsoClause) => (
                <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                  <button onClick={() => setDeleteId(item.id)} className="p-1.5 rounded-lg text-gray-400 hover:text-critical-600"><Trash2 className="h-4 w-4" /></button>
                </div>
              ),
            },
          ]}
          data={items}
          keyExtractor={(item) => item.id}
          loading={isLoading}
          searchable
        />
      )}
      <ConfirmDialog isOpen={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={() => { if (deleteId) deleteMutation.mutate(deleteId); setDeleteId(null); }} loading={deleteMutation.isPending} />
    </div>
  );
}
