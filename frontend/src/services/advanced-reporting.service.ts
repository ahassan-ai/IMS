import api from './api';
import type { ReportDefinition, ReportSchedule, ReportExecution } from '@/types';

export const advancedReportingService = {
  getEntityTypes: async (): Promise<string[]> => {
    const res = await api.get('/advanced-reports/entity-types');
    return res.data;
  },
  getEntityFields: async (entityType: string): Promise<{ key: string; label: string }[]> => {
    const res = await api.get(`/advanced-reports/entity-fields/${entityType}`);
    return res.data;
  },
  getDefinitions: async (): Promise<ReportDefinition[]> => {
    const res = await api.get('/advanced-reports/definitions');
    return res.data;
  },
  getDefinition: async (id: string): Promise<ReportDefinition> => {
    const res = await api.get(`/advanced-reports/definitions/${id}`);
    return res.data;
  },
  createDefinition: async (data: Partial<ReportDefinition>): Promise<ReportDefinition> => {
    const res = await api.post('/advanced-reports/definitions', data);
    return res.data;
  },
  updateDefinition: async (id: string, data: Partial<ReportDefinition>): Promise<ReportDefinition> => {
    const res = await api.patch(`/advanced-reports/definitions/${id}`, data);
    return res.data;
  },
  deleteDefinition: async (id: string): Promise<void> => {
    await api.delete(`/advanced-reports/definitions/${id}`);
  },
  getSchedules: async (): Promise<ReportSchedule[]> => {
    const res = await api.get('/advanced-reports/schedules');
    return res.data;
  },
  createSchedule: async (data: Partial<ReportSchedule>): Promise<ReportSchedule> => {
    const res = await api.post('/advanced-reports/schedules', data);
    return res.data;
  },
  updateSchedule: async (id: string, data: Partial<ReportSchedule>): Promise<ReportSchedule> => {
    const res = await api.patch(`/advanced-reports/schedules/${id}`, data);
    return res.data;
  },
  deleteSchedule: async (id: string): Promise<void> => {
    await api.delete(`/advanced-reports/schedules/${id}`);
  },
  getExecutions: async (reportDefId?: string, limit = 50): Promise<ReportExecution[]> => {
    const params: Record<string, string> = { limit: String(limit) };
    if (reportDefId) params.reportDefId = reportDefId;
    const res = await api.get('/advanced-reports/executions', { params });
    return res.data;
  },
  generateReport: async (reportDefId: string, format = 'pdf'): Promise<ReportExecution> => {
    const res = await api.post('/advanced-reports/generate', { reportDefId, format });
    return res.data;
  },
  emailReport: async (executionId: string, recipients: string[]): Promise<void> => {
    await api.post(`/advanced-reports/executions/${executionId}/email`, { recipients });
  },
};
