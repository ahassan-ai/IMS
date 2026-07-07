import api from './api';
import type {
  KpiData,
  AuditProgress,
  FindingsSummary,
  DepartmentPerformance,
  TrendData,
  ClauseHeatmapData,
  DashboardCalendarEvent,
  DashboardRiskHeatmap,
  DashboardExecutiveSummary,
} from '@/types';

export const dashboardService = {
  getKpis: async () => {
    const response = await api.get<KpiData>('/dashboard/kpis');
    return response.data;
  },

  getAuditProgress: async () => {
    const response = await api.get<AuditProgress[]>('/dashboard/audit-progress');
    return response.data;
  },

  getFindingsSummary: async () => {
    const response = await api.get<FindingsSummary[]>('/dashboard/findings-summary');
    return response.data;
  },

  getDepartmentPerformance: async () => {
    const response = await api.get<DepartmentPerformance[]>('/dashboard/department-performance');
    return response.data;
  },

  getTrends: async (period?: 'quarterly' | 'yearly') => {
    const response = await api.get<TrendData[]>('/dashboard/trends', {
      params: { period },
    });
    return response.data;
  },

  getClauseHeatmap: async () => {
    const response = await api.get<ClauseHeatmapData[]>('/dashboard/clause-heatmap');
    return response.data;
  },

  getCalendar: async (start: string, end: string) => {
    const response = await api.get<DashboardCalendarEvent[]>('/dashboard/calendar', {
      params: { start, end },
    });
    return response.data;
  },

  getRiskHeatmap: async () => {
    const response = await api.get<DashboardRiskHeatmap>('/dashboard/risk-heatmap');
    return response.data;
  },

  getExecutiveSummary: async () => {
    const response = await api.get<DashboardExecutiveSummary>('/dashboard/executive-summary');
    return response.data;
  },
};
