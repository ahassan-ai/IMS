import api from './api';
import type { Finding, PaginatedResponse } from '@/types';

export const findingService = {
  getAll: async (params?: Record<string, string>) => {
    const response = await api.get<PaginatedResponse<Finding>>('/findings', { params });
    return response as unknown as PaginatedResponse<Finding>;
  },

  getById: async (id: string) => {
    const response = await api.get<Finding>(`/findings/${id}`);
    return response.data;
  },

  create: async (data: Partial<Finding>) => {
    const response = await api.post<Finding>('/findings', data);
    return response.data;
  },

  update: async (id: string, data: Partial<Finding>) => {
    const response = await api.patch<Finding>(`/findings/${id}`, data);
    return response.data;
  },

  delete: async (id: string) => {
    await api.delete(`/findings/${id}`);
  },

  findByAudit: async (auditId: string) => {
    const response = await api.get<Finding[]>(`/findings/by-audit/${auditId}`);
    return response.data;
  },

  updateStatus: async (id: string, status: string) => {
    const response = await api.patch<Finding>(`/findings/${id}`, { status });
    return response.data;
  },

  close: async (id: string, data: { closedDate: string; evidence?: string }) => {
    const response = await api.patch<Finding>(`/findings/${id}/close`, data);
    return response.data;
  },
  duplicate: async (id: string, name?: string) => {
    const response = await api.post(`/findings/${id}/duplicate`, { name });
    return response.data;
  },
};
