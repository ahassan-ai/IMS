import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, Save, Shield } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Tabs } from '@/components/ui/Tabs';
import type { Role, Permission } from '@/types';
import toast from 'react-hot-toast';
import { roleService } from '@/services/role.service';

const MODULES = ['audit', 'finding', 'ncr', 'capa', 'program', 'checklist', 'report', 'user', 'role', 'document', 'risk', 'system'];
const ACTIONS = ['create', 'read', 'update', 'delete', 'approve', 'verify'];

export default function RoleForm() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = !!id;

  const [role, setRole] = useState<Partial<Role>>({ name: '', slug: '', description: '', isSystem: false });
  const [allPermissions, setAllPermissions] = useState<Permission[]>([]);
  const [selectedPermissionIds, setSelectedPermissionIds] = useState<Set<string>>(new Set());
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      roleService.getPermissions(),
      id ? roleService.getById(id) : Promise.resolve(null),
    ]).then(([permissions, existing]) => {
      setAllPermissions(permissions);
      if (existing) {
        setRole({ name: existing.name, slug: existing.slug, description: existing.description, isSystem: existing.isSystem });
        setSelectedPermissionIds(new Set(existing.permissions?.map((p) => p.id) || []));
      }
    }).catch(() => {
      setError(t('error.loadFailed'));
    }).finally(() => setLoading(false));
  }, [id, t]);

  const togglePermission = (permId: string) => {
    const next = new Set(selectedPermissionIds);
    if (next.has(permId)) next.delete(permId);
    else next.add(permId);
    setSelectedPermissionIds(next);
  };

  const toggleModule = (module: string, checked: boolean) => {
    const modulePerms = allPermissions.filter((p) => p.module === module);
    const next = new Set(selectedPermissionIds);
    for (const perm of modulePerms) {
      if (checked) next.add(perm.id);
      else next.delete(perm.id);
    }
    setSelectedPermissionIds(next);
  };

  const moduleChecked = (module: string) => {
    const modulePerms = allPermissions.filter((p) => p.module === module);
    return modulePerms.every((p) => selectedPermissionIds.has(p.id));
  };

  const modulePartial = (module: string) => {
    const modulePerms = allPermissions.filter((p) => p.module === module);
    const selected = modulePerms.filter((p) => selectedPermissionIds.has(p.id));
    return selected.length > 0 && selected.length < modulePerms.length;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const data = {
        name: role.name!,
        slug: role.slug!,
        description: role.description,
        permissionIds: Array.from(selectedPermissionIds),
      };
      if (isEdit) {
        await roleService.update(id!, data);
      } else {
        await roleService.create(data);
      }
      toast.success(t('common.success'));
      navigate('/roles');
    } catch {
      toast.error(t('error.saveFailed'));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="flex items-center justify-center py-12"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600" /></div>;
  if (error) return <div className="text-center py-12 text-red-600">{error}</div>;

  const groupedPermissions = MODULES.map((module) => ({
    module,
    permissions: allPermissions.filter((p) => p.module === module),
  }));

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex items-center gap-4">
        <Button variant="ghost" onClick={() => navigate('/roles')} icon={<ArrowLeft className="h-4 w-4" />}>
          {t('common.back')}
        </Button>
        <h1 className="text-2xl font-bold">
          {isEdit ? t('role.editRole') : t('role.newRole')}
        </h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-white dark:bg-gray-900 rounded-xl border dark:border-gray-800 p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Input
              label={t('role.roleName')}
              required
              value={role.name}
              onChange={(e) => {
                const name = e.target.value;
                setRole({ ...role, name, slug: isEdit ? role.slug : name.toLowerCase().replace(/\s+/g, '_') });
              }}
              disabled={role.isSystem}
            />
            <Input
              label={t('role.slug')}
              required
              value={role.slug}
              onChange={(e) => setRole({ ...role, slug: e.target.value })}
              disabled={role.isSystem}
            />
          </div>
          <Input
            label={t('role.description')}
            value={role.description || ''}
            onChange={(e) => setRole({ ...role, description: e.target.value })}
          />
          {role.isSystem && (
            <div className="flex items-center gap-2 text-sm text-amber-600 bg-amber-50 dark:bg-amber-900/20 dark:text-amber-400 p-3 rounded-lg">
              <Shield className="h-4 w-4" />
              {t('role.systemRoleWarning')}
            </div>
          )}
        </div>

        <div className="bg-white dark:bg-gray-900 rounded-xl border dark:border-gray-800 p-6">
          <h2 className="text-lg font-semibold mb-4">{t('role.permissions')}</h2>
          <div className="space-y-4">
            {groupedPermissions.map(({ module, permissions }) => (
              <div key={module} className="border dark:border-gray-800 rounded-lg p-4">
                <div className="flex items-center gap-3 mb-3">
                  <input
                    type="checkbox"
                    checked={moduleChecked(module)}
                    ref={(el) => { if (el) el.indeterminate = modulePartial(module); }}
                    onChange={(e) => toggleModule(module, e.target.checked)}
                    className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                  />
                  <span className="font-medium text-sm capitalize">{module}</span>
                </div>
                <div className="flex gap-2 ml-6">
                  {ACTIONS.map((action) => {
                    const perm = permissions.find((p) => p.action === action);
                    if (!perm) return null;
                    return (
                      <label
                        key={perm.id}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-md border dark:border-gray-800 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800 text-sm"
                      >
                        <input
                          type="checkbox"
                          checked={selectedPermissionIds.has(perm.id)}
                          onChange={() => togglePermission(perm.id)}
                          className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                        />
                        {t(`role.action.${action}`)}
                      </label>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex justify-end gap-3">
          <Button variant="outline" onClick={() => navigate('/roles')}>
            {t('common.cancel')}
          </Button>
          <Button type="submit" loading={saving} icon={<Save className="h-4 w-4" />}>
            {t('common.save')}
          </Button>
        </div>
      </form>
    </div>
  );
}
