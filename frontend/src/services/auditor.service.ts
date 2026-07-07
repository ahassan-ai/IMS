import api from './api';
import type { Auditor, PaginatedResponse } from '@/types';

export const auditorService = {
  getAll: async (params?: Record<string, string>) => {
    const response = await api.get<PaginatedResponse<Auditor>>('/auditors', { params });
    return response as unknown as PaginatedResponse<Auditor>;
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

  updateCertification: async (id: string, certId: string, data: Record<string, unknown>) => {
    const response = await api.patch(`/auditors/${id}/certifications/${certId}`, data);
    return response.data;
  },

  removeCertification: async (id: string, certId: string) => {
    await api.delete(`/auditors/${id}/certifications/${certId}`);
  },

  addTraining: async (id: string, data: Record<string, unknown>) => {
    const response = await api.post(`/auditors/${id}/training`, data);
    return response.data;
  },

  updateTraining: async (id: string, trainingId: string, data: Record<string, unknown>) => {
    const response = await api.patch(`/auditors/${id}/training/${trainingId}`, data);
    return response.data;
  },

  removeTraining: async (id: string, trainingId: string) => {
    await api.delete(`/auditors/${id}/training/${trainingId}`);
  },

  addCompetence: async (id: string, data: Record<string, unknown>) => {
    const response = await api.post(`/auditors/${id}/competence`, data);
    return response.data;
  },

  updateCompetence: async (id: string, compId: string, data: Record<string, unknown>) => {
    const response = await api.patch(`/auditors/${id}/competence/${compId}`, data);
    return response.data;
  },

  removeCompetence: async (id: string, compId: string) => {
    await api.delete(`/auditors/${id}/competence/${compId}`);
  },
  duplicate: async (id: string, name?: string) => {
    const response = await api.post(`/auditors/${id}/duplicate`, { name });
    return response.data;
  },
  updateStatus: async (id: string, status: string) => {
    const response = await api.patch(`/auditors/${id}/status`, { status });
    return response.data;
  },
};
