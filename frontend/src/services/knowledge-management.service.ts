import api from './api';
import type { KnowledgeArticle } from '@/types';

export const knowledgeManagementService = {
  getAll: async (params?: Record<string, string>) => {
    const response = await api.get<KnowledgeArticle[]>('/knowledge-management', { params });
    return response.data;
  },

  getById: async (id: string) => {
    const response = await api.get<KnowledgeArticle>(`/knowledge-management/${id}`);
    return response.data;
  },

  create: async (data: Partial<KnowledgeArticle>) => {
    const response = await api.post<KnowledgeArticle>('/knowledge-management', data);
    return response.data;
  },

  update: async (id: string, data: Partial<KnowledgeArticle>) => {
    const response = await api.patch<KnowledgeArticle>(`/knowledge-management/${id}`, data);
    return response.data;
  },

  delete: async (id: string) => {
    await api.delete(`/knowledge-management/${id}`);
  },

  getCategories: async () => {
    const response = await api.get<string[]>('/knowledge-management/categories');
    return response.data;
  },

  getRecent: async (limit = 5) => {
    const response = await api.get<KnowledgeArticle[]>('/knowledge-management/recent', {
      params: { limit: String(limit) },
    });
    return response.data;
  },
};