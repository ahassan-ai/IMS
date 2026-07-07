import api from './api';
import type { Site } from '@/types';

export const siteService = {
  getAll: async () => {
    const response = await api.get<Site[]>('/sites');
    return response.data;
  },
  getById: async (id: string) => {
    const response = await api.get<Site>(`/sites/${id}`);
    return response.data;
  },
  create: async (data: Partial<Site>) => {
    const response = await api.post<Site>('/sites', data);
    return response.data;
  },
  update: async (id: string, data: Partial<Site>) => {
    const response = await api.patch<Site>(`/sites/${id}`, data);
    return response.data;
  },
  delete: async (id: string) => {
    await api.delete(`/sites/${id}`);
  },
  duplicate: async (id: string, name?: string) => {
    const response = await api.post(`/sites/${id}/duplicate`, { name });
    return response.data;
  },
  updateStatus: async (id: string, status: string) => {
    const response = await api.patch(`/sites/${id}/status`, { status });
    return response.data;
  },
};
