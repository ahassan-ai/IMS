import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, Edit } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Tabs } from '@/components/ui/Tabs';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { Badge } from '@/components/ui/Badge';
import type { Meeting } from '@/types';
import { meetingService } from '@/services/meeting.service';

export default function MeetingDetail() {
  const { t } = useTranslation();
  const { id } = useParams();
  const navigate = useNavigate();
  const [meeting, setMeeting] = useState<Meeting | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      meetingService.getById(id).then(setMeeting).finally(() => setLoading(false));
    }
  }, [id]);

  if (loading || !meeting) return <div className="p-8 text-center text-gray-500">{t('common.loading')}</div>;

  const tabs = [
    { id: 'details', label: t('common.details'), content: (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card title={t('meeting.meetingNumber')} value={meeting.meetingNumber} />
          <Card title={t('common.title')} value={meeting.title} />
          <Card title={t('meeting.meetingType')} value={meeting.meetingType ? <Badge variant="info">{meeting.meetingType}</Badge> : '-'} />
          <Card title={t('meeting.date')} value={new Date(meeting.date).toLocaleDateString()} />
          <Card title={t('meeting.time')} value={meeting.startTime && meeting.endTime ? `${meeting.startTime} - ${meeting.endTime}` : meeting.startTime || meeting.endTime || '-'} />
          <Card title={t('meeting.location')} value={meeting.location || '-'} />
          <Card title={t('common.status')} value={<StatusBadge status={meeting.status} type="meeting" />} />
          <Card title={t('meeting.attendees')} value={meeting.attendees ? Object.keys(meeting.attendees).length.toString() : '0'} />
        </div>
        {meeting.attendees && Object.keys(meeting.attendees).length > 0 && (
          <Card title={t('meeting.attendees')}>
            <pre className="text-sm text-gray-600 dark:text-gray-400 whitespace-pre-wrap">{JSON.stringify(meeting.attendees, null, 2)}</pre>
          </Card>
        )}
      </div>
    )},
    { id: 'minutes', label: t('meeting.minutes'), content: (
      <div className="space-y-3">
        {(meeting.minutes || []).length === 0 ? (
          <div className="text-center py-8 text-gray-500">{t('common.noData')}</div>
        ) : (
          (meeting.minutes || []).map((min, i) => (
            <div key={i} className="bg-white dark:bg-gray-900 rounded-xl border dark:border-gray-800 p-4">
              <p className="font-medium text-gray-900 dark:text-gray-100">{min.discussion}</p>
              <p className="text-sm text-gray-500 mt-1">{t('meeting.responsiblePerson')}: {(min as any).responsiblePerson?.fullName || (min as any).responsiblePersonId || '-'}</p>
            </div>
          ))
        )}
      </div>
    )},
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={() => navigate('/meetings')} icon={<ArrowLeft className="h-4 w-4" />}>{t('common.back')}</Button>
          <h1 className="text-2xl font-bold">{meeting.title}</h1>
        </div>
        <Button onClick={() => navigate(`/meetings/${id}/edit`)} icon={<Edit className="h-4 w-4" />}>{t('common.edit')}</Button>
      </div>
      <Tabs tabs={tabs} defaultTab="details" />
    </div>
  );
}
