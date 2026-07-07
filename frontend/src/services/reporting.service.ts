import api from './api';
import type { ReportConfig } from '@/types';

export const reportingService = {
  generateReport: async (config: ReportConfig) => {
    const response = await api.post('/reports/generate', config);
    return response;
  },

  getReportData: async (type: string, params?: Record<string, string>) => {
    const response = await api.get(`/reports/${type}`, { params });
    return response;
  },

  getAuditSummary: async (dateRange: { from: string; to: string }) => {
    const response = await api.get('/reports/audit-summary', { params: dateRange });
    return response;
  },

  getNcrSummary: async (dateRange: { from: string; to: string }) => {
    const response = await api.get('/reports/ncr-summary', { params: dateRange });
    return response;
  },

  getCapaSummary: async (dateRange: { from: string; to: string }) => {
    const response = await api.get('/reports/capa-summary', { params: dateRange });
    return response;
  },

  getClauseCompliance: async (dateRange: { from: string; to: string }) => {
    const response = await api.get('/reports/clause-compliance', { params: dateRange });
    return response;
  },

  getDepartmentPerformance: async (dateRange: { from: string; to: string }) => {
    const response = await api.get('/reports/department-performance', { params: dateRange });
    return response;
  },

  getAuditorPerformance: async (dateRange: { from: string; to: string }) => {
    const response = await api.get('/reports/auditor-performance', { params: dateRange });
    return response;
  },

  getExecutiveSummary: async (dateRange: { from: string; to: string }) => {
    const response = await api.get('/reports/executive-summary', { params: dateRange });
    return response;
  },

  exportReport: async (config: ReportConfig) => {
    return await api.post('/reports/export', config, {
      responseType: 'blob',
    }) as Blob;
  },

  downloadReport: async (reportId: string, format: string) => {
    const blob = await api.get(`/reports/${reportId}/download/${format}`, {
      responseType: 'blob',
    }) as Blob;
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `report.${format}`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  },

  scheduleReport: async (data: Record<string, unknown>) => {
    const response = await api.post('/reports/schedule', data);
    return response;
  },

  getScheduledReports: async () => {
    const response = await api.get('/reports/scheduled');
    return response;
  },

  getReportHistory: async () => {
    const response = await api.get('/reports/history');
    return response;
  },
};
