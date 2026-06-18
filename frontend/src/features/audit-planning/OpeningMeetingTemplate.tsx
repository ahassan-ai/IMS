import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, Save } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import toast from 'react-hot-toast';

export default function OpeningMeetingTemplate() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams();

  const handleSave = () => {
    toast.success(t('common.success'));
    navigate(`/audits/${id}`);
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={() => navigate(`/audits/${id}`)} icon={<ArrowLeft className="h-4 w-4" />}>{t('common.back')}</Button>
          <h1 className="text-2xl font-bold">{t('auditPlanning.openingMeeting')}</h1>
        </div>
        <Button onClick={handleSave} icon={<Save className="h-4 w-4" />}>{t('common.save')}</Button>
      </div>
      <div className="bg-white dark:bg-gray-900 rounded-xl border dark:border-gray-800 p-6 space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{t('auditPlanning.meetingDate')}</label>
          <input type="date" className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm dark:bg-gray-900 dark:border-gray-600" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{t('auditPlanning.attendees')}</label>
          <textarea className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm dark:bg-gray-900 dark:border-gray-600" rows={3} placeholder="List attendees" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{t('auditPlanning.openingStatement')}</label>
          <textarea className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm dark:bg-gray-900 dark:border-gray-600" rows={6} defaultValue="Meeting called to order. Introductions made. Audit scope, objectives, and criteria reviewed. Audit schedule and methodology explained. Confidentiality and safety briefing provided. Questions addressed." />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{t('auditPlanning.minutes')}</label>
          <textarea className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm dark:bg-gray-900 dark:border-gray-600" rows={4} />
        </div>
      </div>
    </div>
  );
}
