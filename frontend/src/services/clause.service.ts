import api from './api';
import type { PaginatedResponse } from '@/types';
import type { IsoClause } from './iso-standard.service';

export const clauseService = {
  getAll: async (params?: Record<string, string>) => {
    const response = await api.get<PaginatedResponse<IsoClause>>('/clauses', { params });
    return response as unknown as PaginatedResponse<IsoClause>;
  },
  getById: async (id: string) => {
    const response = await api.get<IsoClause>(`/clauses/${id}`);
    return response.data;
  },
  create: async (standardId: string, data: Partial<IsoClause>) => {
    const response = await api.post<IsoClause>('/clauses', { ...data, standardId });
    return response.data;
  },
  update: async (id: string, data: Partial<IsoClause>) => {
    const response = await api.patch<IsoClause>(`/clauses/${id}`, data);
    return response.data;
  },
  delete: async (id: string) => {
    await api.delete(`/clauses/${id}`);
  },
  duplicate: async (id: string) => {
    const response = await api.post<IsoClause>(`/clauses/${id}/duplicate`);
    return response.data;
  },
  getTree: async (standardId: string) => {
    const response = await api.get('/clauses/tree', { params: { standardId } });
    return response.data;
  },
};
