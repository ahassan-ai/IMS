import api from './api';
import type { User } from '@/types';

export const userService = {
  getAll: async () => {
    const response = await api.get<User[]>('/users');
    return response.data;
  },

  getById: async (id: string) => {
    const response = await api.get<User>(`/users/${id}`);
    return response.data;
  },

  create: async (data: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    jobTitle?: string;
    departmentId?: string;
    siteId?: string;
    phone?: string;
    isActive?: boolean;
    roleIds?: string[];
  }) => {
    const response = await api.post<User>('/users', data);
    return response.data;
  },

  update: async (id: string, data: {
    email?: string;
    password?: string;
    firstName?: string;
    lastName?: string;
    jobTitle?: string;
    departmentId?: string;
    siteId?: string;
    phone?: string;
    isActive?: boolean;
    roleIds?: string[];
  }) => {
    const response = await api.patch<User>(`/users/${id}`, data);
    return response.data;
  },

  assignRoles: async (userId: string, roleIds: string[]) => {
    const response = await api.post<User>(`/users/${userId}/roles`, { roleIds });
    return response.data;
  },

  removeRole: async (userId: string, roleId: string) => {
    const response = await api.delete<User>(`/users/${userId}/roles/${roleId}`);
    return response.data;
  },

  delete: async (id: string) => {
    await api.delete(`/users/${id}`);
  },
  duplicate: async (id: string, name?: string) => {
    const response = await api.post(`/users/${id}/duplicate`, { name });
    return response.data;
  },
  updateStatus: async (id: string, status: string) => {
    const response = await api.patch(`/users/${id}/status`, { status });
    return response.data;
  },
};
