import api from './api';

export interface IsoStandard {
  id: string;
  name: string;
  code: string;
  version: string;
  description?: string;
  isActive?: boolean;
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
  getAll: async () => {
    const response = await api.get<IsoStandard[]>('/iso-standards');
    return response.data;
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
  getAllClauses: async () => {
    const response = await api.get<IsoClause[]>('/iso-standards/clauses/all');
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
  getClauseTree: async (standardId: string) => {
    const response = await api.get(`/iso-standards/${standardId}/clause-tree`);
    return response.data;
  },
};
