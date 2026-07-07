import api from './api';
import type { Meeting, MeetingMinute, PaginatedResponse } from '@/types';

export const meetingService = {
  getAll: async (params?: Record<string, string>) => { const r = await api.get<PaginatedResponse<Meeting>>('/meetings', { params }); return r as unknown as PaginatedResponse<Meeting>; },
  getById: async (id: string) => { const r = await api.get<Meeting>(`/meetings/${id}`); return r.data; },
  create: async (data: Partial<Meeting>) => { const r = await api.post<Meeting>('/meetings', data); return r.data; },
  update: async (id: string, data: Partial<Meeting>) => { const r = await api.patch<Meeting>(`/meetings/${id}`, data); return r.data; },
  duplicate: async (id: string) => { const r = await api.post(`/meetings/${id}/duplicate`); return r.data; },
  delete: async (id: string) => { await api.delete(`/meetings/${id}`); },
  addMinute: async (meetingId: string, data: Partial<MeetingMinute>) => { const r = await api.post(`/meetings/${meetingId}/minutes`, data); return r.data; },
  getMinutes: async (meetingId: string) => { const r = await api.get(`/meetings/${meetingId}/minutes`); return r.data; },
  updateMinute: async (id: string, data: Partial<MeetingMinute>) => { const r = await api.patch(`/meetings/minutes/${id}`, data); return r.data; },
  deleteMinute: async (id: string) => { await api.delete(`/meetings/minutes/${id}`); },
};
