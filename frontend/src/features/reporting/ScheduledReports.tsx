import { useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Trash2, Clock, Mail, Calendar, Play, CheckCircle, XCircle, MessageCircle } from 'lucide-react';
import { clsx } from 'clsx';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Modal } from '@/components/ui/Modal';
import { advancedReportingService } from '@/services/advanced-reporting.service';
import toast from 'react-hot-toast';
import type { ReportSchedule } from '@/types';

const CRON_PRESETS = [
  { value: '0 8 * * 1', label: 'Every Monday 8:00 AM' },
  { value: '0 8 1 * *', label: '1st of month 8:00 AM' },
  { value: '0 0 * * *', label: 'Daily midnight' },
  { value: '0 9 * * 1-5', label: 'Weekdays 9:00 AM' },
];

export default function ScheduledReports() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [searchParams] = useSearchParams();
  const prefillDefId = searchParams.get('reportDefId');

  const [showNew, setShowNew] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [newSchedule, setNewSchedule] = useState({
    reportDefId: prefillDefId || '',
    cron: '0 8 * * 1',
    recipients: '',
    format: 'pdf',
    enabled: true,
    recipientType: 'email' as 'email' | 'whatsapp',
  });

  const { data: definitions } = useQuery({ queryKey: ['report-definitions'], queryFn: advancedReportingService.getDefinitions });
  const { data: schedules } = useQuery({ queryKey: ['report-schedules'], queryFn: advancedReportingService.getSchedules });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => advancedReportingService.deleteSchedule(id),
    onSuccess: () => { toast.success(t('common.deleted')); queryClient.invalidateQueries({ queryKey: ['report-schedules'] }); },
    onError: () => toast.error(t('common.error')),
  });

  const createMutation = useMutation({
    mutationFn: () => {
      const rawRecipients = newSchedule.recipients.split(',').map(r => r.trim()).filter(Boolean);
      const recipients = newSchedule.recipientType === 'whatsapp'
        ? rawRecipients.map(r => r.startsWith('wa:') ? r : `wa:${r}`)
        : rawRecipients;
      return advancedReportingService.createSchedule({
        ...newSchedule,
        recipients,
      });
    },
    onSuccess: () => { toast.success(t('common.success')); setShowNew(false); queryClient.invalidateQueries({ queryKey: ['report-schedules'] }); },
    onError: () => toast.error(t('common.error')),
  });

  const toggleEnabled = async (schedule: ReportSchedule) => {
    try {
      await advancedReportingService.updateSchedule(schedule.id, { enabled: !schedule.enabled });
      queryClient.invalidateQueries({ queryKey: ['report-schedules'] });
    } catch { toast.error(t('common.error')); }
  };

  return (
    <PageHeader
      actions={
        <Button onClick={() => setShowNew(true)} icon={<Plus className="h-4 w-4" />}>{t('reports.newSchedule')}</Button>
      }
    >

      <div className="grid gap-4">
        {schedules?.length === 0 && (
          <div className="text-center py-16">
            <Clock className="h-12 w-12 mx-auto text-gray-300 dark:text-gray-600 mb-4" />
            <p className="text-gray-500 dark:text-gray-400">{t('reports.noSchedules')}</p>
          </div>
        )}

        {schedules?.map((s) => {
          const emailRecipients = s.recipients?.filter(r => !r.startsWith('wa:')) || [];
          const waRecipients = s.recipients?.filter(r => r.startsWith('wa:')) || [];
          return (
          <div key={s.id} className="bg-white dark:bg-gray-900 rounded-xl border dark:border-gray-800 p-5">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-3 flex-1 min-w-0">
                <div className={clsx('p-2 rounded-lg', s.enabled ? 'bg-green-100 dark:bg-green-900/30' : 'bg-gray-100 dark:bg-gray-800')}>
                  <Clock className={clsx('h-5 w-5', s.enabled ? 'text-green-600 dark:text-green-400' : 'text-gray-400')} />
                </div>
                <div className="min-w-0">
                  <h3 className="font-medium text-gray-900 dark:text-gray-100">{s.reportDef?.name || s.reportDefId}</h3>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-1 text-xs text-gray-500">
                    <span className="font-mono">{s.cron}</span>
                    <span className="uppercase">{s.format}</span>
                    {emailRecipients.length > 0 && <span className="flex items-center gap-1"><Mail className="h-3 w-3" />{emailRecipients.length}</span>}
                    {waRecipients.length > 0 && <span className="flex items-center gap-1"><MessageCircle className="h-3 w-3 text-green-500" />{waRecipients.length}</span>}
                    {s.lastRunAt && <span>Last: {new Date(s.lastRunAt).toLocaleDateString()}</span>}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button onClick={() => toggleEnabled(s)}
                  className={clsx('px-3 py-1 rounded-lg text-xs font-medium border transition-colors', s.enabled
                    ? 'bg-green-50 border-green-200 text-green-700 dark:bg-green-900/20 dark:border-green-800 dark:text-green-400'
                    : 'bg-gray-50 border-gray-200 text-gray-500 dark:bg-gray-800 dark:border-gray-700')}>
                  {s.enabled ? 'Enabled' : 'Disabled'}
                </button>
                <button onClick={() => setDeleteId(s.id)} className="p-2 text-gray-400 hover:text-red-500"><Trash2 className="h-4 w-4" /></button>
              </div>
            </div>
          </div>
          );
        })}
      </div>

      <Modal isOpen={showNew} onClose={() => setShowNew(false)} title={t('reports.newSchedule')}>
        <div className="space-y-4 p-4">
          <Select label="Report" value={newSchedule.reportDefId} onChange={e => setNewSchedule(p => ({ ...p, reportDefId: e.target.value }))}
            options={(definitions || []).map(d => ({ value: d.id, label: d.name }))} />
          <Select label="Cron Schedule" value={newSchedule.cron} onChange={e => setNewSchedule(p => ({ ...p, cron: e.target.value }))}
            options={CRON_PRESETS} />
          <div className="flex items-center gap-3 mb-2">
            <button type="button" onClick={() => setNewSchedule(p => ({ ...p, recipientType: 'email' }))}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium border transition-colors ${newSchedule.recipientType === 'email' ? 'bg-primary-50 border-primary-500 text-primary-700 dark:bg-primary-900/20 dark:border-primary-500' : 'border-gray-200 text-gray-500 dark:border-gray-700'}`}>
              <Mail className="h-4 w-4" /> Email
            </button>
            <button type="button" onClick={() => setNewSchedule(p => ({ ...p, recipientType: 'whatsapp' }))}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium border transition-colors ${newSchedule.recipientType === 'whatsapp' ? 'bg-green-50 border-green-500 text-green-700 dark:bg-green-900/20 dark:border-green-500' : 'border-gray-200 text-gray-500 dark:border-gray-700'}`}>
              <MessageCircle className="h-4 w-4" /> WhatsApp
            </button>
          </div>
          <Input label={newSchedule.recipientType === 'email' ? t('reports.recipientsEmails') : t('reports.recipientsPhones')}
            value={newSchedule.recipients}
            onChange={e => setNewSchedule(p => ({ ...p, recipients: e.target.value }))}
            placeholder={newSchedule.recipientType === 'email' ? 'email@example.com, user2@example.com' : '+966501234567, +966501234568'} />
          <Select label="Format" value={newSchedule.format} onChange={e => setNewSchedule(p => ({ ...p, format: e.target.value }))}
            options={[{ value: 'pdf', label: 'PDF' }, { value: 'excel', label: 'Excel' }]} />
          <div className="flex justify-end gap-3 pt-4">
            <Button variant="outline" onClick={() => setShowNew(false)}>{t('common.cancel')}</Button>
            <Button onClick={() => createMutation.mutate()} loading={createMutation.isPending}>{t('common.save')}</Button>
          </div>
        </div>
      </Modal>

      <ConfirmDialog isOpen={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={() => { if (deleteId) deleteMutation.mutate(deleteId); setDeleteId(null); }}
        title={t('common.confirmDelete')} loading={deleteMutation.isPending} />
    </PageHeader>
  );
}
