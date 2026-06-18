import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, Shield } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { Modal } from '@/components/ui/Modal';
import type { User, Role } from '@/types';
import toast from 'react-hot-toast';
import { userService } from '@/services/user.service';
import { roleService } from '@/services/role.service';

export default function UserDetail() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [showRoleModal, setShowRoleModal] = useState(false);
  const [roles, setRoles] = useState<Role[]>([]);
  const [selectedRoleIds, setSelectedRoleIds] = useState<Set<string>>(new Set());

  const fetchUser = () => {
    if (!id) return;
    userService.getById(id).then(setUser).finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchUser();
  }, [id]);

  const openRoleModal = async () => {
    const allRoles = await roleService.getAll();
    setRoles(allRoles);
    setSelectedRoleIds(new Set(user?.roles?.map((r) => r.id) || []));
    setShowRoleModal(true);
  };

  const handleSaveRoles = async () => {
    if (!id) return;
    try {
      const updated = await userService.assignRoles(id, Array.from(selectedRoleIds));
      setUser(updated);
      toast.success(t('common.success'));
      setShowRoleModal(false);
    } catch {
      toast.error(t('error.saveFailed'));
    }
  };

  const handleRemoveRole = async (roleId: string) => {
    if (!id) return;
    try {
      const updated = await userService.removeRole(id, roleId);
      setUser(updated);
      toast.success(t('common.success'));
    } catch {
      toast.error(t('error.saveFailed'));
    }
  };

  if (loading) return null;
  if (!user) return <p>{t('error.notFound')}</p>;

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex items-center gap-4">
        <Button variant="ghost" onClick={() => navigate('/users')} icon={<ArrowLeft className="h-4 w-4" />}>
          {t('common.back')}
        </Button>
        <h1 className="text-2xl font-bold">
          {user.firstName} {user.lastName}
        </h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card title={t('user.email')}>{user.email}</Card>
        <Card title={t('common.status')}>
          <Badge variant={user.isActive ? 'success' : 'danger'}>
            {user.isActive ? t('common.active') : t('common.inactive')}
          </Badge>
        </Card>
      </div>

      <Card>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold">{t('user.roles')}</h3>
          <Button size="sm" onClick={openRoleModal} icon={<Shield className="h-4 w-4" />}>
            {t('user.assignRoles')}
          </Button>
        </div>
        <div className="flex gap-2 flex-wrap">
          {user.roles?.length ? (
            user.roles.map((r) => (
              <div key={r.id} className="flex items-center gap-2">
                <Badge variant="info" size="md">
                  {r.name}
                </Badge>
                <button
                  onClick={() => handleRemoveRole(r.id)}
                  className="text-gray-400 hover:text-critical-600 text-sm"
                  title={t('common.remove')}
                >
                  &times;
                </button>
              </div>
            ))
          ) : (
            <span className="text-gray-400 text-sm">{t('user.noRoles')}</span>
          )}
        </div>
      </Card>

      <Modal
        isOpen={showRoleModal}
        onClose={() => setShowRoleModal(false)}
        title={t('user.assignRoles')}
        size="lg"
        footer={
          <div className="flex gap-3">
            <Button variant="outline" onClick={() => setShowRoleModal(false)}>
              {t('common.cancel')}
            </Button>
            <Button onClick={handleSaveRoles}>{t('common.save')}</Button>
          </div>
        }
      >
        <div className="space-y-2 max-h-96 overflow-y-auto">
          {roles.map((role) => (
            <label
              key={role.id}
              className="flex items-center gap-3 p-3 rounded-lg border dark:border-gray-800 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800"
            >
              <input
                type="checkbox"
                checked={selectedRoleIds.has(role.id)}
                onChange={() => {
                  const next = new Set(selectedRoleIds);
                  if (next.has(role.id)) next.delete(role.id);
                  else next.add(role.id);
                  setSelectedRoleIds(next);
                }}
                className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
              />
              <div>
                <p className="font-medium text-sm">{role.name}</p>
                {role.description && (
                  <p className="text-xs text-gray-500">{role.description}</p>
                )}
              </div>
              {role.isSystem && (
                <Badge variant="purple" size="sm">
                  <Shield className="h-3 w-3 mr-1" />
                  {t('role.system')}
                </Badge>
              )}
            </label>
          ))}
        </div>
      </Modal>
    </div>
  );
}
