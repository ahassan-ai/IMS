import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { CalendarDays, User, Building2, MapPin, AlertCircle, ArrowRight, Hash, ClipboardList } from 'lucide-react';

interface AuditEvent {
  id: string;
  title: string;
  auditNumber?: string;
  type?: string;
  start: Date | string;
  end: Date | string;
  status: string;
  department: string | null;
  leadAuditor: string | null;
  site: string | null;
  isOverdue: boolean;
}

interface UpcomingAuditsListProps {
  events: AuditEvent[];
  onEventClick: (event: AuditEvent) => void;
}

function getRelativeDate(date: Date): string {
  const now = new Date();
  const diffMs = date.getTime() - now.getTime();
  const diffDays = Math.round(diffMs / (1000 * 60 * 60 * 24));
  if (diffDays < 0) return '';
  if (diffDays === 0) return 'today';
  if (diffDays === 1) return 'tomorrow';
  if (diffDays <= 7) return `in ${diffDays} days`;
  if (diffDays <= 30) return `in ${Math.round(diffDays / 7)} weeks`;
  return `in ${Math.round(diffDays / 30)} months`;
}

function getStatusConfig(status: string, isOverdue: boolean) {
  if (isOverdue) return {
    label: 'audit.status.overdue' as const,
    border: 'border-l-critical-500',
    bg: 'bg-critical-50 dark:bg-critical-950/40',
    badge: 'bg-critical-100 text-critical-700 dark:bg-critical-900/40 dark:text-critical-400',
    icon: AlertCircle,
    iconColor: 'text-critical-600 dark:text-critical-400',
    dot: 'bg-critical-500',
    hover: 'hover:bg-critical-50/80 dark:hover:bg-critical-950/60',
  };
  switch (status) {
    case 'in_progress': return {
      label: 'audit.status.inProgress' as const,
      border: 'border-l-warning-500',
      bg: 'bg-warning-50/30 dark:bg-warning-950/20',
      badge: 'bg-warning-100 text-warning-700 dark:bg-warning-900/40 dark:text-warning-400',
      icon: ClipboardList,
      iconColor: 'text-warning-600 dark:text-warning-400',
      dot: 'bg-warning-500',
      hover: 'hover:bg-warning-50/60 dark:hover:bg-warning-950/30',
    };
    case 'planned':
    case 'scheduled': return {
      label: 'audit.status.planned' as const,
      border: 'border-l-blue-500',
      bg: 'bg-blue-50/30 dark:bg-blue-950/20',
      badge: 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-400',
      icon: CalendarDays,
      iconColor: 'text-blue-600 dark:text-blue-400',
      dot: 'bg-blue-500',
      hover: 'hover:bg-blue-50/60 dark:hover:bg-blue-950/30',
    };
    default: return {
      label: 'audit.status.draft' as const,
      border: 'border-l-gray-400',
      bg: 'bg-gray-50/30 dark:bg-gray-900/20',
      badge: 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400',
      icon: CalendarDays,
      iconColor: 'text-gray-500 dark:text-gray-400',
      dot: 'bg-gray-400',
      hover: 'hover:bg-gray-50/60 dark:hover:bg-gray-900/30',
    };
  }
}

export function UpcomingAuditsList({ events, onEventClick }: UpcomingAuditsListProps) {
  const { t, i18n } = useTranslation();
  const locale = i18n.language === 'ar' ? 'ar-SA' : 'en-US';

  const sorted = useMemo(() => {
    return [...events]
      .filter(e => {
        const start = new Date(e.start);
        const now = new Date();
        const threeMonths = new Date();
        threeMonths.setMonth(threeMonths.getMonth() + 3);
        return (start >= now && start <= threeMonths) || e.isOverdue;
      })
      .sort((a, b) => {
        if (a.isOverdue && !b.isOverdue) return -1;
        if (!a.isOverdue && b.isOverdue) return 1;
        return new Date(a.start).getTime() - new Date(b.start).getTime();
      })
      .slice(0, 8);
  }, [events]);

  if (sorted.length === 0) return null;

  return (
    <div className="space-y-2">
      {sorted.map((event) => {
        const cfg = getStatusConfig(event.status, event.isOverdue);
        const startDate = new Date(event.start);
        const relative = event.isOverdue ? '' : getRelativeDate(startDate);
        const Icon = cfg.icon;

        return (
          <div
            key={event.id}
            onClick={() => onEventClick(event)}
            className={`group relative flex items-start gap-3 p-3 rounded-lg cursor-pointer transition-all border-l-[3px] ${cfg.border} ${cfg.bg} ${cfg.hover}`}
          >
            <div className={`shrink-0 w-10 h-10 rounded-xl flex items-center justify-center ${cfg.bg.replace('/30', '/50').replace('/20', '/40')}`}>
              <Icon className={`h-5 w-5 ${cfg.iconColor}`} />
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-gray-900 dark:text-gray-100 truncate leading-5">
                      {event.title}
                    </span>
                    <span className={`shrink-0 px-1.5 py-0.5 text-[10px] font-semibold rounded-full ${cfg.badge}`}>
                      {t(cfg.label)}
                    </span>
                  </div>
                  {event.auditNumber && (
                    <div className="flex items-center gap-1 mt-0.5">
                      <Hash className="h-3 w-3 text-gray-400 dark:text-gray-500 shrink-0" />
                      <span className="text-[11px] font-mono text-gray-500 dark:text-gray-400 truncate">
                        {event.auditNumber}
                      </span>
                    </div>
                  )}
                </div>
                <ArrowRight className="shrink-0 h-4 w-4 text-gray-300 dark:text-gray-600 group-hover:text-gray-500 dark:group-hover:text-gray-400 transition-colors mt-1" />
              </div>

              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-2 text-[11px] text-gray-500 dark:text-gray-400">
                <span className={`flex items-center gap-1.5 ${event.isOverdue ? 'text-critical-600 dark:text-critical-400 font-medium' : ''}`}>
                  <CalendarDays className={`h-3.5 w-3.5 shrink-0 ${event.isOverdue ? 'text-critical-500' : ''}`} />
                  <span>{startDate.toLocaleDateString(locale, { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                  {relative && (
                    <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400">
                      {relative}
                    </span>
                  )}
                  {event.isOverdue && (
                    <span className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider">
                      <span className="w-1.5 h-1.5 rounded-full bg-critical-500 animate-pulse" />
                      {t('audit.status.overdue')}
                    </span>
                  )}
                </span>

                {event.type && (
                  <span className="flex items-center gap-1">
                    <span className="w-1 h-1 rounded-full bg-gray-300 dark:bg-gray-600 shrink-0" />
                    <span className="truncate">{t(`auditType.${event.type}`, event.type)}</span>
                  </span>
                )}

                {event.department && (
                  <span className="flex items-center gap-1 truncate">
                    <span className="w-1 h-1 rounded-full bg-gray-300 dark:bg-gray-600 shrink-0" />
                    <Building2 className="h-3 w-3 shrink-0" />
                    <span className="truncate">{event.department}</span>
                  </span>
                )}

                {event.site && (
                  <span className="flex items-center gap-1 truncate">
                    <span className="w-1 h-1 rounded-full bg-gray-300 dark:bg-gray-600 shrink-0" />
                    <MapPin className="h-3 w-3 shrink-0" />
                    <span className="truncate">{event.site}</span>
                  </span>
                )}

                {event.leadAuditor && (
                  <span className="flex items-center gap-1 truncate">
                    <span className="w-1 h-1 rounded-full bg-gray-300 dark:bg-gray-600 shrink-0" />
                    <User className="h-3 w-3 shrink-0" />
                    <span className="truncate">{event.leadAuditor}</span>
                  </span>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
