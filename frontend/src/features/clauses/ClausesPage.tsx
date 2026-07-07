import { useState, useCallback, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Plus, Edit, Trash2, Save, AlertCircle, RefreshCw, Loader2, Copy, FileText } from 'lucide-react';
import { DataTable } from '@/components/ui/DataTable';
import { Pagination } from '@/components/ui/Pagination';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Modal } from '@/components/ui/Modal';
import { Select } from '@/components/ui/Select';
import { Input } from '@/components/ui/Input';
import { DataExportButton } from '@/components/ui/DataExportButton';
import { ImportButton } from '@/components/ui/ImportButton';
import { useFilters } from '@/hooks/useFilters';
import type { PaginatedResponse } from '@/types';
import { isoStandardService, type IsoStandard, type IsoClause } from '@/services/iso-standard.service';
import { clauseService } from '@/services/clause.service';

export default function ClausesPage() {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editClause, setEditClause] = useState<IsoClause | null>(null);
  const [formData, setFormData] = useState({ standardId: '', clauseNumber: '', title: '', description: '', parentId: '' });
  const [selectedStd, setSelectedStd] = useState('');
  const [page, setPage] = useState(1);
  const { filters, setFilter } = useFilters();

  const queryParams = useMemo(() => {
    const params: Record<string, string> = { page: String(page), limit: '20' };
    if (selectedStd) params.standardId = selectedStd;
    if (filters.search) params.search = filters.search;
    return params;
  }, [page, selectedStd, filters.search]);

  const { data: standards } = useQuery({
    queryKey: ['iso-standards-all'],
    queryFn: () => isoStandardService.getAllStandards(),
  });
  const standardsList: IsoStandard[] = standards?.data || [];

  const { data: stdClauses } = useQuery({
    queryKey: ['std-clauses-tree', formData.standardId],
    queryFn: () => clauseService.getTree(formData.standardId),
    enabled: !!formData.standardId,
  });
  const parentClauses = (stdClauses as IsoClause[] | undefined) || [];

  const flattenTree = (nodes: IsoClause[], prefix = ''): { value: string; label: string }[] =>
    nodes.flatMap((node) => [
      { value: node.id, label: `${prefix}${node.clauseNumber} - ${node.title}` },
      ...(node.children ? flattenTree(node.children, `${prefix}${node.clauseNumber}.`) : []),
    ]);
  const parentOptions = flattenTree(parentClauses);

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['clauses', queryParams],
    queryFn: () => clauseService.getAll(queryParams),
  });

  const resp = data as PaginatedResponse<IsoClause> | undefined;
  const items: IsoClause[] = resp?.data || [];
  const total = resp?.meta?.total ?? 0;
  const totalPages = resp?.meta?.totalPages ?? 1;

  const getStandardName = (stdId: string) => standardsList.find((s) => s.id === stdId)?.name || stdId;

  const handleStdChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedStd(e.target.value);
    setPage(1);
  };

  const deleteMutation = useMutation({
    mutationFn: (id: string) => clauseService.delete(id),
    onSuccess: () => { toast.success(t('common.success')); queryClient.invalidateQueries({ queryKey: ['clauses'] }); },
    onError: () => toast.error(t('error.deleteFailed')),
  });

  const duplicateMutation = useMutation({
    mutationFn: (id: string) => clauseService.duplicate(id),
    onSuccess: () => { toast.success(t('common.success')); queryClient.invalidateQueries({ queryKey: ['clauses'] }); },
    onError: () => toast.error(t('error.deleteFailed')),
  });

  const saveMutation = useMutation({
    mutationFn: (data: { standardId: string; clauseNumber: string; title: string; description?: string; parentId?: string }) => {
      const payload = { ...data };
      if (!payload.parentId) delete payload.parentId;
      return editClause
        ? clauseService.update(editClause.id, payload)
        : clauseService.create(data.standardId, payload);
    },
    onSuccess: () => {
      toast.success(t('common.success'));
      queryClient.invalidateQueries({ queryKey: ['clauses'] });
      setModalOpen(false);
      setEditClause(null);
    },
    onError: () => toast.error(t('error.saveFailed')),
  });

  const openAdd = () => {
    setEditClause(null);
    setFormData({ standardId: selectedStd || standardsList[0]?.id || '', clauseNumber: '', title: '', description: '', parentId: '' });
    setModalOpen(true);
  };

  const openEdit = (clause: IsoClause) => {
    setEditClause(clause);
    setFormData({ standardId: clause.standardId, clauseNumber: clause.clauseNumber, title: clause.title, description: clause.description || '', parentId: clause.parentId || '' });
    setModalOpen(true);
  };

  const handleSave = () => {
    if (!formData.clauseNumber.trim() || !formData.title.trim()) {
      toast.error(t('validation.required'));
      return;
    }
    saveMutation.mutate(formData);
  };

  const handleSearch = useCallback((value: string) => {
    setFilter('search', value);
    setPage(1);
  }, [setFilter]);

  const handlePageChange = useCallback((newPage: number) => {
    setPage(newPage);
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-primary-50 dark:bg-primary-900/20">
            <FileText className="h-5 w-5 text-primary-600 dark:text-primary-400" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">{t('isoStandard.clauses')}</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">{t('isoStandard.clausesSubtitle')}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <DataExportButton entityType="iso_clauses" />
          <ImportButton entityType="iso_clauses" onSuccess={() => queryClient.invalidateQueries({ queryKey: ['clauses'] })} />
          <Button onClick={openAdd} icon={<Plus className="h-4 w-4" />}>{t('common.add')}</Button>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <Select
          value={selectedStd}
          onChange={handleStdChange}
          options={[
            { value: '', label: t('common.all') },
            ...standardsList.map((s) => ({ value: s.id, label: s.name })),
          ]}
          className="min-w-[200px]"
        />
      </div>

      {isError ? (
        <div className="flex flex-col items-center justify-center py-16 gap-3 text-gray-400">
          <AlertCircle className="h-10 w-10" /><p className="text-sm">{t('common.errorOccurred')}</p>
          <button onClick={() => refetch()} className="flex items-center gap-1.5 text-xs text-primary-600 hover:underline"><RefreshCw className="h-3.5 w-3.5" /> {t('common.retry')}</button>
        </div>
      ) : (
        <>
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
              key: 'actions', header: 'Actions', width: '120px',
              render: (item: IsoClause) => (
                <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                  <button onClick={() => openEdit(item)} className="p-1.5 rounded-lg text-gray-400 hover:text-primary-600" title={t('common.edit')}><Edit className="h-4 w-4" /></button>
                  <button onClick={() => { duplicateMutation.mutate(item.id); }} className="p-1.5 rounded-lg text-gray-400 hover:text-primary-600" title={t('common.copy')}><Copy className="h-4 w-4" /></button>
                  <button onClick={() => setDeleteId(item.id)} className="p-1.5 rounded-lg text-gray-400 hover:text-critical-600" title={t('common.delete')}><Trash2 className="h-4 w-4" /></button>
                </div>
              ),
            },
          ]}
          data={items}
          keyExtractor={(item) => item.id}
          loading={isLoading}
          searchable
          searchValue={filters.search || ''}
          onSearch={handleSearch}
        />
        {totalPages > 1 && (
          <Pagination
            currentPage={page}
            totalPages={totalPages}
            total={total}
            onPageChange={handlePageChange}
          />
        )}
        </>
      )}

      <ConfirmDialog isOpen={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={() => { if (deleteId) deleteMutation.mutate(deleteId); setDeleteId(null); }} loading={deleteMutation.isPending} />

      <Modal
        isOpen={modalOpen}
        onClose={() => { setModalOpen(false); setEditClause(null); }}
        title={editClause ? t('common.edit') : t('common.add')}
        size="md"
        footer={
          <>
            <Button variant="outline" onClick={() => { setModalOpen(false); setEditClause(null); }}>{t('common.cancel')}</Button>
            <Button onClick={handleSave} disabled={saveMutation.isPending} icon={saveMutation.isPending ? undefined : <Save className="h-4 w-4" />}>
              {saveMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : t('common.save')}
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <div>
            <Select
              label="Standard"
              value={formData.standardId}
              onChange={(e) => setFormData({ ...formData, standardId: e.target.value })}
              options={standardsList.map((s) => ({ value: s.id, label: s.name }))}
              disabled={!!editClause}
            />
          </div>
          <Input
            label="Clause Number"
            value={formData.clauseNumber}
            onChange={(e) => setFormData({ ...formData, clauseNumber: e.target.value })}
            placeholder="e.g. 4.1"
          />
          <Input
            label="Title"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
          />
          <div>
            <Select
              label="Parent Clause"
              value={formData.parentId}
              onChange={(e) => setFormData({ ...formData, parentId: e.target.value })}
              options={[
                { value: '', label: '(None — top-level clause)' },
                ...parentOptions,
              ]}
            />
          </div>
          <div>
            <label htmlFor="clauseDescription" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Description</label>
            <textarea
              id="clauseDescription"
              className="block w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm dark:bg-gray-900 dark:border-gray-600 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-primary-500"
              rows={3}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            />
          </div>
        </div>
      </Modal>
    </div>
  );
}
