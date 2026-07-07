import api from './api';
import type { AuditProgram } from '@/types';
import type { PaginatedResponse } from '@/types';

export const auditProgramService = {
  getAll: async (params?: Record<string, string>) => {
    const response = await api.get<PaginatedResponse<AuditProgram>>('/audit-programs', { params });
    return response as unknown as PaginatedResponse<AuditProgram>;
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
  duplicate: async (id: string, name?: string) => {
    const response = await api.post(`/audit-programs/${id}/duplicate`, { name });
    return response.data;
  },
  updateStatus: async (id: string, status: string) => {
    const response = await api.patch(`/audit-programs/${id}/status`, { status });
    return response.data;
  },

  getProgramStats: async (id: string) => {
    const response = await api.get(`/audit-programs/${id}/stats`);
    return response.data;
  },

  createAuditsFromSchedule: async (id: string) => {
    const response = await api.post(`/audit-programs/${id}/create-audits`);
    return response.data;
  },
};
