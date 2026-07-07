import api from './api';
import type { Supplier, SupplierEvaluation, PaginatedResponse } from '@/types';

export const supplierService = {
  getAll: async (params?: Record<string, string>) => { const r = await api.get<PaginatedResponse<Supplier>>('/suppliers', { params }); return r as unknown as PaginatedResponse<Supplier>; },
  getById: async (id: string) => { const r = await api.get<Supplier>(`/suppliers/${id}`); return r.data; },
  create: async (data: Partial<Supplier>) => { const r = await api.post<Supplier>('/suppliers', data); return r.data; },
  update: async (id: string, data: Partial<Supplier>) => { const r = await api.patch<Supplier>(`/suppliers/${id}`, data); return r.data; },
  duplicate: async (id: string) => { const r = await api.post(`/suppliers/${id}/duplicate`); return r.data; },
  delete: async (id: string) => { await api.delete(`/suppliers/${id}`); },
  addEvaluation: async (data: Partial<SupplierEvaluation>) => { const r = await api.post('/suppliers/evaluations', data); return r.data; },
  getEvaluations: async (id: string) => { const r = await api.get(`/suppliers/${id}/evaluations`); return r.data; },
};
