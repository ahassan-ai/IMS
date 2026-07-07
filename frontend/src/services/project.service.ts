import api from './api';
import type { PaginatedResponse } from '@/types';

export interface Project {
  id: string;
  name: string;
  code: string;
  siteId: string;
  site?: { id: string; name: string };
  departmentId: string;
  department?: { id: string; name: string };
  startDate?: string;
  endDate?: string;
  status: string;
  createdAt: string;
}

export const projectService = {
  getAll: async (params?: Record<string, string>) => {
    const response = await api.get<PaginatedResponse<Project>>('/projects', { params });
    return response as unknown as PaginatedResponse<Project>;
  },
  getById: async (id: string) => {
    const response = await api.get<Project>(`/projects/${id}`);
    return response.data;
  },
  create: async (data: Partial<Project>) => {
    const response = await api.post<Project>('/projects', data);
    return response.data;
  },
  update: async (id: string, data: Partial<Project>) => {
    const response = await api.patch<Project>(`/projects/${id}`, data);
    return response.data;
  },
  delete: async (id: string) => {
    await api.delete(`/projects/${id}`);
  },
  duplicate: async (id: string, name?: string) => {
    const response = await api.post(`/projects/${id}/duplicate`, { name });
    return response.data;
  },
  updateStatus: async (id: string, status: string) => {
    const response = await api.patch(`/projects/${id}/status`, { status });
    return response.data;
  },
};
