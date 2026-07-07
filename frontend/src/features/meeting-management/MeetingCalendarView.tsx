import { useState, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';
import { Calendar, dateFnsLocalizer } from 'react-big-calendar';
import { format, parse, startOfWeek, getDay, startOfMonth, endOfMonth } from 'date-fns';
import { enUS } from 'date-fns/locale';
import { Loader2, AlertCircle, RefreshCw, Plus, CalendarCheck } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import FilterBar from '@/components/ui/FilterBar';
import { useFilters } from '@/hooks/useFilters';
import { meetingService } from '@/services/meeting.service';
import type { Meeting } from '@/types';
import 'react-big-calendar/lib/css/react-big-calendar.css';

const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek: () => startOfWeek(new Date(), { weekStartsOn: 1 }),
  getDay,
  locales: { 'en-US': enUS },
});

function getEventStyle(event: { status: string }) {
  if (event.status === 'cancelled')
    return { className: 'bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400 border-l-2 border-gray-400 rounded px-2 py-1 text-xs font-medium cursor-pointer' };
  if (event.status === 'in_progress')
    return { className: 'bg-warning-100 text-warning-700 dark:bg-warning-900/30 dark:text-warning-400 border-l-2 border-warning-500 rounded px-2 py-1 text-xs font-medium cursor-pointer' };
  if (event.status === 'completed')
    return { className: 'bg-ok-100 text-ok-700 dark:bg-ok-900/30 dark:text-ok-400 rounded px-2 py-1 text-xs font-medium cursor-pointer' };
  return { className: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 border-l-2 border-blue-500 rounded px-2 py-1 text-xs font-medium cursor-pointer' };
}

export default function MeetingCalendarView() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { filters, setFilter, clearFilters } = useFilters();
  const [currentDate, setCurrentDate] = useState(new Date());

  const dateRange = useMemo(() => {
    const start = startOfMonth(currentDate);
    const end = endOfMonth(currentDate);
    return { start: start.toISOString(), end: end.toISOString() };
  }, [currentDate]);

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['meetings', dateRange],
    queryFn: () => meetingService.getAll({ limit: '200' }),
  });

  const meetings: Meeting[] = (data?.data || []) as Meeting[];

  const meetingTypes = useMemo(() => {
    const types = new Set<string>();
    meetings.forEach((m) => {
      if (m.meetingType) types.add(m.meetingType);
    });
    return [...types].sort();
  }, [meetings]);

  const calendarEvents = useMemo(() => {
    return meetings
      .filter((m) => {
        if (filters.status && m.status !== filters.status) return false;
        if (filters.meetingType && m.meetingType !== filters.meetingType) return false;
        if (filters.search) {
          const q = filters.search.toLowerCase();
          if (
            !m.title.toLowerCase().includes(q) &&
            !m.meetingNumber?.toLowerCase().includes(q) &&
            !m.location?.toLowerCase().includes(q)
          )
            return false;
        }
        return true;
      })
      .map((m) => {
        const dateStr = m.date;
        const startTime = m.startTime || '00:00';
        const endTime = m.endTime || '23:59';
        const [startH, startM] = startTime.split(':').map(Number);
        const [endH, endM] = endTime.split(':').map(Number);
        const startDate = new Date(dateStr);
        startDate.setHours(startH || 0, startM || 0, 0, 0);
        const endDate = new Date(dateStr);
        endDate.setHours(endH || 23, endM || 59, 0, 0);
        if (endDate <= startDate) endDate.setHours(startDate.getHours() + 1);

        return {
          id: m.id,
          title: m.title,
          start: startDate,
          end: endDate,
          status: m.status,
          meetingNumber: m.meetingNumber,
          meetingType: m.meetingType,
          location: m.location,
          department: m.department?.name,
        };
      });
  }, [meetings, filters]);

  const handleEventClick = useCallback(
    (event: { id: string }) => {
      navigate(`/meetings/${event.id}`);
    },
    [navigate]
  );

  const handleNavigate = useCallback((date: Date) => {
    setCurrentDate(date);
  }, []);

  const filterFields = [
    {
      key: 'status',
      label: 'All Statuses',
      type: 'select' as const,
      options: [
        { value: 'scheduled', label: t('meeting.status.scheduled') },
        { value: 'in_progress', label: t('meeting.status.in_progress') },
        { value: 'completed', label: t('meeting.status.completed') },
        { value: 'cancelled', label: t('meeting.status.cancelled') },
      ],
    },
    {
      key: 'meetingType',
      label: 'Meeting Type',
      type: 'select' as const,
      options: meetingTypes.map((type) => ({ value: type, label: type })),
    },
  ];

  const handleFilterChange = useCallback(
    (key: string, value: string) => {
      setFilter(key, value);
    },
    [setFilter]
  );

  const handleFilterClear = useCallback(() => {
    clearFilters();
  }, [clearFilters]);

  const handleSearch = useCallback(
    (value: string) => {
      setFilter('search', value);
    },
    [setFilter]
  );

  const dir = typeof i18n.dir === 'function' ? i18n.dir() : 'ltr';

  if (isError) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-3 text-gray-400">
        <AlertCircle className="h-10 w-10" />
        <p className="text-sm">{t('common.errorOccurred')}</p>
        <button
          onClick={() => refetch()}
          className="flex items-center gap-1.5 text-xs text-primary-600 hover:underline"
        >
          <RefreshCw className="h-3.5 w-3.5" /> {t('common.retry')}
        </button>
      </div>
    );
  }

  return (
    <PageHeader
      actions={
        <Button onClick={() => navigate('/meetings/new')} icon={<Plus className="h-4 w-4" />}>
          {t('meeting.newMeeting')}
        </Button>
      }
    >
      <div className="bg-white dark:bg-gray-900 rounded-xl border dark:border-gray-800 overflow-hidden">
        <div className="px-4 py-3 border-b dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <CalendarCheck className="h-5 w-5 text-primary-500" />
              <h2 className="font-semibold text-gray-900 dark:text-gray-100">
                {t('meeting.calendarTitle') || 'Meeting Calendar'}
              </h2>
              <Badge variant="info">{calendarEvents.length}</Badge>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={filters.search || ''}
                onChange={(e) => handleSearch(e.target.value)}
                placeholder={t('common.search')}
                className="rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-sm dark:bg-gray-900 dark:border-gray-600 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-primary-500 w-48"
              />
              <FilterBar
                fields={filterFields}
                values={filters}
                onChange={handleFilterChange}
                onClear={handleFilterClear}
              />
            </div>
          </div>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-6 w-6 animate-spin text-primary-500" />
          </div>
        ) : (
          <div className="p-4" dir={dir}>
            <Calendar
              localizer={localizer}
              events={calendarEvents}
              startAccessor="start"
              endAccessor="end"
              onSelectEvent={handleEventClick}
              onNavigate={handleNavigate}
              views={['month', 'week', 'day', 'agenda']}
              defaultView="month"
              popup
              className="rounded-lg bg-white dark:bg-gray-900"
              eventPropGetter={getEventStyle}
              style={{ height: 600 }}
            />
          </div>
        )}

        <div className="px-4 py-3 border-t dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50">
          <div className="flex items-center gap-4 text-xs text-gray-500">
            <span className="flex items-center gap-1.5">
              <span className="inline-block w-3 h-3 rounded bg-blue-200 border-l-2 border-blue-500" />
              {t('meeting.status.scheduled')}
            </span>
            <span className="flex items-center gap-1.5">
              <span className="inline-block w-3 h-3 rounded bg-warning-200 border-l-2 border-warning-500" />
              {t('meeting.status.in_progress')}
            </span>
            <span className="flex items-center gap-1.5">
              <span className="inline-block w-3 h-3 rounded bg-ok-200" />
              {t('meeting.status.completed')}
            </span>
            <span className="flex items-center gap-1.5">
              <span className="inline-block w-3 h-3 rounded bg-gray-200 border-l-2 border-gray-400" />
              {t('meeting.status.cancelled')}
            </span>
          </div>
        </div>
      </div>
    </PageHeader>
  );
}
