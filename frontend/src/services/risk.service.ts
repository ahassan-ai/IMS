import api from './api';
import type { Risk, Opportunity, ComplianceObligation } from '@/types';

export const riskService = {
  getAll: async (params?: Record<string, string>) => {
    const response = await api.get('/risks', { params });
    return response.data;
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
    const response = await api.put<Risk>(`/risks/${id}`, data);
    return response.data;
  },

  delete: async (id: string) => {
    await api.delete(`/risks/${id}`);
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
    const response = await api.put<Opportunity>(`/risks/opportunities/${id}`, data);
    return response.data;
  },

  deleteOpportunity: async (id: string) => {
    await api.delete(`/risks/opportunities/${id}`);
  },

  getComplianceObligations: async (params?: Record<string, string>) => {
    const response = await api.get('/risks/compliance-obligations', { params });
    return response.data;
  },

  createComplianceObligation: async (data: Partial<ComplianceObligation>) => {
    const response = await api.post<ComplianceObligation>('/risks/compliance-obligations', data);
    return response.data;
  },

  updateComplianceObligation: async (id: string, data: Partial<ComplianceObligation>) => {
    const response = await api.put<ComplianceObligation>(`/risks/compliance-obligations/${id}`, data);
    return response.data;
  },

  deleteComplianceObligation: async (id: string) => {
    await api.delete(`/risks/compliance-obligations/${id}`);
  },
};
