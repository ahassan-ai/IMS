import api from './api';
import type { ChecklistTemplate, ChecklistResponse } from '@/types';

export const checklistService = {
  getAllTemplates: async (params?: Record<string, string>) => {
    const response = await api.get('/checklists/templates', { params });
    return response.data;
  },

  getTemplateById: async (id: string) => {
    const response = await api.get<ChecklistTemplate>(`/checklists/templates/${id}`);
    return response.data;
  },

  createTemplate: async (data: Partial<ChecklistTemplate>) => {
    const response = await api.post<ChecklistTemplate>('/checklists/templates', data);
    return response.data;
  },

  updateTemplate: async (id: string, data: Partial<ChecklistTemplate>) => {
    const response = await api.patch<ChecklistTemplate>(`/checklists/templates/${id}`, data);
    return response.data;
  },

  deleteTemplate: async (id: string) => {
    await api.delete(`/checklists/templates/${id}`);
  },

  getResponses: async (auditId: string) => {
    const response = await api.get<ChecklistResponse[]>(
      `/checklists/audits/${auditId}/responses`
    );
    return response.data;
  },

  submitResponse: async (data: Partial<ChecklistResponse>) => {
    const response = await api.post<ChecklistResponse>('/checklists/responses', data);
    return response.data;
  },

  submitBulkResponses: async (data: Partial<ChecklistResponse>[]) => {
    const response = await api.post('/checklists/responses/bulk', data);
    return response.data;
  },
};
