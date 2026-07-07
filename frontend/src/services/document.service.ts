import api from './api';
import type { Document, PaginatedResponse } from '@/types';

export const documentService = {
  getAll: async (params?: Record<string, string>) => {
    const response = await api.get<PaginatedResponse<Document>>('/documents', { params });
    return response as unknown as PaginatedResponse<Document>;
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

  addVersion: async (id: string, file: File, data: { changeSummary?: string; createdById: string }) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('changeSummary', data.changeSummary || '');
    formData.append('createdById', data.createdById);
    const response = await api.post(`/documents/${id}/versions`, formData);
    return response.data;
  },

  getVersions: async (id: string) => {
    const response = await api.get(`/documents/${id}/versions`);
    return response.data;
  },

  compareVersions: async (id: string, version1: string, version2: string) => {
    const response = await api.get(`/documents/${id}/versions/compare`, {
      params: { version1, version2 },
    });
    return response.data;
  },

  updateStatus: async (id: string, status: string) => {
    const response = await api.patch(`/documents/${id}/status`, { status });
    return response.data;
  },

  submitForReview: async (id: string) => {
    const response = await api.patch(`/documents/${id}/status`, { status: 'review' });
    return response.data;
  },

  approve: async (id: string, _data: { signature: string }) => {
    const response = await api.patch(`/documents/${id}/status`, { status: 'approved' });
    return response.data;
  },

  reject: async (id: string, _data: { reason: string }) => {
    const response = await api.patch(`/documents/${id}/status`, { status: 'draft' });
    return response.data;
  },

  download: async (id: string) => {
    return await api.get(`/documents/${id}/download`, { responseType: 'blob' }) as Blob;
  },
  duplicate: async (id: string, name?: string) => {
    const response = await api.post(`/documents/${id}/duplicate`, { name });
    return response.data;
  },

  getRegistersInventory: async () => {
    const response = await api.get('/documents/registers/inventory');
    return response.data;
  },

  getRegistersForms: async () => {
    const response = await api.get('/documents/registers/forms');
    return response.data;
  },

  getRegistersRetention: async () => {
    const response = await api.get('/documents/registers/retention');
    return response.data;
  },

  getRegistersDistribution: async () => {
    const response = await api.get('/documents/registers/distribution');
    return response.data;
  },

  getDistributions: async () => {
    const response = await api.get('/documents/distributions');
    return response.data;
  },

  recordDistribution: async (data: Record<string, unknown>) => {
    const response = await api.post('/documents/distributions', data);
    return response.data;
  },

  acknowledgeDistribution: async (id: string) => {
    const response = await api.patch(`/documents/distributions/${id}/acknowledge`);
    return response.data;
  },
};
