import api from './api';
import type { AuditProgram } from '@/types';

export const auditProgramService = {
  getAll: async (params?: Record<string, string>) => {
    const response = await api.get('/audit-programs', { params });
    return response.data;
  },

  getById: async (id: string) => {
    const response = await api.get<AuditProgram>(`/audit-programs/${id}`);
    return response.data;
  },

  create: async (data: Partial<AuditProgram>) => {
    const response = await api.post<AuditProgram>('/audit-programs', data);
    return response.data;
  },

  update: async (id: string, data: Partial<AuditProgram>) => {
    const response = await api.patch<AuditProgram>(`/audit-programs/${id}`, data);
    return response.data;
  },

  delete: async (id: string) => {
    await api.delete(`/audit-programs/${id}`);
  },

  generateSchedule: async (id: string) => {
    const response = await api.post(`/audit-programs/${id}/generate-schedule`);
    return response.data;
  },

  getMatrix: async (id: string) => {
    const response = await api.get(`/audit-programs/${id}/matrix`);
    return response.data;
  },

  getResourceReport: async (id: string) => {
    const response = await api.get(`/audit-programs/${id}/resource-report`);
    return response.data;
  },
};
