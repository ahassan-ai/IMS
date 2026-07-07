import api from './api';
import type { PaginatedResponse } from '@/types';

export interface IsoStandard {
  id: string;
  name: string;
  code: string;
  version: string;
  description?: string;
  status?: 'draft' | 'published' | 'active' | 'archived' | 'obsolete';
  createdAt?: string;
  updatedAt?: string;
}

export interface IsoClause {
  id: string;
  standardId: string;
  clauseNumber: string;
  title: string;
  description?: string;
  parentId?: string;
  children?: IsoClause[];
}

export const isoStandardService = {
  getAll: async (params?: Record<string, string>) => {
    const response = await api.get<PaginatedResponse<IsoStandard>>('/iso-standards', { params });
    return response as unknown as PaginatedResponse<IsoStandard>;
  },
  getAllStandards: async () => {
    const response = await api.get<PaginatedResponse<IsoStandard>>('/iso-standards', { params: { page: '1', limit: '100' } });
    return response as unknown as PaginatedResponse<IsoStandard>;
  },
  getById: async (id: string) => {
    const response = await api.get<IsoStandard>(`/iso-standards/${id}`);
    return response.data;
  },
  create: async (data: Partial<IsoStandard>) => {
    const response = await api.post<IsoStandard>('/iso-standards', data);
    return response.data;
  },
  update: async (id: string, data: Partial<IsoStandard>) => {
    const response = await api.patch<IsoStandard>(`/iso-standards/${id}`, data);
    return response.data;
  },
  delete: async (id: string) => {
    await api.delete(`/iso-standards/${id}`);
  },
  getAllClauses: async (params?: Record<string, string>) => {
    const response = await api.get('/iso-standards/clauses/all', { params });
    return response.data;
  },
  addClause: async (standardId: string, data: Partial<IsoClause>) => {
    const response = await api.post<IsoClause>(`/iso-standards/${standardId}/clauses`, data);
    return response.data;
  },
  updateClause: async (clauseId: string, data: Partial<IsoClause>) => {
    const response = await api.patch<IsoClause>(`/iso-standards/clauses/${clauseId}`, data);
    return response.data;
  },
  deleteClause: async (clauseId: string) => {
    await api.delete(`/iso-standards/clauses/${clauseId}`);
  },
  duplicateClause: async (clauseId: string) => {
    const response = await api.post<IsoClause>(`/iso-standards/clauses/${clauseId}/duplicate`);
    return response.data;
  },
  getClauseTree: async (standardId: string) => {
    const response = await api.get(`/iso-standards/${standardId}/clause-tree`);
    return response.data;
  },
  duplicate: async (id: string, name?: string) => {
    const response = await api.post(`/iso-standards/${id}/duplicate`, { name });
    return response.data;
  },
  updateStatus: async (id: string, status: string) => {
    const response = await api.patch(`/iso-standards/${id}/status`, { status });
    return response.data;
  },
};
