import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Eye, Edit, Copy, Trash2 } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { DataTable } from '@/components/ui/DataTable';
import { Button } from '@/components/ui/Button';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { Badge } from '@/components/ui/Badge';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { BulkActionBar } from '@/components/ui/BulkActionBar';
import { Pagination } from '@/components/ui/Pagination';
import { DataExportButton } from '@/components/ui/DataExportButton';
import { ImportButton } from '@/components/ui/ImportButton';
import type { OhsIncident } from '@/types';
import toast from 'react-hot-toast';
import { ohsService } from '@/services/ohs.service';

const severityColors: Record<string, 'danger' | 'warning' | 'info' | 'success' | 'default'> = {
  Critical: 'danger',
  Severe: 'warning',
  Moderate: 'info',
  Minor: 'success',
};

const incidentTypeColors: Record<string, 'danger' | 'warning' | 'info' | 'success' | 'default'> = {
  accident: 'danger',
  near_miss: 'warning',
  unsafe_act: 'info',
  unsafe_condition: 'info',
  illness: 'default',
};

export default function OhsIncidentList() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [bulkAction, setBulkAction] = useState<'delete' | null>(null);
  const [page, setPage] = useState(1);
  const limit = 25;
  const [searchQuery, setSearchQuery] = useState('');

  const queryParams = { page: String(page), limit: String(limit) };

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['ohsIncidents', queryParams],
    queryFn: () => ohsService.getIncidents(queryParams),
    placeholderData: (prev) => prev,
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => ohsService.deleteIncident(id),
    onSuccess: () => {
      toast.success(t('common.deleted'));
      queryClient.invalidateQueries({ queryKey: ['ohsIncidents'] });
    },
    onError: () => toast.error(t('common.error')),
  });

  const duplicateMutation = useMutation({
    mutationFn: (id: string) => ohsService.duplicateIncident(id),
    onSuccess: () => {
      toast.success(t('common.success'));
      queryClient.invalidateQueries({ queryKey: ['ohsIncidents'] });
    },
    onError: () => toast.error(t('error.duplicateFailed')),
  });

  const bulkDuplicateMutation = useMutation({
    mutationFn: async (ids: string[]) => {
      await Promise.all(ids.map((id) => ohsService.duplicateIncident(id)));
    },
    onSuccess: () => {
      toast.success(t('common.success'));
      setSelectedIds([]);
      queryClient.invalidateQueries({ queryKey: ['ohsIncidents'] });
    },
    onError: () => toast.error(t('error.duplicateFailed')),
  });

  const bulkDeleteMutation = useMutation({
    mutationFn: async (ids: string[]) => {
      await Promise.all(ids.map((id) => ohsService.deleteIncident(id)));
    },
    onSuccess: () => {
      toast.success(t('common.deleted'));
      setSelectedIds([]);
      queryClient.invalidateQueries({ queryKey: ['ohsIncidents'] });
    },
    onError: () => toast.error(t('error.deleteFailed')),
  });

  if (isError) {
    return (
      <PageHeader>
        <div className="bg-white dark:bg-gray-900 rounded-xl border dark:border-gray-800 p-8 text-center">
          <p className="text-critical-600 dark:text-critical-400 mb-4">{t('common.error')}</p>
          <Button onClick={() => refetch()}>{t('common.retry')}</Button>
        </div>
      </PageHeader>
    );
  }

  return (
    <PageHeader
      actions={
        <div className="flex items-center gap-2">
          <DataExportButton entityType="ohs-incidents" />
          <ImportButton entityType="ohs-incidents" onSuccess={() => queryClient.invalidateQueries({ queryKey: ['ohsIncidents'] })} />
          <Button onClick={() => navigate('/ohs/incidents/new')} icon={<Plus className="h-4 w-4" />}>{t('ohs.newIncident')}</Button>
        </div>
      }
    >
      <DataTable
        columns={[
          { key: 'incidentNumber', header: t('ohs.incidentNumber'), sortable: true },
          { key: 'title', header: t('common.title'), sortable: true },
          { key: 'incidentType', header: t('ohs.incidentType'), sortable: true, render: (item: OhsIncident) => item.incidentType ? <Badge variant={incidentTypeColors[item.incidentType] || 'default'}>{t(`ohs.${item.incidentType.toLowerCase()}`)}</Badge> : '-' },
          { key: 'severity', header: t('ohs.severity'), sortable: true, render: (item: OhsIncident) => item.severity ? <Badge variant={severityColors[item.severity] || 'default'}>{t(`ohs.${item.severity.toLowerCase()}`)}</Badge> : '-' },
          { key: 'incidentDate', header: t('ohs.date'), render: (item: OhsIncident) => new Date(item.incidentDate).toLocaleDateString() },
          { key: 'status', header: t('common.status'), render: (item: OhsIncident) => <StatusBadge status={item.status} type="ohs-incident" /> },
          { key: 'actions', header: t('common.actions'), render: (item: OhsIncident) => (
            <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
              <button onClick={() => navigate(`/ohs/incidents/${item.id}`)} className="p-1 text-gray-400 hover:text-primary-600" title={t('common.view')}><Eye className="h-4 w-4" /></button>
              <button onClick={() => navigate(`/ohs/incidents/${item.id}/edit`)} className="p-1 text-gray-400 hover:text-primary-600" title={t('common.edit')}><Edit className="h-4 w-4" /></button>
              <button onClick={() => { duplicateMutation.mutate(item.id); }} className="p-1 text-gray-400 hover:text-primary-600" title={t('common.copy')}><Copy className="h-4 w-4" /></button>
              <button onClick={() => setDeleteId(item.id)} className="p-1 text-gray-400 hover:text-critical-600" title={t('common.delete')}><Trash2 className="h-4 w-4" /></button>
            </div>
          )},
        ]}
        data={data?.data || []}
        keyExtractor={(item: OhsIncident) => item.id}
        searchable
        searchValue={searchQuery}
        onSearch={setSearchQuery}
        loading={isLoading}
        selectable
        selectedIds={selectedIds}
        onSelectionChange={setSelectedIds}
        onRowClick={(item: OhsIncident) => navigate(`/ohs/incidents/${item.id}`)}
      />
      <Pagination currentPage={page} totalPages={Math.ceil((data?.meta?.total || 0) / limit)} total={data?.meta?.total || 0} onPageChange={setPage} />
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
