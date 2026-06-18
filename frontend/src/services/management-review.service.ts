import api from './api';
import type { ManagementReview } from '@/types';

export const managementReviewService = {
  getAll: async (params?: Record<string, string>) => {
    const response = await api.get('/management-review', { params });
    return response.data;
  },
  getById: async (id: string) => {
    const response = await api.get<ManagementReview>(`/management-review/${id}`);
    return response.data;
  },
  create: async (data: Partial<ManagementReview>) => {
    const response = await api.post<ManagementReview>('/management-review', data);
    return response.data;
  },
  update: async (id: string, data: Partial<ManagementReview>) => {
    const response = await api.patch<ManagementReview>(`/management-review/${id}`, data);
    return response.data;
  },
  delete: async (id: string) => {
    await api.delete(`/management-review/${id}`);
  },
  addInput: async (id: string, data: Record<string, unknown>) => {
    const response = await api.post(`/management-review/${id}/inputs`, data);
    return response.data;
  },
  addOutput: async (id: string, data: Record<string, unknown>) => {
    const response = await api.post(`/management-review/${id}/outputs`, data);
    return response.data;
  },
  generateInputs: async (id: string) => {
    const response = await api.get(`/management-review/${id}/generate-inputs`);
    return response.data;
  },
};
