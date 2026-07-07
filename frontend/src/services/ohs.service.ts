import api from './api';
import type { OhsHazard, OhsIncident, OhsIncidentInvestigation, PaginatedResponse } from '@/types';

export const ohsService = {
  getHazards: async (params?: Record<string, string>) => { const r = await api.get<PaginatedResponse<OhsHazard>>('/ohs/hazards', { params }); return r as unknown as PaginatedResponse<OhsHazard>; },
  getHazardById: async (id: string) => { const r = await api.get<OhsHazard>(`/ohs/hazards/${id}`); return r.data; },
  createHazard: async (data: Partial<OhsHazard>) => { const r = await api.post<OhsHazard>('/ohs/hazards', data); return r.data; },
  updateHazard: async (id: string, data: Partial<OhsHazard>) => { const r = await api.patch<OhsHazard>(`/ohs/hazards/${id}`, data); return r.data; },
  duplicateHazard: async (id: string) => { const r = await api.post(`/ohs/hazards/${id}/duplicate`); return r.data; },
  deleteHazard: async (id: string) => { await api.delete(`/ohs/hazards/${id}`); },
  getIncidents: async (params?: Record<string, string>) => { const r = await api.get<PaginatedResponse<OhsIncident>>('/ohs/incidents', { params }); return r as unknown as PaginatedResponse<OhsIncident>; },
  getIncidentById: async (id: string) => { const r = await api.get<OhsIncident>(`/ohs/incidents/${id}`); return r.data; },
  createIncident: async (data: Partial<OhsIncident>) => { const r = await api.post<OhsIncident>('/ohs/incidents', data); return r.data; },
  updateIncident: async (id: string, data: Partial<OhsIncident>) => { const r = await api.patch<OhsIncident>(`/ohs/incidents/${id}`, data); return r.data; },
  duplicateIncident: async (id: string) => { const r = await api.post(`/ohs/incidents/${id}/duplicate`); return r.data; },
  deleteIncident: async (id: string) => { await api.delete(`/ohs/incidents/${id}`); },
  createInvestigation: async (data: Partial<OhsIncidentInvestigation>) => { const r = await api.post('/ohs/investigations', data); return r.data; },
  updateInvestigation: async (id: string, data: Partial<OhsIncidentInvestigation>) => { const r = await api.patch(`/ohs/investigations/${id}`, data); return r.data; },
  getInvestigations: async (incidentId: string) => { const r = await api.get(`/ohs/incidents/${incidentId}/investigations`); return r.data; },
};
