import api from './api';
import type { Organization } from '@/types';

export const organizationService = {
  getAll: async () => {
    const response = await api.get<Organization[]>('/organizations');
    return response.data;
  },
  getActive: async () => {
    const response = await api.get<Organization[]>('/organizations/active');
    return response.data;
  },
  getByCode: async (code: string) => {
    const response = await api.get<Organization>(`/organizations/code/${code}`);
    return response.data;
  },
  getById: async (id: string) => {
    const response = await api.get<Organization>(`/organizations/${id}`);
    return response.data;
  },
  create: async (data: Partial<Organization>) => {
    const response = await api.post<Organization>('/organizations', data);
    return response.data;
  },
  update: async (id: string, data: Partial<Organization>) => {
    const response = await api.patch<Organization>(`/organizations/${id}`, data);
    return response.data;
  },
  delete: async (id: string) => {
    await api.delete(`/organizations/${id}`);
  },
  duplicate: async (id: string, name?: string) => {
    const response = await api.post(`/organizations/${id}/duplicate`, { name });
    return response.data;
  },
  updateStatus: async (id: string, status: string) => {
    const response = await api.patch(`/organizations/${id}/status`, { status });
    return response.data;
  },
};