import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, ArrowRight, Save, Shield, Loader2, BookOpen } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { StatusInfoPopover } from '@/components/ui/StatusInfoPopover';
import type { Role, Permission } from '@/types';
import toast from 'react-hot-toast';
import { useQueryClient } from '@tanstack/react-query';
import { roleService } from '@/services/role.service';

const MODULES = ['audit', 'finding', 'ncr', 'capa', 'program', 'checklist', 'report', 'user', 'role', 'document', 'risk', 'system'];
const ACTIONS = ['create', 'read', 'update', 'delete', 'approve', 'verify'];

export default function RoleForm() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams();
  const queryClient = useQueryClient();
  const isEdit = !!id;
  const [nextStatus, setNextStatus] = useState('');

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

  const handleAdvanceStatus = async () => {
    if (!nextStatus || !isEdit) return;
    try {
      await roleService.updateStatus(id!, nextStatus);
      toast.success(t('common.success'));
      setNextStatus('');
    } catch {
      toast.error(t('error.updateFailed'));
    }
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
      queryClient.invalidateQueries({ queryKey: ['roles'] });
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

  const statuses = [
    { key: 'active', bg: 'bg-green-50 dark:bg-green-900/30', text: 'text-green-700 dark:text-green-400', dot: 'bg-green-600' },
    { key: 'inactive', bg: 'bg-gray-100 dark:bg-gray-800', text: 'text-gray-600 dark:text-gray-400', dot: 'bg-gray-400' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" onClick={() => navigate('/roles')} icon={<ArrowLeft className="h-4 w-4" />}>
          {t('common.back')}
        </Button>
        <h1 className="text-2xl font-bold">
          {isEdit ? t('role.editRole') : t('role.newRole')}
        </h1>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-6">
          <div className="space-y-6">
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
          </div>

          <div>
            <div className="bg-white dark:bg-gray-900 rounded-xl border dark:border-gray-800 p-5 sticky top-4 space-y-4">
              <h3 className="text-xs font-bold text-gray-900 dark:text-gray-100 uppercase tracking-wider">
                {t('auditManagement.workflowActions')}
              </h3>

              <div className="flex flex-col gap-2">
                <Button
                  type="submit"
                  disabled={saving}
                  variant="outline"
                  className="w-full justify-center"
                  icon={saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                >
                  {saving ? t('common.saving') : t('common.save')}
                </Button>
              </div>

              {isEdit && (
                <div className="border-t dark:border-gray-700 pt-4">
                  <p className="text-xs font-semibold text-gray-900 dark:text-gray-100 mb-3">
                    {t('auditManagement.advanceStatus')}
                  </p>
                  <div className="mb-2 flex items-center gap-2">
                    <select
                      value={nextStatus}
                      onChange={(e) => setNextStatus(e.target.value)}
                      className="flex-1 rounded-lg border border-gray-300 bg-white px-3 py-2 text-xs dark:bg-gray-900 dark:border-gray-600 dark:text-gray-100"
                    >
                      <option value="">{t('auditManagement.selectNextStatus')}</option>
                      <option value="active">{t('role.status.active')}</option>
                      <option value="inactive">{t('role.status.inactive')}</option>
                    </select>
                  </div>
                  <Button
                    variant="secondary"
                    className="w-full justify-center text-xs"
                    icon={<ArrowRight className="h-3.5 w-3.5" />}
                    onClick={handleAdvanceStatus}
                    disabled={!nextStatus}
                  >
                    {t('auditManagement.advanceStatus')}
                  </Button>
                </div>
              )}

              <div className="border-t dark:border-gray-700 pt-4">
                <p className="text-xs font-semibold text-gray-900 dark:text-gray-100 mb-3">
                  {t('auditManagement.statusFlow')}
                </p>
                <div className="flex flex-col gap-[3px] text-xs text-gray-400">
                  {statuses.map((s, i) => (
                    <div key={s.key}>
                      <div className="flex items-center gap-1.5">
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${s.bg} ${s.text}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${s.dot}`} />
                          {t(`role.status.${s.key}`)}
                        </span>
                        <StatusInfoPopover status={s.key} type="role" />
                      </div>
                      {i < statuses.length - 1 && <div className="pl-[10px] text-gray-300 dark:text-gray-600 text-xs leading-none">↓</div>}
                    </div>
                  ))}
                </div>
              </div>

              <div className="border-t dark:border-gray-700 pt-4">
                <p className="text-xs font-semibold text-gray-900 dark:text-gray-100 mb-3 flex items-center gap-1.5">
                  <BookOpen className="h-3.5 w-3.5" />
                  {t('auditManagement.referenceData')}
                </p>
                <div className="space-y-1.5">
                  {statuses.map((s) => {
                    const action = t(`role.referenceData.${s.key}.action`, { defaultValue: '' });
                    const responsible = t(`role.referenceData.${s.key}.responsible`, { defaultValue: '' });
                    if (!action && !responsible) return null;
                    return (
                      <div key={s.key} className="flex items-start gap-2 text-xs">
                        <span className={`w-1.5 h-1.5 rounded-full ${s.dot} mt-1.5 shrink-0`} />
                        <div className="flex-1 min-w-0">
                          <span className="font-medium text-gray-700 dark:text-gray-300">{t(`role.status.${s.key}`)}</span>
                          {action && <p className="text-gray-500 dark:text-gray-400 leading-relaxed mt-0.5">{action}</p>}
                          {responsible && (
                            <p className="text-gray-400 dark:text-gray-500 text-[10px] mt-0.5">
                              {t('auditManagement.responsible')}: {responsible}
                            </p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
