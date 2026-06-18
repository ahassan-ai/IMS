import api from './api';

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
  getAll: async () => {
    const response = await api.get<Project[]>('/projects');
    return response.data;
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
};
