import api from './api';
import type { Department } from '@/types';

export const departmentService = {
  getAll: async () => {
    const response = await api.get<Department[]>('/departments');
    return response.data;
  },
  getTree: async () => {
    const response = await api.get('/departments/tree');
    return response.data;
  },
  getById: async (id: string) => {
    const response = await api.get<Department>(`/departments/${id}`);
    return response.data;
  },
  create: async (data: Partial<Department>) => {
    const response = await api.post<Department>('/departments', data);
    return response.data;
  },
  update: async (id: string, data: Partial<Department>) => {
    const response = await api.patch<Department>(`/departments/${id}`, data);
    return response.data;
  },
  delete: async (id: string) => {
    await api.delete(`/departments/${id}`);
  },
};
