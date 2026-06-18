import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { dashboardService } from '@/services/dashboard.service';
import { Card } from '@/components/ui/Card';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import { AuditTrendChart } from '@/components/charts/AuditTrendChart';
import { FindingsPieChart } from '@/components/charts/PieChart';
import { DepartmentBarChart } from '@/components/charts/DepartmentBarChart';
import { ClauseHeatmap } from '@/components/charts/ClauseHeatmap';
import { RiskHeatMap } from '@/components/charts/RiskHeatMap';
import { KpiRow } from './components/KpiRow';
import { AuditCalendar } from './components/AuditCalendar';
import { UpcomingAuditsList } from './components/UpcomingAuditsList';
import {
  TrendingUp,
  BarChart3,
  CalendarDays,
  LayoutList,
  Shield,
  Activity,
  AlertCircle,
  Inbox,
  RefreshCw,
  Gauge,
  Map,
} from 'lucide-react';
import type { DepartmentPerformance } from '@/types';

function getProgressColor(value: number): string {
  if (value >= 80) return 'text-ok-600 dark:text-ok-400 bg-ok-50 dark:bg-ok-900/20';
  if (value >= 60) return 'text-warning-600 dark:text-warning-400 bg-warning-50 dark:bg-warning-900/20';
  return 'text-critical-600 dark:text-critical-400 bg-critical-50 dark:bg-critical-900/20';
}

function CardError({ message, onRetry }: { message?: string; onRetry?: () => void }) {
  const { t } = useTranslation();
  return (
    <div className="flex flex-col items-center justify-center h-64 gap-3 text-gray-400 dark:text-gray-500">
      <AlertCircle className="h-8 w-8" />
      <p className="text-sm">{message || t('common.errorOccurred')}</p>
      {onRetry && (
        <button onClick={onRetry} className="flex items-center gap-1.5 text-xs text-primary-600 dark:text-primary-400 hover:underline">
          <RefreshCw className="h-3.5 w-3.5" /> {t('common.retry')}
        </button>
      )}
    </div>
  );
}

function CardEmpty({ message }: { message?: string }) {
  const { t } = useTranslation();
  return (
    <div className="flex flex-col items-center justify-center h-64 gap-3 text-gray-400 dark:text-gray-500">
      <Inbox className="h-8 w-8" />
      <p className="text-sm">{message || t('common.noData')}</p>
    </div>
  );
}

function CardLoading({ height = 'h-64' }: { height?: string }) {
  return (
    <div className={`flex items-center justify-center ${height}`}>
      <LoadingSpinner size="sm" />
    </div>
  );
}

export default function DashboardPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const { data: kpis, isLoading: kpisLoading, isError: kpisError, refetch: refetchKpis } = useQuery({
    queryKey: ['dashboard', 'kpis'],
    queryFn: dashboardService.getKpis,
  });

  const { data: trends, isLoading: trendsLoading, isError: trendsError, refetch: refetchTrends } = useQuery({
    queryKey: ['dashboard', 'trends'],
    queryFn: () => dashboardService.getTrends(),
  });

  const { data: auditProgress, isLoading: progressLoading, isError: progressError, refetch: refetchProgress } = useQuery({
    queryKey: ['dashboard', 'audit-progress'],
    queryFn: dashboardService.getAuditProgress,
  });

  const { data: deptPerformance, isLoading: deptLoading, isError: deptError, refetch: refetchDept } = useQuery({
    queryKey: ['dashboard', 'department-performance'],
    queryFn: dashboardService.getDepartmentPerformance,
  });

  const { data: findingsSummary, isLoading: findingsLoading, isError: findingsError, refetch: refetchFindings } = useQuery({
    queryKey: ['dashboard', 'findings-summary'],
    queryFn: dashboardService.getFindingsSummary,
  });

  const { data: clauseHeatmap, isLoading: heatmapLoading, isError: heatmapError, refetch: refetchHeatmap } = useQuery({
    queryKey: ['dashboard', 'clause-heatmap'],
    queryFn: dashboardService.getClauseHeatmap,
  });

  const { data: riskHeatmap, isLoading: riskLoading, isError: riskError, refetch: refetchRisk } = useQuery({
    queryKey: ['dashboard', 'risk-heatmap'],
    queryFn: dashboardService.getRiskHeatmap,
  });

  const { data: execSummary, isLoading: execLoading, isError: execError, refetch: refetchExec } = useQuery({
    queryKey: ['dashboard', 'executive-summary'],
    queryFn: dashboardService.getExecutiveSummary,
  });

  const { data: calendarData, isLoading: calendarLoading, isError: calendarError } = useQuery({
    queryKey: ['dashboard', 'calendar'],
    queryFn: () => {
      const start = new Date();
      start.setMonth(start.getMonth() - 1);
      const end = new Date();
      end.setMonth(end.getMonth() + 2);
      return dashboardService.getCalendar(start.toISOString(), end.toISOString());
    },
    staleTime: 5 * 60 * 1000,
  });

  const calendarEvents = useMemo(() => (calendarData || []).map((event: any) => ({
    id: event.id,
    title: event.title,
    start: new Date(event.start),
    end: new Date(event.end),
    status: event.status,
    auditNumber: event.auditNumber,
    type: event.type,
    department: event.department,
    leadAuditor: event.leadAuditor,
    site: event.site,
    isOverdue: event.isOverdue,
  })), [calendarData]);

  const rankedDepartments = useMemo<DepartmentPerformance[]>(() => {
    if (!deptPerformance) return [];
    return [...deptPerformance].sort((a, b) => b.complianceRate - a.complianceRate);
  }, [deptPerformance]);

  const renderCard = (isLoading: boolean, isError: boolean, data: unknown, onRetry: () => void, content: React.ReactNode, height?: string) => {
    if (isLoading) return <CardLoading height={height} />;
    if (isError) return <CardError onRetry={onRetry} />;
    if (!data || (Array.isArray(data) && data.length === 0)) return <CardEmpty />;
    return content;
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
          {t('dashboard.title')}
        </h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">
          {t('app.tagline')}
        </p>
      </div>

      <KpiRow data={kpis} loading={kpisLoading} error={kpisError} onRetry={refetchKpis} />

      <Card
        title={t('dashboard.executiveDashboard')}
        subtitle={t('dashboard.executiveDashboardDesc')}
        icon={<Gauge className="h-5 w-5" />}
      >
        {execLoading ? (
          <CardLoading height="h-40" />
        ) : execError ? (
          <CardError onRetry={refetchExec} />
        ) : execSummary ? (
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-4">
            <div className="rounded-lg bg-blue-50 dark:bg-blue-900/20 p-4 text-center">
              <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">{execSummary.auditStats?.completed || 0}<span className="text-sm font-normal text-blue-400 ml-1">/ {execSummary.auditStats?.total || 0}</span></p>
              <p className="text-xs text-blue-500 mt-1">{t('auditManagement.title')}</p>
            </div>
            <div className="rounded-lg bg-ok-50 dark:bg-ok-900/20 p-4 text-center">
              <p className="text-2xl font-bold text-ok-600 dark:text-ok-400">{execSummary.yearProgress || 0}%</p>
              <p className="text-xs text-ok-500 mt-1">{t('dashboard.yearProgress')}</p>
            </div>
            <div className="rounded-lg bg-purple-50 dark:bg-purple-900/20 p-4 text-center">
              <p className="text-2xl font-bold text-purple-600 dark:text-purple-400">{execSummary.findingStats?.total || 0}</p>
              <p className="text-xs text-purple-500 mt-1">{t('findings.title')}</p>
            </div>
            <div className="rounded-lg bg-warning-50 dark:bg-warning-900/20 p-4 text-center">
              <p className="text-2xl font-bold text-warning-600 dark:text-warning-400">{execSummary.findingStats?.majorCritical || 0}</p>
              <p className="text-xs text-warning-500 mt-1">{t('dashboard.majorCriticalFindings')}</p>
            </div>
            <div className="rounded-lg bg-red-50 dark:bg-red-900/20 p-4 text-center">
              <p className="text-2xl font-bold text-red-600 dark:text-red-400">{execSummary.capaStats?.overdue || 0}</p>
              <p className="text-xs text-red-500 mt-1">{t('dashboard.overdueCapas')}</p>
            </div>
            <div className="rounded-lg bg-orange-50 dark:bg-orange-900/20 p-4 text-center">
              <p className="text-2xl font-bold text-orange-600 dark:text-orange-400">{execSummary.riskStats?.highRisk || 0}</p>
              <p className="text-xs text-orange-500 mt-1">{t('dashboard.highRiskItems')}</p>
            </div>
          </div>
        ) : (
          <CardEmpty />
        )}
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card
          title={t('dashboard.riskHeatMap')}
          subtitle={t('dashboard.riskByCategoryAndLevel')}
          icon={<Map className="h-5 w-5" />}
        >
          {renderCard(riskLoading, riskError, riskHeatmap, refetchRisk,
            <RiskHeatMap
              heatmap={riskHeatmap?.heatmap || []}
              categories={riskHeatmap?.categories || []}
              levels={riskHeatmap?.levels || []}
              overview={riskHeatmap?.overview || {}}
            />
          )}
        </Card>

        <Card
          title={t('dashboard.findingsBySeverity')}
          subtitle={t('dashboard.findingsDistribution')}
          icon={<BarChart3 className="h-5 w-5" />}
        >
          {renderCard(findingsLoading, findingsError, findingsSummary, refetchFindings,
            <FindingsPieChart data={findingsSummary!} />
          )}
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card
          title={t('dashboard.trendChart')}
          subtitle={t('dashboard.monthlyCompletionTrend')}
          icon={<TrendingUp className="h-5 w-5" />}
        >
          {renderCard(trendsLoading, trendsError, trends, refetchTrends,
            <AuditTrendChart data={trends!} />
          )}
        </Card>

        <Card
          title={t('dashboard.departmentPerformance')}
          subtitle={t('dashboard.complianceByDepartment')}
          icon={<LayoutList className="h-5 w-5" />}
        >
          {renderCard(deptLoading, deptError, deptPerformance, refetchDept,
            <DepartmentBarChart data={deptPerformance!} />
          )}
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card
          title={t('dashboard.clauseHeatmap')}
          subtitle={t('dashboard.complianceByClause')}
          icon={<Shield className="h-5 w-5" />}
        >
          {renderCard(heatmapLoading, heatmapError, clauseHeatmap, refetchHeatmap,
            <ClauseHeatmap data={clauseHeatmap!} />
          )}
        </Card>
        <Card
          title={t('dashboard.upcomingAudits')}
          icon={<CalendarDays className="h-5 w-5" />}
        >
          {calendarLoading ? (
            <CardLoading height="h-[500px]" />
          ) : calendarError ? (
            <CardError message={t('common.errorOccurred')} onRetry={() => window.location.reload()} />
          ) : calendarEvents.length === 0 ? (
            <CardEmpty />
          ) : (
            <div className="space-y-4">
              <UpcomingAuditsList
                events={calendarEvents}
                onEventClick={(event) => navigate(`/audits/${event.id}`)}
              />
              <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
                <AuditCalendar
                  events={calendarEvents}
                  onEventClick={(event) => navigate(`/audits/${event.id}`)}
                />
              </div>
            </div>
          )}
        </Card>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2">
          <Card
            title={t('dashboard.departmentRanking')}
            icon={<LayoutList className="h-5 w-5" />}
          >
            {deptLoading ? (
              <CardLoading height="h-32" />
            ) : deptError ? (
              <CardError onRetry={refetchDept} />
            ) : rankedDepartments.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-200 dark:border-gray-700">
                      <th className="px-2 py-2 text-left text-xs font-medium text-gray-500">#</th>
                      <th className="px-2 py-2 text-left text-xs font-medium text-gray-500">{t('common.department')}</th>
                      <th className="px-2 py-2 text-right text-xs font-medium text-gray-500">{t('dashboard.complianceRate')}</th>
                      <th className="px-2 py-2 text-right text-xs font-medium text-gray-500">{t('auditProgram.auditCount')}</th>
                      <th className="px-2 py-2 text-right text-xs font-medium text-gray-500">{t('findings.title')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rankedDepartments.map((dept, idx) => (
                      <tr key={dept.department} className="border-b border-gray-100 dark:border-gray-800 last:border-0">
                        <td className="px-2 py-2 text-gray-500">{idx + 1}</td>
                        <td className="px-2 py-2 font-medium text-gray-900 dark:text-gray-100 truncate max-w-[120px]">
                          {dept.department}
                        </td>
                        <td className="px-2 py-2 text-right">
                          <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${getProgressColor(dept.complianceRate)}`}>
                            {dept.complianceRate}%
                          </span>
                        </td>
                        <td className="px-2 py-2 text-right text-gray-700 dark:text-gray-300">{dept.auditCount}</td>
                        <td className="px-2 py-2 text-right text-gray-700 dark:text-gray-300">{dept.findingCount}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <CardEmpty />
            )}
          </Card>

          <Card
            title={t('dashboard.recentActivity')}
            icon={<Activity className="h-5 w-5" />}
          >
            {progressLoading ? (
              <CardLoading height="h-32" />
            ) : progressError ? (
              <CardError onRetry={refetchProgress} />
            ) : auditProgress && auditProgress.length > 0 ? (
              <div className="space-y-2 max-h-[260px] overflow-y-auto">
                {[...auditProgress].reverse().slice(0, 8).map((item) => (
                  <div key={item.month} className="flex items-center justify-between text-sm p-2 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800/40 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className={`shrink-0 w-8 h-8 rounded-lg flex items-center justify-center ${item.completed > 0 ? 'bg-ok-50 dark:bg-ok-900/20' : 'bg-gray-50 dark:bg-gray-900/20'}`}>
                        <Activity className={`h-4 w-4 ${item.completed > 0 ? 'text-ok-600 dark:text-ok-400' : 'text-gray-400 dark:text-gray-500'}`} />
                      </div>
                      <div>
                        <span className="text-gray-700 dark:text-gray-300 font-medium">
                          {typeof item.month === 'number'
                            ? new Date(0, item.month - 1).toLocaleString('default', { month: 'short' })
                            : item.month}
                        </span>
                        <div className="text-[11px] text-gray-400">
                          {item.completed}/{item.total} {t('auditManagement.title')}
                        </div>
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
            ) : (
              <CardEmpty />
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}