import api from './api';
import type { Ncr, PaginatedResponse } from '@/types';

export const ncrService = {
  getAll: async (params?: Record<string, string>) => {
    const response = await api.get<PaginatedResponse<Ncr>>('/ncrs', { params });
    return response as unknown as PaginatedResponse<Ncr>;
  },

  getById: async (id: string) => {
    const response = await api.get<Ncr>(`/ncrs/${id}`);
    return response.data;
  },

  create: async (data: Partial<Ncr>) => {
    const response = await api.post<Ncr>('/ncrs', data);
    return response.data;
  },

  update: async (id: string, data: Partial<Ncr>) => {
    const response = await api.patch<Ncr>(`/ncrs/${id}`, data);
    return response.data;
  },

  delete: async (id: string) => {
    await api.delete(`/ncrs/${id}`);
  },

  updateStatus: async (id: string, status: string) => {
    const response = await api.patch<Ncr>(`/ncrs/${id}/status`, { status });
    return response.data;
  },

  submitInvestigation: async (id: string, data: { findings: string; investigatedById: string }) => {
    const response = await api.post<Ncr>(`/ncrs/${id}/investigation`, data);
    return response.data;
  },

  submitVerification: async (id: string, data: { method: string; result: string; verifiedById: string }) => {
    const response = await api.post<Ncr>(`/ncrs/${id}/verification`, data);
    return response.data;
  },
  duplicate: async (id: string, name?: string) => {
    const response = await api.post(`/ncrs/${id}/duplicate`, { name });
    return response.data;
  },
};
