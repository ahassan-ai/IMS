import api from './api';
import type { Auditor } from '@/types';

export const auditorService = {
  getAll: async (params?: Record<string, string>) => {
    const response = await api.get('/auditors', { params });
    return response.data;
  },

  getById: async (id: string) => {
    const response = await api.get<Auditor>(`/auditors/${id}`);
    return response.data;
  },

  create: async (data: Partial<Auditor>) => {
    const response = await api.post<Auditor>('/auditors', data);
    return response.data;
  },

  update: async (id: string, data: Partial<Auditor>) => {
    const response = await api.patch<Auditor>(`/auditors/${id}`, data);
    return response.data;
  },

  delete: async (id: string) => {
    await api.delete(`/auditors/${id}`);
  },

  addCertification: async (id: string, data: Record<string, unknown>) => {
    const response = await api.post(`/auditors/${id}/certifications`, data);
    return response.data;
  },

  addTraining: async (id: string, data: Record<string, unknown>) => {
    const response = await api.post(`/auditors/${id}/training`, data);
    return response.data;
  },

  addCompetence: async (id: string, data: Record<string, unknown>) => {
    const response = await api.post(`/auditors/${id}/competence`, data);
    return response.data;
  },
};
