import { useTranslation } from 'react-i18next';
import { Calendar, dateFnsLocalizer, type Event, type EventWrapperProps } from 'react-big-calendar';
import { format, parse, startOfWeek, getDay } from 'date-fns';
import { enUS } from 'date-fns/locale';
import 'react-big-calendar/lib/css/react-big-calendar.css';

const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek: () => startOfWeek(new Date(), { weekStartsOn: 1 }),
  getDay,
  locales: { 'en-US': enUS },
});

interface CalendarEvent extends Event {
  id: string;
  title: string;
  start: Date;
  end: Date;
  status: string;
  auditNumber?: string;
  type?: string;
  department?: string | null;
  leadAuditor?: string | null;
  isOverdue?: boolean;
}

interface AuditCalendarProps {
  events: CalendarEvent[];
  onEventClick?: (event: CalendarEvent) => void;
}

function eventStyle(event: CalendarEvent) {
  const isOverdue = event.isOverdue || event.status === 'overdue';
  if (isOverdue)
    return 'bg-critical-100 text-critical-700 dark:bg-critical-900/30 dark:text-critical-400 border-l-2 border-critical-500';
  if (event.status === 'in_progress')
    return 'bg-warning-100 text-warning-700 dark:bg-warning-900/30 dark:text-warning-400 border-l-2 border-warning-500';
  if (event.status === 'completed')
    return 'bg-ok-100 text-ok-700 dark:bg-ok-900/30 dark:text-ok-400';
  if (event.status === 'planned' || event.status === 'scheduled')
    return 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 border-l-2 border-blue-500';
  return 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400';
}

const components = {
  eventWrapper: ({ event }: EventWrapperProps<CalendarEvent>) => (
    <div title={`${event.title}${event.department ? ` - ${event.department}` : ''}${event.leadAuditor ? ` | ${event.leadAuditor}` : ''}`}>
      <div className="text-[11px] leading-tight font-medium truncate">{event.title}</div>
      {event.department && (
        <div className="text-[10px] opacity-70 truncate">{event.department}</div>
      )}
    </div>
  ),
};

export function AuditCalendar({ events, onEventClick }: AuditCalendarProps) {
  const { i18n } = useTranslation();
  const dir = typeof i18n.dir === 'function' ? i18n.dir() : 'ltr';

  return (
    <div className="h-[500px]" dir={dir}>
      <Calendar
        localizer={localizer}
        events={events}
        startAccessor="start"
        endAccessor="end"
        onSelectEvent={onEventClick}
        views={['month', 'week', 'day']}
        defaultView="month"
        popup
        components={components}
        className="rounded-lg bg-white dark:bg-gray-900 p-4"
        eventPropGetter={(event) => ({
          className: `rounded px-2 py-1 text-xs font-medium cursor-pointer truncate ${eventStyle(event)}`,
        })}
      />
    </div>
  );
}
