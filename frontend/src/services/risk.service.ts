import api from './api';
import type { Risk, Opportunity, ComplianceObligation, PaginatedResponse } from '@/types';

export const riskService = {
  getAll: async (params?: Record<string, string>) => {
    const response = await api.get<PaginatedResponse<Risk>>('/risks', { params });
    return response as unknown as PaginatedResponse<Risk>;
  },

  getById: async (id: string) => {
    const response = await api.get<Risk>(`/risks/${id}`);
    return response.data;
  },

  create: async (data: Partial<Risk>) => {
    const response = await api.post<Risk>('/risks', data);
    return response.data;
  },

  update: async (id: string, data: Partial<Risk>) => {
    const response = await api.patch<Risk>(`/risks/${id}`, data);
    return response.data;
  },

  delete: async (id: string) => {
    await api.delete(`/risks/${id}`);
  },

  updateStatus: async (id: string, status: string) => {
    const response = await api.patch<Risk>(`/risks/${id}`, { status });
    return response.data;
  },

  escalate: async (id: string, data: Record<string, unknown>) => {
    const response = await api.post(`/risks/${id}/escalate`, data);
    return response.data;
  },

  getOpportunities: async (params?: Record<string, string>) => {
    const response = await api.get('/risks/opportunities', { params });
    return response.data;
  },

  createOpportunity: async (data: Partial<Opportunity>) => {
    const response = await api.post<Opportunity>('/risks/opportunities', data);
    return response.data;
  },

  updateOpportunity: async (id: string, data: Partial<Opportunity>) => {
    const response = await api.patch<Opportunity>(`/risks/opportunities/${id}`, data);
    return response.data;
  },

  deleteOpportunity: async (id: string) => {
    await api.delete(`/risks/opportunities/${id}`);
  },

  getComplianceObligations: async (params?: Record<string, string>) => {
    const response = await api.get('/risks/compliance-obligations', { params });
    return response.data;
  },

  getComplianceObligation: async (id: string) => {
    const response = await api.get<ComplianceObligation>(`/risks/compliance-obligations/${id}`);
    return response.data;
  },

  createComplianceObligation: async (data: Partial<ComplianceObligation>) => {
    const response = await api.post<ComplianceObligation>('/risks/compliance-obligations', data);
    return response.data;
  },

  updateComplianceObligation: async (id: string, data: Partial<ComplianceObligation>) => {
    const response = await api.patch<ComplianceObligation>(`/risks/compliance-obligations/${id}`, data);
    return response.data;
  },

  deleteComplianceObligation: async (id: string) => {
    await api.delete(`/risks/compliance-obligations/${id}`);
  },
  duplicate: async (id: string, name?: string) => {
    const response = await api.post(`/risks/${id}/duplicate`, { name });
    return response.data;
  },
};
