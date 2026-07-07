import api from './api';
import type { ChecklistTemplate, ChecklistResponse, PaginatedResponse } from '@/types';

export const checklistService = {
  getAllTemplates: async (params?: Record<string, string>) => {
    const response = await api.get<PaginatedResponse<ChecklistTemplate>>('/checklists/templates', { params });
    return response as unknown as PaginatedResponse<ChecklistTemplate>;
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

  cloneTemplate: async (id: string) => {
    const response = await api.post(`/checklists/templates/${id}/clone`);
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
