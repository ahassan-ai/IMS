import api from './api';
import type { WorkflowDefinition, WorkflowInstance, PaginatedResponse } from '@/types';

export const workflowDesignerService = {
  getAllDefinitions: async (params?: Record<string, string>) => {
    const response = await api.get<PaginatedResponse<WorkflowDefinition>>('/workflows/definitions', { params });
    return response as unknown as PaginatedResponse<WorkflowDefinition>;
  },

  getDefinitionById: async (id: string) => {
    const response = await api.get<WorkflowDefinition>(`/workflows/definitions/${id}`);
    return response.data;
  },

  createDefinition: async (data: Partial<WorkflowDefinition>) => {
    const response = await api.post<WorkflowDefinition>('/workflows/definitions', data);
    return response.data;
  },

  updateDefinition: async (id: string, data: Partial<WorkflowDefinition>) => {
    const response = await api.patch<WorkflowDefinition>(`/workflows/definitions/${id}`, data);
    return response.data;
  },

  publishDefinition: async (id: string) => {
    const response = await api.post<WorkflowDefinition>(`/workflows/definitions/${id}/publish`);
    return response.data;
  },

  deleteDefinition: async (id: string) => {
    await api.delete(`/workflows/definitions/${id}`);
  },

  saveWorkflow: async (data: { definition: Record<string, unknown>; stages: Record<string, unknown>[]; transitions: Record<string, unknown>[] }) => {
    const response = await api.post<WorkflowDefinition>('/workflows/save', data);
    return response.data;
  },

  startInstance: async (data: { workflowDefinitionId: string; entityType: string; entityId: string; context?: Record<string, unknown> }) => {
    const response = await api.post<WorkflowInstance>('/workflows/instances', data);
    return response.data;
  },

  getInstanceById: async (id: string) => {
    const response = await api.get<WorkflowInstance>(`/workflows/instances/${id}`);
    return response.data;
  },

  getInstancesByEntity: async (entityType: string, entityId: string) => {
    const response = await api.get<WorkflowInstance[]>(`/workflows/instances/entity/${entityType}/${entityId}`);
    return response.data;
  },

  getAllInstances: async (params?: Record<string, string>) => {
    const response = await api.get<WorkflowInstance[]>('/workflows/instances', { params });
    return response.data;
  },

  executeTransition: async (instanceId: string, data: { transitionId: string; comment?: string; userId?: string; metadata?: Record<string, unknown> }) => {
    const response = await api.post<WorkflowInstance>(`/workflows/instances/${instanceId}/transition`, data);
    return response.data;
  },

  terminateInstance: async (id: string, reason?: string) => {
    const response = await api.post<WorkflowInstance>(`/workflows/instances/${id}/terminate`, { reason });
    return response.data;
  },

  getInstanceHistory: async (id: string) => {
    const response = await api.get(`/workflows/instances/${id}/history`);
    return response.data;
  },
  duplicate: async (id: string, name?: string) => {
    const response = await api.post(`/workflows/definitions/${id}/duplicate`, { name });
    return response.data;
  },
};
