import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Calendar, Clock, Building2, Shield, Loader2, RefreshCw, ArrowRight } from 'lucide-react';
import { clsx } from 'clsx';
import { useNavigate } from 'react-router-dom';
import { aiService } from '@/services/ai.service';
import { riskService } from '@/services/risk.service';
import { auditService } from '@/services/audit.service';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';

interface ScheduledAudit {
  department: string;
  auditType: string;
  priorityScore: number;
  suggestedDate: string;
  rationale: string;
}

export function AuditScheduleWidget() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const [schedules, setSchedules] = useState<ScheduledAudit[]>([]);
  const [loading, setLoading] = useState(false);
  const [expanded, setExpanded] = useState(false);

  const fetchSchedule = async () => {
    setLoading(true);
    try {
      const [riskData, auditData] = await Promise.all([
        riskService.getAll({ limit: '50', sortBy: 'riskLevel', sortOrder: 'DESC' }),
        auditService.getAll({ limit: '50', sortBy: 'createdAt', sortOrder: 'DESC' }),
      ]);
      const risks = riskData?.data || riskData || [];
      const audits = auditData?.data || auditData || [];
      const result = await aiService.scheduleAudits({
        riskData: JSON.stringify(Array.isArray(risks) ? risks : []),
        auditData: JSON.stringify(Array.isArray(audits) ? audits : []),
        language: i18n.language,
      });
      const data = result?.structuredData || result as unknown as Record<string, unknown>;
      const list = (data?.schedule || data?.items || [data]) as ScheduledAudit[];
      setSchedules(list.filter(Boolean));
    } catch {
      setSchedules([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSchedule();
  }, []);

  const displaySchedules = expanded ? schedules : schedules.slice(0, 3);

  return (
    <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 p-4">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Calendar className="h-5 w-5 text-indigo-500" />
          <h3 className="font-semibold text-sm">{t('dashboard.riskBasedSchedule') || 'Risk-Based Audit Schedule'}</h3>
        </div>
        <Button variant="ghost" size="sm" onClick={fetchSchedule} disabled={loading} className="p-1">
          <RefreshCw className={clsx('h-4 w-4', loading && 'animate-spin')} />
        </Button>
      </div>
      {loading ? (
        <div className="flex items-center justify-center py-8">
          <Loader2 className="h-6 w-6 animate-spin text-gray-400" />
        </div>
      ) : displaySchedules.length === 0 ? (
        <p className="text-sm text-gray-400 text-center py-4">{t('dashboard.noSchedule') || 'No schedule suggestions yet'}</p>
      ) : (
        <div className="space-y-2">
          {displaySchedules.map((s, i) => (
            <div key={i} className="p-3 rounded-lg border border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
              <div className="flex items-start justify-between">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <Building2 className="h-3.5 w-3.5 text-gray-400 flex-shrink-0" />
                    <span className="font-medium text-sm truncate">{s.department}</span>
                  </div>
                  <div className="flex items-center gap-2 mt-1">
                    <Shield className="h-3 w-3 text-gray-400" />
                    <span className="text-xs text-gray-500">{s.auditType}</span>
                  </div>
                </div>
                {s.priorityScore && (
                  <Badge variant={s.priorityScore >= 8 ? 'danger' : s.priorityScore >= 5 ? 'warning' : 'info'}>
                    P{s.priorityScore}
                  </Badge>
                )}
              </div>
              {s.suggestedDate && (
                <div className="flex items-center gap-1 mt-1.5 text-xs text-gray-400">
                  <Clock className="h-3 w-3" />
                  <span>{s.suggestedDate}</span>
                </div>
              )}
              {s.rationale && (
                <p className="text-xs text-gray-400 mt-1 line-clamp-1">{s.rationale}</p>
              )}
            </div>
          ))}
          {schedules.length > 3 && (
            <button onClick={() => setExpanded(!expanded)} className="text-xs text-primary-600 hover:underline w-full text-center mt-1">
              {expanded ? t('common.less') : `${t('common.more')} (${schedules.length - 3})`}
            </button>
          )}
        </div>
      )}
      <button
        onClick={() => navigate('/audit-planning')}
        className="flex items-center justify-center gap-1 mt-3 text-xs text-primary-600 hover:underline w-full"
      >
        {t('audit.viewFullSchedule') || 'View Full Schedule'} <ArrowRight className="h-3 w-3" />
      </button>
    </div>
  );
}
