import api from './api';
import type { Audit, PaginatedResponse } from '@/types';

export const auditService = {
  getAll: async (params?: Record<string, string>) => {
    const response = await api.get<PaginatedResponse<Audit>>('/audits', { params });
    return response as unknown as PaginatedResponse<Audit>;
  },

  getById: async (id: string) => {
    const response = await api.get<Audit>(`/audits/${id}`);
    return response.data;
  },

  create: async (data: Partial<Audit>) => {
    const response = await api.post<Audit>('/audits', data);
    return response.data;
  },

  update: async (id: string, data: Partial<Audit>) => {
    const response = await api.patch<Audit>(`/audits/${id}`, data);
    return response.data;
  },

  updateMeeting: async (id: string, meetingType: 'openingMeeting' | 'closingMeeting', data: Record<string, unknown>) => {
    const response = await api.patch<Audit>(`/audits/${id}`, { [meetingType]: data });
    return response.data;
  },

  delete: async (id: string) => {
    await api.delete(`/audits/${id}`);
  },

  updateStatus: async (id: string, status: string) => {
    const response = await api.patch<Audit>(`/audits/${id}/status`, { status });
    return response.data;
  },

  addAuditor: async (id: string, auditorId: string) => {
    const response = await api.post<Audit>(`/audits/${id}/auditors`, { auditorIds: [auditorId] });
    return response.data;
  },

  removeAuditor: async (id: string, auditorId: string) => {
    await api.delete(`/audits/${id}/auditors/${auditorId}`);
  },

  addAuditee: async (id: string, auditeeId: string) => {
    const response = await api.post<Audit>(`/audits/${id}/auditees`, { auditeeIds: [auditeeId] });
    return response.data;
  },

  removeAuditee: async (id: string, auditeeId: string) => {
    await api.delete(`/audits/${id}/auditees/${auditeeId}`);
  },

  getAgendas: async (auditId: string) => {
    const response = await api.get(`/audits/${auditId}/agendas`);
    return response.data;
  },

  addAgenda: async (auditId: string, data: { time?: string; activity?: string; responsible?: string; sortOrder?: number }) => {
    const response = await api.post(`/audits/${auditId}/agendas`, data);
    return response.data;
  },

  updateAgenda: async (auditId: string, agendaId: string, data: Partial<{ time: string; activity: string; responsible: string; sortOrder: number }>) => {
    const response = await api.patch(`/audits/${auditId}/agendas/${agendaId}`, data);
    return response.data;
  },

  removeAgenda: async (auditId: string, agendaId: string) => {
    await api.delete(`/audits/${auditId}/agendas/${agendaId}`);
  },

  addActivityLog: async (auditId: string, data: { action: string; description: string }) => {
    const response = await api.post(`/audits/${auditId}/activity-logs`, data);
    return response.data;
  },
  duplicate: async (id: string, name?: string) => {
    const response = await api.post(`/audits/${id}/duplicate`, { name });
    return response.data;
  },

  generateRecurring: async () => {
    const response = await api.post('/audits/recurring/generate');
    return response.data;
  },

  getStats: async (): Promise<{
    total: number;
    byStatus: Record<string, number>;
    byType: Record<string, number>;
    upcoming: number;
    overdue: number;
  }> => {
    const response = await api.get('/audits/stats/summary');
    return response.data;
  },
};
