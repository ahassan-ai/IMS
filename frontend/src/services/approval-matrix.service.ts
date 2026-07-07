import api from './api';
import type { ApprovalMatrix, PaginatedResponse } from '@/types';

export const approvalMatrixService = {
  getAll: async (params?: Record<string, string>) => {
    const response = await api.get<PaginatedResponse<ApprovalMatrix>>('/approval-matrices', { params });
    return response as unknown as PaginatedResponse<ApprovalMatrix>;
  },

  getById: async (id: string) => {
    const response = await api.get<ApprovalMatrix>(`/approval-matrices/${id}`);
    return response.data;
  },

  create: async (data: Partial<ApprovalMatrix>) => {
    const response = await api.post<ApprovalMatrix>('/approval-matrices', data);
    return response.data;
  },

  update: async (id: string, data: Partial<ApprovalMatrix>) => {
    const response = await api.patch<ApprovalMatrix>(`/approval-matrices/${id}`, data);
    return response.data;
  },

  publish: async (id: string) => {
    const response = await api.post<ApprovalMatrix>(`/approval-matrices/${id}/publish`);
    return response.data;
  },

  delete: async (id: string) => {
    await api.delete(`/approval-matrices/${id}`);
  },

  resolve: async (data: { entityType: string; context: Record<string, unknown> }) => {
    const response = await api.post<ApprovalMatrix | null>('/approval-matrices/resolve', data);
    return response.data;
  },

  createLevel: async (data: Record<string, unknown>) => {
    const response = await api.post('/approval-matrices/levels', data);
    return response.data;
  },

  updateLevel: async (id: string, data: Record<string, unknown>) => {
    const response = await api.patch(`/approval-matrices/levels/${id}`, data);
    return response.data;
  },

  deleteLevel: async (id: string) => {
    await api.delete(`/approval-matrices/levels/${id}`);
  },

  addApprover: async (levelId: string, data: { approverType: string; approverId: string; order?: number }) => {
    const response = await api.post(`/approval-matrices/levels/${levelId}/approvers`, data);
    return response.data;
  },

  removeApprover: async (id: string) => {
    await api.delete(`/approval-matrices/approvers/${id}`);
  },

  createRule: async (data: Record<string, unknown>) => {
    const response = await api.post('/approval-matrices/rules', data);
    return response.data;
  },

  updateRule: async (id: string, data: Record<string, unknown>) => {
    const response = await api.patch(`/approval-matrices/rules/${id}`, data);
    return response.data;
  },

  deleteRule: async (id: string) => {
    await api.delete(`/approval-matrices/rules/${id}`);
  },
  duplicate: async (id: string, name?: string) => {
    const response = await api.post(`/approval-matrices/${id}/duplicate`, { name });
    return response.data;
  },
  updateStatus: async (id: string, status: string) => {
    const response = await api.patch(`/approval-matrices/${id}/status`, { status });
    return response.data;
  },
};
