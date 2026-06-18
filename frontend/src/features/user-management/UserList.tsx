import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Eye, Trash2, Shield, Plus, Pencil } from 'lucide-react';
import { DataTable } from '@/components/ui/DataTable';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import type { User } from '@/types';
import toast from 'react-hot-toast';
import { userService } from '@/services/user.service';

export default function UserList() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const { data: users = [], isLoading } = useQuery({
    queryKey: ['users'],
    queryFn: () => userService.getAll(),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => userService.delete(id),
    onSuccess: () => {
      toast.success(t('common.deleted'));
      queryClient.invalidateQueries({ queryKey: ['users'] });
    },
    onError: () => toast.error(t('common.error')),
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{t('user.title')}</h1>
        <Button onClick={() => navigate('/users/new')} icon={<Plus className="h-4 w-4" />}>
          {t('user.newUser')}
        </Button>
      </div>
      <DataTable
        columns={[
          { key: 'firstName', header: t('user.firstName'), sortable: true },
          { key: 'lastName', header: t('user.lastName'), sortable: true },
          { key: 'email', header: t('user.email') },
          {
            key: 'roles',
            header: t('user.roles'),
            render: (item: User) => (
              <div className="flex gap-1 flex-wrap">
                {item.roles?.length ? (
                  item.roles.map((r) => (
                    <Badge key={r.id} variant="info" size="sm">
                      {r.name}
                    </Badge>
                  ))
                ) : (
                  <span className="text-gray-400 text-sm">{t('user.noRoles')}</span>
                )}
              </div>
            ),
          },
          {
            key: 'isActive',
            header: t('common.status'),
            render: (item: User) =>
              item.isActive ? (
                <Badge variant="success">{t('common.active')}</Badge>
              ) : (
                <Badge variant="danger">{t('common.inactive')}</Badge>
              ),
          },
          {
            key: 'actions',
            header: t('common.actions'),
            render: (item: User) => (
              <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
                <button
                  onClick={() => navigate(`/users/${item.id}`)}
                  className="p-1 text-gray-400 hover:text-primary-600"
                  title={t('common.view')}
                >
                  <Eye className="h-4 w-4" />
                </button>
                <button
                  onClick={() => navigate(`/users/${item.id}/edit`)}
                  className="p-1 text-gray-400 hover:text-primary-600"
                  title={t('common.edit')}
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  onClick={() => setDeleteId(item.id)}
                  className="p-1 text-gray-400 hover:text-critical-600"
                  title={t('common.delete')}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ),
          },
        ]}
        data={users}
        keyExtractor={(item) => item.id}
        searchable
        loading={isLoading}
        onRowClick={(item) => navigate(`/users/${item.id}`)}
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
