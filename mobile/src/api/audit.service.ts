import api from './client';
import type { Audit, AuditStats } from '@/types';
import type { PaginatedResponse } from '@/types/api';

export const auditService = {
  getAll: async (params?: Record<string, string>) => {
    const response = await api.get<PaginatedResponse<Audit>>('/audits', { params });
    return response.data;
  },

  getById: async (id: string) => {
    const response = await api.get<Audit>(`/audits/${id}`);
    return response.data;
  },

  getMyAudits: async (params?: Record<string, string>) => {
    const response = await api.get<PaginatedResponse<Audit>>('/audits/my', { params });
    return response.data;
  },

  updateStatus: async (id: string, status: string) => {
    const response = await api.patch<Audit>(`/audits/${id}/status`, { status });
    return response.data;
  },

  getStats: async () => {
    const response = await api.get<AuditStats>('/audits/stats/summary');
    return response.data;
  },

  sync: async (auditId: string, data: Record<string, unknown>) => {
    const response = await api.patch<Audit>(`/audits/${auditId}`, data);
    return response.data;
  },
};
