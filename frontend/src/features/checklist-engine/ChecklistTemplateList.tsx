import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Plus, Edit, Play, Copy, Trash2 } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { DataTable } from '@/components/ui/DataTable';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Pagination } from '@/components/ui/Pagination';
import { useFilters } from '@/hooks/useFilters';
import { checklistService } from '@/services/checklist.service';
import type { ChecklistTemplate } from '@/types';

export default function ChecklistTemplateList() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const limit = 25;
  const { filters, setFilter, clearFilters } = useFilters();

  const queryParams = {
    ...filters,
    page: String(page),
    limit: String(limit),
  };

  const { data, isLoading } = useQuery({
    queryKey: ['checklist-templates', queryParams],
    queryFn: () => checklistService.getAllTemplates(queryParams),
    placeholderData: (prev) => prev,
  });

  const items = data?.data || [];
  const total = data?.meta?.total || 0;

  const filterFields = [
    { key: 'isActive', label: 'All Statuses', type: 'select' as const, options: [
      { value: 'true', label: 'Active' },
      { value: 'false', label: 'Inactive' },
    ]},
  ];

  const duplicateMutation = useMutation({
    mutationFn: (id: string) => checklistService.cloneTemplate(id),
    onSuccess: () => {
      toast.success(t('common.success'));
      queryClient.invalidateQueries({ queryKey: ['checklist-templates'] });
    },
    onError: () => toast.error(t('error.duplicateFailed')),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => checklistService.deleteTemplate(id),
    onSuccess: () => {
      toast.success(t('common.deleted'));
      queryClient.invalidateQueries({ queryKey: ['checklist-templates'] });
    },
    onError: () => toast.error(t('common.error')),
  });

  const handleDelete = async (id: string) => {
    if (!confirm(t('common.confirmDelete'))) return;
    deleteMutation.mutate(id);
  };

  const handleFilterChange = useCallback((key: string, value: string) => {
    setFilter(key, value);
    setPage(1);
  }, [setFilter]);

  const handleFilterClear = useCallback(() => {
    clearFilters();
    setPage(1);
  }, [clearFilters]);

  const handleSearch = useCallback((value: string) => {
    setFilter('search', value);
    setPage(1);
  }, [setFilter]);

  return (
    <PageHeader
      actions={
        <Button onClick={() => navigate('/checklists/new')} icon={<Plus className="h-4 w-4" />}>{t('checklist.newTemplate')}</Button>
      }
    >
      <DataTable
        columns={[
          { key: 'name', header: t('checklist.templateName'), sortable: true },
          { key: 'standard', header: t('checklist.standard'), render: (item) => item.standard?.name || item.standardId || '-' },
          { key: 'sectionsCount', header: t('checklist.section'), render: (item: ChecklistTemplate & { sectionsCount?: number; questionsCount?: number }) => item.sectionsCount ?? item.sections?.length ?? '-' },
          { key: 'questionsCount', header: t('checklist.question'), render: (item: ChecklistTemplate & { sectionsCount?: number; questionsCount?: number }) => item.questionsCount ?? '-' },
          { key: 'isActive', header: t('common.status'), render: (item) => <Badge variant={item.isActive ? 'success' : 'default'}>{item.isActive ? 'Active' : 'Inactive'}</Badge> },
          { key: 'actions', header: t('common.actions'), render: (item) => (
            <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
              <button onClick={() => navigate(`/checklists/${item.id}/edit`)} className="p-1 text-gray-400 hover:text-primary-600" title={t('common.edit')}><Edit className="h-4 w-4" /></button>
              <button onClick={() => navigate(`/checklists/${item.id}/execute`)} className="p-1 text-gray-400 hover:text-ok-600" title={t('common.execute')}><Play className="h-4 w-4" /></button>
              <button onClick={() => duplicateMutation.mutate(item.id)} className="p-1 text-gray-400 hover:text-primary-600" title={t('common.copy')}><Copy className="h-4 w-4" /></button>
              <button onClick={() => handleDelete(item.id)} className="p-1 text-gray-400 hover:text-critical-600" title={t('common.delete')}><Trash2 className="h-4 w-4" /></button>
            </div>
          )},
        ]}
        data={items}
        keyExtractor={(item) => item.id}
        searchable
        searchValue={filters.search || ''}
        onSearch={handleSearch}
        loading={isLoading}
        filters={
          <div className="flex items-center gap-2">
            {Object.keys(filters).filter(k => k !== 'search').length > 0 && (
              <button onClick={handleFilterClear} className="text-xs text-primary-600 hover:underline whitespace-nowrap">{t('common.clear')}</button>
            )}
          </div>
        }
        onRowClick={(item) => navigate(`/checklists/${item.id}/edit`)}
      />
      <Pagination currentPage={page} totalPages={Math.ceil(total / limit)} total={total} pageSize={limit} onPageChange={setPage} />
    </PageHeader>
  );
}
