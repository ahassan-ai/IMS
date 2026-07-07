import api from './api';
import type { Role, Permission } from '@/types';

export const roleService = {
  getAll: async () => {
    const response = await api.get<Role[]>('/roles');
    return response.data;
  },

  getById: async (id: string) => {
    const response = await api.get<Role>(`/roles/${id}`);
    return response.data;
  },

  create: async (data: { name: string; slug: string; description?: string; permissionIds?: string[] }) => {
    const response = await api.post<Role>('/roles', data);
    return response.data;
  },

  update: async (id: string, data: { name?: string; slug?: string; description?: string; permissionIds?: string[] }) => {
    const response = await api.patch<Role>(`/roles/${id}`, data);
    return response.data;
  },

  delete: async (id: string) => {
    await api.delete(`/roles/${id}`);
  },

  getPermissions: async () => {
    const response = await api.get<Permission[]>('/permissions');
    return response.data;
  },
  duplicate: async (id: string, name?: string) => {
    const response = await api.post(`/roles/${id}/duplicate`, { name });
    return response.data;
  },
  updateStatus: async (id: string, status: string) => {
    const response = await api.patch(`/roles/${id}/status`, { status });
    return response.data;
  },
};
