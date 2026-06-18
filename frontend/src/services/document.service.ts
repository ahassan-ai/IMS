import api from './api';
import type { Document } from '@/types';

export const documentService = {
  getAll: async (params?: Record<string, string>) => {
    const response = await api.get('/documents', { params });
    return response.data;
  },

  getById: async (id: string) => {
    const response = await api.get<Document>(`/documents/${id}`);
    return response.data;
  },

  create: async (data: Partial<Document>) => {
    const response = await api.post<Document>('/documents', data);
    return response.data;
  },

  update: async (id: string, data: Partial<Document>) => {
    const response = await api.patch<Document>(`/documents/${id}`, data);
    return response.data;
  },

  delete: async (id: string) => {
    await api.delete(`/documents/${id}`);
  },

  addVersion: async (id: string, data: { filePath: string; changeSummary?: string; createdById: string }) => {
    const response = await api.post(`/documents/${id}/versions`, data);
    return response.data;
  },

  getVersions: async (id: string) => {
    const response = await api.get(`/documents/${id}/versions`);
    return response.data;
  },

  submitForReview: async (id: string) => {
    const response = await api.patch(`/documents/${id}/status`, { status: 'review' });
    return response.data;
  },

  approve: async (id: string, data: { signature: string }) => {
    const response = await api.patch(`/documents/${id}/status`, { status: 'approved' });
    return response.data;
  },

  reject: async (id: string, data: { reason: string }) => {
    const response = await api.patch(`/documents/${id}/status`, { status: 'draft' });
    return response.data;
  },

  download: async (id: string) => {
    const response = await api.get(`/documents/${id}/download`, { responseType: 'blob' });
    return response.data;
  },
};
