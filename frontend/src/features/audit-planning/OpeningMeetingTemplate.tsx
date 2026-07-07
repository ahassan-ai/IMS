import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, Save, Loader2, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { auditService } from '@/services/audit.service';
import toast from 'react-hot-toast';

export default function OpeningMeetingTemplate() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [meetingDate, setMeetingDate] = useState('');
  const [attendees, setAttendees] = useState('');
  const [openingStatement, setOpeningStatement] = useState('');
  const [minutes, setMinutes] = useState('');

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    setError(null);
    auditService.getById(id)
      .then((audit) => {
        const data = audit.openingMeeting as Record<string, unknown> | undefined;
        if (data) {
          setMeetingDate((data.meetingDate as string) || '');
          setAttendees((data.attendees as string) || '');
          setOpeningStatement((data.openingStatement as string) || '');
          setMinutes((data.minutes as string) || '');
        }
      })
      .catch(() => setError(t('common.error')))
      .finally(() => setLoading(false));
  }, [id]);

  const handleSave = async () => {
    if (!id) return;
    setSaving(true);
    try {
      await auditService.updateMeeting(id, 'openingMeeting', {
        meetingDate,
        attendees,
        openingStatement,
        minutes,
      });
      toast.success(t('common.success'));
      navigate(`/audits/${id}`);
    } catch {
      toast.error(t('common.error'));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
        <AlertTriangle className="h-12 w-12 text-red-500" />
        <p className="text-lg font-medium text-gray-900 dark:text-gray-100">{error}</p>
        <Button variant="outline" onClick={() => navigate(`/audits/${id}`)}>{t('common.back')}</Button>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={() => navigate(`/audits/${id}`)} icon={<ArrowLeft className="h-4 w-4" />}>{t('common.back')}</Button>
          <h1 className="text-2xl font-bold">{t('auditPlanning.openingMeeting')}</h1>
        </div>
        <Button onClick={handleSave} disabled={saving} icon={saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}>{t('common.save')}</Button>
      </div>
      <div className="bg-white dark:bg-gray-900 rounded-xl border dark:border-gray-800 p-6 space-y-4">
        <div>
          <label htmlFor="openingMeetingDate" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{t('auditPlanning.meetingDate')}</label>
          <input id="openingMeetingDate" name="openingMeetingDate" type="date" value={meetingDate} onChange={(e) => setMeetingDate(e.target.value)} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm dark:bg-gray-900 dark:border-gray-600" />
        </div>
        <div>
          <label htmlFor="openingAttendees" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{t('auditPlanning.attendees')}</label>
          <textarea id="openingAttendees" name="openingAttendees" value={attendees} onChange={(e) => setAttendees(e.target.value)} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm dark:bg-gray-900 dark:border-gray-600" rows={3} placeholder="List attendees" />
        </div>
        <div>
          <label htmlFor="openingStatement" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{t('auditPlanning.openingStatement')}</label>
          <textarea id="openingStatement" name="openingStatement" value={openingStatement} onChange={(e) => setOpeningStatement(e.target.value)} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm dark:bg-gray-900 dark:border-gray-600" rows={6} />
        </div>
        <div>
          <label htmlFor="openingMinutes" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{t('auditPlanning.minutes')}</label>
          <textarea id="openingMinutes" name="openingMinutes" value={minutes} onChange={(e) => setMinutes(e.target.value)} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm dark:bg-gray-900 dark:border-gray-600" rows={4} />
        </div>
      </div>
    </div>
  );
}
