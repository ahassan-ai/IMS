import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Edit, Copy, Trash2, Shield } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { DataTable } from '@/components/ui/DataTable';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { BulkActionBar } from '@/components/ui/BulkActionBar';
import { useFilters } from '@/hooks/useFilters';
import type { Role } from '@/types';
import toast from 'react-hot-toast';
import { roleService } from '@/services/role.service';
import { useAuthStore } from '@/stores/authStore';

export default function RoleList() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const hasRole = useAuthStore((s) => s.hasRole);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [bulkAction, setBulkAction] = useState<'delete' | null>(null);
  const { filters, setFilter } = useFilters();
  const isAdmin = hasRole('admin');

  const { data: roles = [], isLoading } = useQuery({
    queryKey: ['roles'],
    queryFn: () => roleService.getAll(),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => roleService.delete(id),
    onSuccess: () => {
      toast.success(t('common.deleted'));
      queryClient.invalidateQueries({ queryKey: ['roles'] });
    },
    onError: () => toast.error(t('common.error')),
  });

  const duplicateMutation = useMutation({
    mutationFn: (id: string) => roleService.duplicate(id),
    onSuccess: () => {
      toast.success(t('common.success'));
      queryClient.invalidateQueries({ queryKey: ['roles'] });
    },
    onError: () => toast.error(t('error.duplicateFailed')),
  });

  const bulkDuplicateMutation = useMutation({
    mutationFn: async (ids: string[]) => {
      await Promise.all(ids.map((id) => roleService.duplicate(id)));
    },
    onSuccess: () => {
      toast.success(t('common.success'));
      setSelectedIds([]);
      queryClient.invalidateQueries({ queryKey: ['roles'] });
    },
    onError: () => toast.error(t('error.duplicateFailed')),
  });

  const bulkDeleteMutation = useMutation({
    mutationFn: async (ids: string[]) => {
      await Promise.all(ids.map((id) => roleService.delete(id)));
    },
    onSuccess: () => {
      toast.success(t('common.deleted'));
      setSelectedIds([]);
      queryClient.invalidateQueries({ queryKey: ['roles'] });
    },
    onError: () => toast.error(t('error.deleteFailed')),
  });

  const handleSearch = useCallback((value: string) => {
    setFilter('search', value);
  }, [setFilter]);

  return (
    <PageHeader
      actions={
        <div className="flex items-center gap-2">
          {isAdmin && (
            <Button onClick={() => navigate('/roles/new')} icon={<Plus className="h-4 w-4" />}>
              {t('role.newRole')}
            </Button>
          )}
        </div>
      }
    >
      <DataTable
        columns={[
          { key: 'name', header: t('role.roleName'), sortable: true },
          { key: 'slug', header: t('role.slug') },
          { key: 'description', header: t('role.description') },
          {
            key: 'permissions',
            header: t('role.permissions'),
            render: (item: Role) => (
              <div className="flex gap-1 flex-wrap">
                <Badge variant="info">{item.permissions?.length || 0}</Badge>
              </div>
            ),
          },
          {
            key: 'isSystem',
            header: t('role.isSystem'),
            render: (item: Role) =>
              item.isSystem ? (
                <Badge variant="purple">
                  <Shield className="h-3 w-3 mr-1" />
                  {t('role.system')}
                </Badge>
              ) : (
                <Badge variant="default">{t('common.custom')}</Badge>
              ),
          },
          {
            key: 'actions',
            header: t('common.actions'),
            render: (item: Role) => (
              <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
                {isAdmin && (
                  <button
                    onClick={() => navigate(`/roles/${item.id}/edit`)}
                    className="p-1 text-gray-400 hover:text-primary-600"
                    title={t('common.edit')}
                  >
                    <Edit className="h-4 w-4" />
                  </button>
                )}
                {isAdmin && (
                  <button
                    onClick={() => { duplicateMutation.mutate(item.id); }}
                    className="p-1 text-gray-400 hover:text-primary-600"
                    title={t('common.copy')}
                  >
                    <Copy className="h-4 w-4" />
                  </button>
                )}
                {isAdmin && !item.isSystem && (
                  <button
                    onClick={() => setDeleteId(item.id)}
                    className="p-1 text-gray-400 hover:text-critical-600"
                    title={t('common.delete')}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            ),
          },
        ]}
        data={roles}
        keyExtractor={(item) => item.id}
        searchable
        searchValue={filters.search || ''}
        onSearch={handleSearch}
        loading={isLoading}
        selectable
        selectedIds={selectedIds}
        onSelectionChange={setSelectedIds}
        onRowClick={(item) => navigate(`/roles/${item.id}/edit`)}
      />
      <ConfirmDialog
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={() => {
          if (deleteId) deleteMutation.mutate(deleteId);
          setDeleteId(null);
        }}
        title={t('common.confirmDelete')}
        loading={deleteMutation.isPending}
      />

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
