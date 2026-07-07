import api from './client';
import type { Document } from '@/types';
import type { PaginatedResponse } from '@/types/api';

export const documentService = {
  getAll: async (params?: Record<string, string>) => {
    const response = await api.get<PaginatedResponse<Document>>('/documents', { params });
    return response.data;
  },

  getById: async (id: string) => {
    const response = await api.get<Document>(`/documents/${id}`);
    return response.data;
  },

  search: async (query: string) => {
    const response = await api.get<PaginatedResponse<Document>>('/documents', { params: { search: query } });
    return response.data;
  },

  getByBarcode: async (barcode: string) => {
    const response = await api.get<Document>('/documents/by-barcode/' + barcode);
    return response.data;
  },
};
