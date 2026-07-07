import { useMemo, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Settings2, Gauge, TrendingUp, BarChart3, Map, Shield, CalendarDays, LayoutList, Activity, AlertTriangle, LineChart, AlertOctagon } from 'lucide-react';
import { dashboardService } from '@/services/dashboard.service';
import { Skeleton, SkeletonChart } from '@/components/ui/Skeleton';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/Button';
import { AuditTrendChart } from '@/components/charts/AuditTrendChart';
import { FindingsPieChart } from '@/components/charts/PieChart';
import { DepartmentBarChart } from '@/components/charts/DepartmentBarChart';
import { ClauseHeatmap } from '@/components/charts/ClauseHeatmap';
import { RiskHeatMap } from '@/components/charts/RiskHeatMap';
import { KpiRow } from './components/KpiRow';
import { AuditCalendar } from './components/AuditCalendar';
import { UpcomingAuditsList } from './components/UpcomingAuditsList';
import { DashboardCustomizer } from './components/DashboardCustomizer';
import { ForecastWidget } from './components/ForecastWidget';
import { AnomalyWidget } from './components/AnomalyWidget';
import { PredictiveSummaryWidget } from './components/PredictiveSummaryWidget';
import { useDashboardWidgets } from '@/hooks/useDashboardWidgets';
import type { DepartmentPerformance, DashboardCalendarEvent } from '@/types';
import { clsx } from 'clsx';

const WIDGET_SPANS: Record<string, string> = {
  'executive-summary': 'col-span-12',
  'kpi-row': 'col-span-12',
  'trend-chart': 'col-span-12 lg:col-span-6',
  'department-performance': 'col-span-12 lg:col-span-6',
  'findings-pie': 'col-span-12 lg:col-span-4',
  'risk-heatmap': 'col-span-12 lg:col-span-8',
  'clause-heatmap': 'col-span-12 lg:col-span-6',
  'department-ranking': 'col-span-12 lg:col-span-6',
  'upcoming-audits': 'col-span-12 lg:col-span-6',
  'recent-activity': 'col-span-12 lg:col-span-6',
  'predictive-analytics': 'col-span-12 lg:col-span-6',
  'anomaly-detection': 'col-span-12 lg:col-span-6',
  'forecast-chart': 'col-span-12',
  'risk-based-schedule': 'col-span-12',
};

function CardError({ message, onRetry }: { message?: string; onRetry?: () => void }) {
  const { t } = useTranslation();
  return (
    <div className="flex flex-col items-center justify-center h-full gap-3 text-gray-400 dark:text-gray-500">
      <AlertTriangle className="h-8 w-8" />
      <p className="text-sm">{message || t('common.errorOccurred')}</p>
      {onRetry && (
        <button onClick={onRetry} className="text-xs text-primary-600 dark:text-primary-400 hover:underline">{t('common.retry')}</button>
      )}
    </div>
  );
}

function CardEmpty({ message }: { message?: string }) {
  const { t } = useTranslation();
  return (
    <div className="flex flex-col items-center justify-center h-full gap-3 text-gray-400 dark:text-gray-500">
      <Activity className="h-8 w-8" />
      <p className="text-sm">{message || t('common.noData')}</p>
    </div>
  );
}

function CardLoading() {
  return (
    <div className="flex items-center justify-center h-full">
      <div className="space-y-3 w-full p-4">
        <Skeleton className="h-5 w-48 mx-auto" />
        <SkeletonChart />
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { widgets, visibleWidgets, customizing, setCustomizing, toggleWidget, reorder, reset } = useDashboardWidgets();

  const { data: kpis, isLoading: kpisLoading, isError: kpisError, refetch: refetchKpis } = useQuery({
    queryKey: ['dashboard', 'kpis'], queryFn: dashboardService.getKpis,
  });
  const { data: trends, isLoading: trendsLoading, isError: trendsError, refetch: refetchTrends } = useQuery({
    queryKey: ['dashboard', 'trends'], queryFn: () => dashboardService.getTrends(),
  });
  const { data: deptPerformance, isLoading: deptLoading, isError: deptError, refetch: refetchDept } = useQuery({
    queryKey: ['dashboard', 'department-performance'], queryFn: dashboardService.getDepartmentPerformance,
  });
  const { data: findingsSummary, isLoading: findingsLoading, isError: findingsError, refetch: refetchFindings } = useQuery({
    queryKey: ['dashboard', 'findings-summary'], queryFn: dashboardService.getFindingsSummary,
  });
  const { data: clauseHeatmap, isLoading: heatmapLoading, isError: heatmapError, refetch: refetchHeatmap } = useQuery({
    queryKey: ['dashboard', 'clause-heatmap'], queryFn: dashboardService.getClauseHeatmap,
  });
  const { data: riskHeatmap, isLoading: riskLoading, isError: riskError, refetch: refetchRisk } = useQuery({
    queryKey: ['dashboard', 'risk-heatmap'], queryFn: dashboardService.getRiskHeatmap,
  });
  const { data: auditProgress, isLoading: progressLoading, isError: progressError, refetch: refetchProgress } = useQuery({
    queryKey: ['dashboard', 'audit-progress'], queryFn: dashboardService.getAuditProgress,
  });
  const { data: execSummary, isLoading: execLoading, isError: execError, refetch: refetchExec } = useQuery({
    queryKey: ['dashboard', 'executive-summary'], queryFn: dashboardService.getExecutiveSummary,
  });
  const { data: calendarData, isLoading: calendarLoading, isError: calendarError, refetch: refetchCalendar } = useQuery({
    queryKey: ['dashboard', 'calendar'], queryFn: () => {
      const start = new Date(); start.setMonth(start.getMonth() - 1);
      const end = new Date(); end.setMonth(end.getMonth() + 2);
      return dashboardService.getCalendar(start.toISOString(), end.toISOString());
    }, staleTime: 5 * 60 * 1000,
  });

  const calendarEvents = useMemo(() => (calendarData || []).map((event: DashboardCalendarEvent) => ({
    id: event.id, title: event.title || '',
    start: event.start ? new Date(event.start) : new Date(),
    end: event.end ? new Date(event.end) : new Date(),
    status: event.status || '', auditNumber: event.auditNumber,
    type: event.type, department: event.department || null,
    leadAuditor: event.leadAuditor || null, site: event.site || null,
    isOverdue: event.isOverdue || false,
  })), [calendarData]);

  const rankedDepartments = useMemo<DepartmentPerformance[]>(() => {
    if (!deptPerformance) return [];
    return [...deptPerformance].sort((a, b) => b.complianceRate - a.complianceRate);
  }, [deptPerformance]);

  const renderWidgetContent = (widgetId: string): ReactNode => {
    switch (widgetId) {
      case 'executive-summary':
        return (
          <div className="p-4">
            <div className="flex items-center gap-2 mb-4">
              <Gauge className="h-5 w-5 text-primary-500" />
              <h3 className="font-semibold text-gray-900 dark:text-gray-100">{t('dashboard.executiveDashboard')}</h3>
            </div>
            {execLoading ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                {Array.from({ length: 6 }).map((_, i) => <div key={i} className="rounded-lg bg-gray-50 dark:bg-gray-800/50 p-3 space-y-2"><Skeleton className="h-7 w-14" /><Skeleton className="h-3 w-20" /></div>)}
              </div>
            ) : execError ? <CardError onRetry={refetchExec} /> : execSummary ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                <div className="rounded-lg bg-blue-50 dark:bg-blue-900/20 p-3 text-center"><p className="text-xl font-bold text-blue-600 dark:text-blue-400">{execSummary.auditStats?.completed || 0}<span className="text-sm font-normal text-blue-400 ltr:ml-1 rtl:mr-1">/ {execSummary.auditStats?.total || 0}</span></p><p className="text-xs text-blue-500 mt-1">{t('auditManagement.title')}</p></div>
                <div className="rounded-lg bg-green-50 dark:bg-green-900/20 p-3 text-center"><p className="text-xl font-bold text-green-600 dark:text-green-400">{execSummary.yearProgress || 0}%</p><p className="text-xs text-green-500 mt-1">{t('dashboard.yearProgress')}</p></div>
                <div className="rounded-lg bg-purple-50 dark:bg-purple-900/20 p-3 text-center"><p className="text-xl font-bold text-purple-600 dark:text-purple-400">{execSummary.findingStats?.total || 0}</p><p className="text-xs text-purple-500 mt-1">{t('findings.title')}</p></div>
                <div className="rounded-lg bg-amber-50 dark:bg-amber-900/20 p-3 text-center"><p className="text-xl font-bold text-amber-600 dark:text-amber-400">{execSummary.findingStats?.majorCritical || 0}</p><p className="text-xs text-amber-500 mt-1">{t('dashboard.majorCriticalFindings')}</p></div>
                <div className="rounded-lg bg-red-50 dark:bg-red-900/20 p-3 text-center"><p className="text-xl font-bold text-red-600 dark:text-red-400">{execSummary.capaStats?.overdue || 0}</p><p className="text-xs text-red-500 mt-1">{t('dashboard.overdueCapas')}</p></div>
                <div className="rounded-lg bg-orange-50 dark:bg-orange-900/20 p-3 text-center"><p className="text-xl font-bold text-orange-600 dark:text-orange-400">{execSummary.riskStats?.highRisk || 0}</p><p className="text-xs text-orange-500 mt-1">{t('dashboard.highRiskItems')}</p></div>
              </div>
            ) : <CardEmpty />}
          </div>
        );
      case 'kpi-row':
        return <KpiRow data={kpis} loading={kpisLoading} error={kpisError} onRetry={refetchKpis} />;
      case 'trend-chart':
        return (
          <div className="p-4">
            <div className="flex items-center gap-2 mb-3"><TrendingUp className="h-5 w-5 text-primary-500" /><h3 className="font-semibold text-gray-900 dark:text-gray-100">{t('dashboard.trendChart')}</h3></div>
            {trendsLoading ? <CardLoading /> : trendsError ? <CardError onRetry={refetchTrends} /> : !trends?.length ? <CardEmpty /> : <AuditTrendChart data={trends!} />}
          </div>
        );
      case 'department-performance':
        return (
          <div className="p-4">
            <div className="flex items-center gap-2 mb-3"><BarChart3 className="h-5 w-5 text-primary-500" /><h3 className="font-semibold text-gray-900 dark:text-gray-100">{t('dashboard.departmentPerformance')}</h3></div>
            {deptLoading ? <CardLoading /> : deptError ? <CardError onRetry={refetchDept} /> : !deptPerformance?.length ? <CardEmpty /> : <DepartmentBarChart data={deptPerformance!} />}
          </div>
        );
      case 'findings-pie':
        return (
          <div className="p-4">
            <div className="flex items-center gap-2 mb-3"><BarChart3 className="h-5 w-5 text-primary-500" /><h3 className="font-semibold text-gray-900 dark:text-gray-100">{t('dashboard.findingsBySeverity')}</h3></div>
            {findingsLoading ? <CardLoading /> : findingsError ? <CardError onRetry={refetchFindings} /> : !findingsSummary?.length ? <CardEmpty /> : <FindingsPieChart data={findingsSummary!} />}
          </div>
        );
      case 'risk-heatmap':
        return (
          <div className="p-4">
            <div className="flex items-center gap-2 mb-3"><Map className="h-5 w-5 text-primary-500" /><h3 className="font-semibold text-gray-900 dark:text-gray-100">{t('dashboard.riskHeatMap')}</h3></div>
            {riskLoading ? <CardLoading /> : riskError ? <CardError onRetry={refetchRisk} /> : !riskHeatmap ? <CardEmpty /> : <RiskHeatMap heatmap={riskHeatmap?.heatmap || []} categories={riskHeatmap?.categories || []} levels={riskHeatmap?.levels || []} overview={riskHeatmap?.overview || { total: 0, highCount: 0, mediumCount: 0, lowCount: 0, openCount: 0, mitigatedCount: 0, closedCount: 0 }} />}
          </div>
        );
      case 'clause-heatmap':
        return (
          <div className="p-4">
            <div className="flex items-center gap-2 mb-3"><Shield className="h-5 w-5 text-primary-500" /><h3 className="font-semibold text-gray-900 dark:text-gray-100">{t('dashboard.clauseHeatmap')}</h3></div>
            {heatmapLoading ? <CardLoading /> : heatmapError ? <CardError onRetry={refetchHeatmap} /> : !clauseHeatmap?.length ? <CardEmpty /> : <ClauseHeatmap data={clauseHeatmap!} />}
          </div>
        );
      case 'department-ranking':
        return (
          <div className="p-4">
            <div className="flex items-center gap-2 mb-3"><LayoutList className="h-5 w-5 text-primary-500" /><h3 className="font-semibold text-gray-900 dark:text-gray-100">{t('dashboard.departmentRanking')}</h3></div>
            {deptLoading ? <CardLoading /> : deptError ? <CardError onRetry={refetchDept} /> : rankedDepartments.length > 0 ? (
              <table className="w-full text-sm">
                <thead><tr className="border-b dark:border-gray-700"><th className="px-2 py-1.5 text-left text-xs font-medium text-gray-500">#</th><th className="px-2 py-1.5 text-left text-xs font-medium text-gray-500">{t('common.department')}</th><th className="px-2 py-1.5 text-right text-xs font-medium text-gray-500">{t('dashboard.complianceRate')}</th><th className="px-2 py-1.5 text-right text-xs font-medium text-gray-500">{t('auditProgram.auditCount')}</th><th className="px-2 py-1.5 text-right text-xs font-medium text-gray-500">{t('findings.title')}</th></tr></thead>
                <tbody>{rankedDepartments.map((dept, idx) => (
                  <tr key={dept.department} className="border-b dark:border-gray-800 last:border-0 hover:bg-gray-50 dark:hover:bg-gray-800/30 transition-colors"><td className="px-2 py-1.5 text-gray-500">{idx + 1}</td><td className="px-2 py-1.5 font-medium text-gray-900 dark:text-gray-100 truncate max-w-[120px]">{dept.department}</td><td className="px-2 py-1.5 text-right"><span className={clsx('px-1.5 py-0.5 rounded-full text-xs font-medium', dept.complianceRate >= 80 ? 'bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400' : dept.complianceRate >= 60 ? 'bg-amber-50 dark:bg-amber-900/20 text-amber-600 dark:text-amber-400' : 'bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400')}>{dept.complianceRate}%</span></td><td className="px-2 py-1.5 text-right text-gray-700 dark:text-gray-300">{dept.auditCount}</td><td className="px-2 py-1.5 text-right text-gray-700 dark:text-gray-300">{dept.findingCount}</td></tr>
                ))}</tbody>
              </table>
            ) : <CardEmpty />}
          </div>
        );
      case 'upcoming-audits':
        return (
          <div className="p-4">
            <div className="flex items-center gap-2 mb-3"><CalendarDays className="h-5 w-5 text-primary-500" /><h3 className="font-semibold text-gray-900 dark:text-gray-100">{t('dashboard.upcomingAudits')}</h3></div>
            {calendarLoading ? <CardLoading /> : calendarError ? <CardError onRetry={refetchCalendar} /> : calendarEvents.length === 0 ? <CardEmpty /> : (
              <><UpcomingAuditsList events={calendarEvents} onEventClick={(event) => navigate(`/audits/${event.id}`)} /><div className="mt-3 border-t dark:border-gray-700 pt-3"><AuditCalendar events={calendarEvents} onEventClick={(event) => navigate(`/audits/${event.id}`)} /></div></>
            )}
          </div>
        );
      case 'recent-activity':
        return (
          <div className="p-4">
            <div className="flex items-center gap-2 mb-3"><Activity className="h-5 w-5 text-primary-500" /><h3 className="font-semibold text-gray-900 dark:text-gray-100">{t('dashboard.recentActivity')}</h3></div>
            {progressLoading ? <CardLoading /> : progressError ? <CardError onRetry={refetchProgress} /> : auditProgress && auditProgress.length > 0 ? (
              <div className="space-y-2">
                {[...auditProgress].reverse().slice(0, 8).map((item) => (
                  <div key={item.month} className="flex items-center justify-between text-sm p-2 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800/40 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className={`shrink-0 w-8 h-8 rounded-lg flex items-center justify-center ${item.completed > 0 ? 'bg-green-50 dark:bg-green-900/20' : 'bg-gray-50 dark:bg-gray-900/20'}`}>
                        <Activity className={`h-4 w-4 ${item.completed > 0 ? 'text-green-600 dark:text-green-400' : 'text-gray-400 dark:text-gray-500'}`} />
                      </div>
                      <div>
                        <span className="text-gray-700 dark:text-gray-300 font-medium">
                          {new Date(0, item.month - 1).toLocaleString('default', { month: 'short' })}
                        </span>
                        <div className="text-[11px] text-gray-400">{item.completed}/{item.total} {t('auditManagement.title')}</div>
                      </div>
                    </div>
                    <div className="shrink-0 w-12 h-12 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
                      <span className={`text-xs font-bold ${item.total > 0 ? 'text-gray-700 dark:text-gray-300' : 'text-gray-400'}`}>
                        {item.total > 0 ? Math.round((item.completed / item.total) * 100) : 0}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : <CardEmpty />}
          </div>
        );
      case 'predictive-analytics':
        return (
          <div className="p-4">
            <div className="flex items-center gap-2 mb-3"><LineChart className="h-5 w-5 text-primary-500" /><h3 className="font-semibold text-gray-900 dark:text-gray-100">{t('dashboard.predictiveAnalytics')}</h3></div>
            <PredictiveSummaryWidget />
          </div>
        );
      case 'anomaly-detection':
        return (
          <div className="p-4">
            <div className="flex items-center gap-2 mb-3"><AlertOctagon className="h-5 w-5 text-primary-500" /><h3 className="font-semibold text-gray-900 dark:text-gray-100">{t('dashboard.anomalyDetection')}</h3></div>
            <AnomalyWidget />
          </div>
        );
      case 'forecast-chart':
        return (
          <div className="p-4">
            <div className="flex items-center gap-2 mb-3"><TrendingUp className="h-5 w-5 text-primary-500" /><h3 className="font-semibold text-gray-900 dark:text-gray-100">{t('dashboard.forecastChart')}</h3></div>
            <ForecastWidget />
          </div>
        );
      case 'risk-based-schedule':
        return (
          <div className="p-4">
            <div className="flex items-center gap-2 mb-3"><CalendarDays className="h-5 w-5 text-primary-500" /><h3 className="font-semibold text-gray-900 dark:text-gray-100">{t('dashboard.riskBasedSchedule')}</h3></div>
            <CardEmpty message={t('common.noData')} />
          </div>
        );
      default:
        return <CardEmpty />;
    }
  };

  const pageActions = (
    <div className="flex gap-2">
      <Button variant="outline" size="sm" onClick={() => navigate('/predictive-analytics')}>
        <LineChart className="h-4 w-4" />
        <span className="hidden sm:inline ltr:ml-2 rtl:mr-2">Analytics</span>
      </Button>
      <Button variant="outline" size="sm" onClick={() => setCustomizing(true)}>
        <Settings2 className="h-4 w-4" />
        <span className="hidden sm:inline ltr:ml-2 rtl:mr-2">{t('common.customize')}</span>
      </Button>
    </div>
  );

  return (
    <>
      <PageHeader actions={pageActions}>
        <div className="grid grid-cols-12 gap-3 sm:gap-5">
          {visibleWidgets.map((w) => (
            <div key={w.id} className={clsx(WIDGET_SPANS[w.id] || 'col-span-12', w.id === 'kpi-row' ? '' : 'bg-white dark:bg-gray-900 rounded-xl border dark:border-gray-800 shadow-sm hover:shadow-md hover:border-gray-300 dark:hover:border-gray-700 transition-all duration-200')}>
              {renderWidgetContent(w.id)}
            </div>
          ))}
        </div>
      </PageHeader>
      {customizing && (
        <DashboardCustomizer
          widgets={widgets}
          onToggle={toggleWidget}
          onReorder={reorder}
          onReset={reset}
          onClose={() => setCustomizing(false)}
        />
      )}
    </>
  );
}
