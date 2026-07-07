import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Download, Trash2, RotateCcw, Plus, Clock, Database, HardDrive, RefreshCw } from 'lucide-react';
import { adminBackupService, type BackupRecord, type BackupScheduleConfig } from '@/services/admin-backup.service';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Pagination } from '@/components/ui/Pagination';

type TabId = 'backups' | 'schedule';

export default function AdminBackupPage() {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<TabId>('backups');
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [deleteTarget, setDeleteTarget] = useState<BackupRecord | null>(null);
  const [restoreTarget, setRestoreTarget] = useState<BackupRecord | null>(null);
  const [creating, setCreating] = useState(false);

  const [scheduleForm, setScheduleForm] = useState<BackupScheduleConfig>({
    enabled: false,
    cron: '0 2 * * *',
    retention: 10,
  });

  const { data: backupsData, isLoading, refetch } = useQuery({
    queryKey: ['admin-backups', page, statusFilter],
    queryFn: () => adminBackupService.list({ page, limit: 20, status: statusFilter || undefined }),
  });

  const { data: scheduleConfig } = useQuery({
    queryKey: ['admin-backup-schedule'],
    queryFn: () => adminBackupService.getSchedule(),
  });

  useEffect(() => {
    if (scheduleConfig) setScheduleForm(scheduleConfig);
  }, [scheduleConfig]);

  const createMutation = useMutation({
    mutationFn: () => adminBackupService.create(),
    onMutate: () => setCreating(true),
    onSuccess: () => {
      toast.success('Backup started');
      queryClient.invalidateQueries({ queryKey: ['admin-backups'] });
    },
    onError: (err: Error) => toast.error(err.message || 'Failed to create backup'),
    onSettled: () => setCreating(false),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => adminBackupService.delete(id),
    onSuccess: () => {
      toast.success('Backup deleted');
      queryClient.invalidateQueries({ queryKey: ['admin-backups'] });
    },
    onError: (err: Error) => toast.error(err.message || 'Failed to delete backup'),
    onSettled: () => setDeleteTarget(null),
  });

  const restoreMutation = useMutation({
    mutationFn: (id: string) => adminBackupService.restore(id),
    onSuccess: () => toast.success('Database restored successfully'),
    onError: (err: Error) => toast.error(err.message || 'Failed to restore database'),
    onSettled: () => setRestoreTarget(null),
  });

  const scheduleMutation = useMutation({
    mutationFn: (config: BackupScheduleConfig) => adminBackupService.updateSchedule(config),
    onSuccess: () => {
      toast.success('Schedule updated');
      queryClient.invalidateQueries({ queryKey: ['admin-backup-schedule'] });
    },
    onError: (err: Error) => toast.error(err.message || 'Failed to update schedule'),
  });

  const formatSize = (bytes: number): string => {
    if (bytes === 0) return '—';
    const units = ['B', 'KB', 'MB', 'GB'];
    const i = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
    return `${(bytes / Math.pow(1024, i)).toFixed(i === 0 ? 0 : 2)} ${units[i]}`;
  };

  const formatDate = (dateStr: string): string => {
    const d = new Date(dateStr);
    return d.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

  const statusBadgeVariant = (status: string) => {
    switch (status) {
      case 'completed': return 'success' as const;
      case 'failed': return 'danger' as const;
      case 'running': return 'warning' as const;
      default: return 'default' as const;
    }
  };

  const fullName = (u?: { firstName: string; lastName: string } | null) =>
    u ? `${u.firstName} ${u.lastName}` : 'System';

  const renderBackupsTab = () => (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-2">
          <Button variant="primary" onClick={() => createMutation.mutate()} loading={creating} icon={<Plus className="h-4 w-4" />}>
            Create Backup
          </Button>
          <Button variant="secondary" onClick={() => refetch()} icon={<RefreshCw className="h-4 w-4" />}>
            Refresh
          </Button>
        </div>
        <div className="flex items-center gap-2">
          {['', 'completed', 'running', 'failed'].map((s) => (
            <button
              key={s}
              onClick={() => { setStatusFilter(s); setPage(1); }}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${
                statusFilter === s
                  ? 'bg-primary-100 text-primary-700 dark:bg-primary-900/30 dark:text-primary-400'
                  : 'text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800'
              }`}
            >
              {s ? s.charAt(0).toUpperCase() + s.slice(1) : 'All'}
            </button>
          ))}
        </div>
      </div>

      <Card>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <th className="text-left py-3 px-4 font-semibold text-gray-500 text-xs uppercase">Filename</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-500 text-xs uppercase">Size</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-500 text-xs uppercase">Type</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-500 text-xs uppercase">Status</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-500 text-xs uppercase">Created By</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-500 text-xs uppercase">Date</th>
                <th className="text-right py-3 px-4 font-semibold text-gray-500 text-xs uppercase">Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-gray-400">Loading...</td>
                </tr>
              ) : backupsData?.data.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-gray-400">
                    <Database className="h-8 w-8 mx-auto mb-2 opacity-40" />
                    No backups yet
                  </td>
                </tr>
              ) : (
                backupsData?.data.map((record) => (
                  <tr key={record.id} className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50">
                    <td className="py-3 px-4 font-medium text-gray-900 dark:text-gray-100">{record.filename}</td>
                    <td className="py-3 px-4 text-gray-500">{formatSize(record.sizeBytes)}</td>
                    <td className="py-3 px-4">
                      <Badge variant={record.type === 'scheduled' ? 'info' : 'default'}>
                        {record.type}
                      </Badge>
                    </td>
                    <td className="py-3 px-4">
                      <Badge variant={statusBadgeVariant(record.status)}>{record.status}</Badge>
                    </td>
                    <td className="py-3 px-4 text-gray-500">{fullName(record.createdBy)}</td>
                    <td className="py-3 px-4 text-gray-500 text-xs">{formatDate(record.createdAt)}</td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1">
                        {record.status === 'completed' && (
                          <>
                            <a
                              href={adminBackupService.downloadUrl(record.id)}
                              className="p-2 text-gray-400 hover:text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/20 rounded-lg transition-colors"
                              title="Download"
                            >
                              <Download className="h-4 w-4" />
                            </a>
                            <button
                              onClick={() => setRestoreTarget(record)}
                              className="p-2 text-gray-400 hover:text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-900/20 rounded-lg transition-colors"
                              title="Restore"
                            >
                              <RotateCcw className="h-4 w-4" />
                            </button>
                          </>
                        )}
                        <button
                          onClick={() => setDeleteTarget(record)}
                          className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                          title="Delete"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {backupsData && backupsData.total > backupsData.limit && (
        <Pagination
          currentPage={page}
          totalPages={Math.ceil(backupsData.total / backupsData.limit)}
          total={backupsData.total}
          pageSize={backupsData.limit}
          onPageChange={setPage}
        />
      )}

      <ConfirmDialog
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && deleteMutation.mutate(deleteTarget.id)}
        title="Delete Backup"
        message={`Are you sure you want to delete "${deleteTarget?.filename}"? This action cannot be undone.`}
        confirmLabel="Delete"
        variant="danger"
      />

      <ConfirmDialog
        isOpen={!!restoreTarget}
        onClose={() => setRestoreTarget(null)}
        onConfirm={() => restoreTarget && restoreMutation.mutate(restoreTarget.id)}
        title="Restore Database"
        message={`This will overwrite the current database with "${restoreTarget?.filename}". This action is irreversible.`}
        confirmLabel="Restore"
        variant="danger"
        loading={restoreMutation.isPending}
      />
    </div>
  );

  const renderScheduleTab = () => (
    <div className="max-w-xl space-y-6">
      <Card>
        <div className="space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-semibold text-gray-900 dark:text-gray-100">Automatic Backups</p>
              <p className="text-sm text-gray-500 mt-0.5">Periodically create database backups on a schedule</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                className="sr-only peer"
                checked={scheduleForm.enabled}
                onChange={(e) => setScheduleForm((f) => ({ ...f, enabled: e.target.checked }))}
              />
              <div className="w-9 h-5 bg-gray-200 peer-focus:outline-none rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-primary-500" />
            </label>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-gray-500 mb-1">Cron Expression</label>
            <input
              type="text"
              className="w-full px-3 py-2 border border-gray-200 dark:border-gray-700 rounded-lg bg-transparent text-gray-900 dark:text-gray-100 text-sm font-mono"
              value={scheduleForm.cron}
              onChange={(e) => setScheduleForm((f) => ({ ...f, cron: e.target.value }))}
              placeholder="0 2 * * *"
            />
            <p className="text-xs text-gray-400 mt-1">Default: 0 2 * * * (daily at 2 AM)</p>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-gray-500 mb-1">Retention (number of backups)</label>
            <input
              type="number"
              className="w-full px-3 py-2 border border-gray-200 dark:border-gray-700 rounded-lg bg-transparent text-gray-900 dark:text-gray-100 text-sm"
              value={scheduleForm.retention}
              onChange={(e) => setScheduleForm((f) => ({ ...f, retention: Math.max(1, Number(e.target.value)) }))}
              min={1}
            />
          </div>

          <Button
            variant="primary"
            onClick={() => scheduleMutation.mutate(scheduleForm)}
            loading={scheduleMutation.isPending}
          >
            Save Schedule
          </Button>
        </div>
      </Card>

      <Card>
        <div className="flex items-start gap-3">
          <Clock className="h-5 w-5 text-gray-400 mt-0.5" />
          <div>
            <p className="font-semibold text-gray-900 dark:text-gray-100">Current Schedule</p>
            <p className="text-sm text-gray-500 mt-1">
              Status: {scheduleConfig?.enabled ? 'Enabled' : 'Disabled'}
              {scheduleConfig?.enabled && <> — runs at <code className="bg-gray-100 dark:bg-gray-800 px-1.5 py-0.5 rounded text-xs font-mono">{scheduleConfig.cron}</code></>}
            </p>
            {scheduleConfig?.enabled && (
              <p className="text-sm text-gray-500">Retains up to {scheduleConfig.retention} recent backup(s)</p>
            )}
          </div>
        </div>
      </Card>
    </div>
  );

  const tabs = [
    {
      id: 'backups' as TabId,
      label: 'Backups',
      icon: <HardDrive className="h-4 w-4" />,
      content: renderBackupsTab(),
    },
    {
      id: 'schedule' as TabId,
      label: 'Schedule',
      icon: <Clock className="h-4 w-4" />,
      content: renderScheduleTab(),
    },
  ];

  return (
    <PageHeader
      actions={
        <div className="flex gap-2">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium rounded-lg transition-colors ${
                activeTab === tab.id
                  ? 'bg-primary-100 text-primary-700 dark:bg-primary-900/30 dark:text-primary-400'
                  : 'text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800'
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>
      }
    >
      <div className="pt-4">
        {tabs.find((t) => t.id === activeTab)?.content}
      </div>
    </PageHeader>
  );
}
