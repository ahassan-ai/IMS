import api from './api';
import type { Suggestion, PaginatedResponse } from '@/types';

export const suggestionService = {
  getAll: async (params?: Record<string, string>) => { const r = await api.get<PaginatedResponse<Suggestion>>('/suggestions', { params }); return r as unknown as PaginatedResponse<Suggestion>; },
  getById: async (id: string) => { const r = await api.get<Suggestion>(`/suggestions/${id}`); return r.data; },
  create: async (data: Partial<Suggestion>) => { const r = await api.post<Suggestion>('/suggestions', data); return r.data; },
  update: async (id: string, data: Partial<Suggestion>) => { const r = await api.patch<Suggestion>(`/suggestions/${id}`, data); return r.data; },
  duplicate: async (id: string) => { const r = await api.post(`/suggestions/${id}/duplicate`); return r.data; },
  delete: async (id: string) => { await api.delete(`/suggestions/${id}`); },
};
