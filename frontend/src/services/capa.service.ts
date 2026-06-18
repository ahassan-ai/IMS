import api from './api';
import type { CapaRecord, EffectivenessEvaluation } from '@/types';

export const capaService = {
  getAll: async (params?: Record<string, string>) => {
    const response = await api.get('/capa', { params });
    return response.data;
  },

  getById: async (id: string) => {
    const response = await api.get<CapaRecord>(`/capa/${id}`);
    return response.data;
  },

  create: async (data: Partial<CapaRecord>) => {
    const response = await api.post<CapaRecord>('/capa', data);
    return response.data;
  },

  update: async (id: string, data: Partial<CapaRecord>) => {
    const response = await api.put<CapaRecord>(`/capa/${id}`, data);
    return response.data;
  },

  delete: async (id: string) => {
    await api.delete(`/capa/${id}`);
  },

  updateStatus: async (id: string, status: string) => {
    const response = await api.patch<CapaRecord>(`/capa/${id}/status`, { status });
    return response.data;
  },

  evaluateEffectiveness: async (id: string, data: Partial<EffectivenessEvaluation>) => {
    const response = await api.post<CapaRecord>(`/capa/${id}/effectiveness`, data);
    return response.data;
  },
};
