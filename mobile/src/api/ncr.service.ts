import api from './client';
import type { Ncr } from '@/types';
import type { PaginatedResponse, CreateNcrPayload } from '@/types/api';

export const ncrService = {
  getByAudit: async (auditId: string) => {
    const response = await api.get<Ncr[]>(`/ncrs/by-audit/${auditId}`);
    return response.data;
  },

  getById: async (id: string) => {
    const response = await api.get<Ncr>(`/ncrs/${id}`);
    return response.data;
  },

  create: async (data: CreateNcrPayload) => {
    const response = await api.post<Ncr>('/ncrs', data);
    return response.data;
  },

  updateStatus: async (id: string, status: string) => {
    const response = await api.patch<Ncr>(`/ncrs/${id}/status`, { status });
    return response.data;
  },

  getAll: async (params?: Record<string, string>) => {
    const response = await api.get<PaginatedResponse<Ncr>>('/ncrs', { params });
    return response.data;
  },
};
