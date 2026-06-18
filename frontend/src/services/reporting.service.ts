import api from './api';
import type { ReportConfig } from '@/types';

export const reportingService = {
  generateReport: async (config: ReportConfig) => {
    const response = await api.post('/reports/generate', config);
    return response.data;
  },

  getReportData: async (type: string, params?: Record<string, string>) => {
    const response = await api.get(`/reports/${type}`, { params });
    return response.data;
  },

  getAuditSummary: async (dateRange: { from: string; to: string }) => {
    const response = await api.get('/reports/audit-summary', { params: dateRange });
    return response.data;
  },

  getNcrSummary: async (dateRange: { from: string; to: string }) => {
    const response = await api.get('/reports/ncr-summary', { params: dateRange });
    return response.data;
  },

  getCapaSummary: async (dateRange: { from: string; to: string }) => {
    const response = await api.get('/reports/capa-summary', { params: dateRange });
    return response.data;
  },

  getClauseCompliance: async (dateRange: { from: string; to: string }) => {
    const response = await api.get('/reports/clause-compliance', { params: dateRange });
    return response.data;
  },

  getDepartmentPerformance: async (dateRange: { from: string; to: string }) => {
    const response = await api.get('/reports/department-performance', { params: dateRange });
    return response.data;
  },

  getAuditorPerformance: async (dateRange: { from: string; to: string }) => {
    const response = await api.get('/reports/auditor-performance', { params: dateRange });
    return response.data;
  },

  getExecutiveSummary: async (dateRange: { from: string; to: string }) => {
    const response = await api.get('/reports/executive-summary', { params: dateRange });
    return response.data;
  },

  exportReport: async (config: ReportConfig) => {
    const response = await api.post('/reports/export', config, {
      responseType: 'blob',
    });
    return response.data;
  },

  downloadReport: async (reportId: string, format: string) => {
    const response = await api.get(`/reports/${reportId}/download/${format}`, {
      responseType: 'blob',
    });
    const url = window.URL.createObjectURL(new Blob([response.data]));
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
    return response.data;
  },

  getScheduledReports: async () => {
    const response = await api.get('/reports/scheduled');
    return response.data;
  },

  getReportHistory: async () => {
    const response = await api.get('/reports/history');
    return response.data;
  },
};
