import api from './api';
import type { CustomerSatisfactionSurvey, CustomerSatisfactionResponse, SatisfactionGapAnalysis, PaginatedResponse } from '@/types';

export const customerSatisfactionService = {
  getSurveys: async (params?: Record<string, string>) => { const r = await api.get<PaginatedResponse<CustomerSatisfactionSurvey>>('/customer-satisfaction/surveys', { params }); return r as unknown as PaginatedResponse<CustomerSatisfactionSurvey>; },
  getSurveyById: async (id: string) => { const r = await api.get<CustomerSatisfactionSurvey>(`/customer-satisfaction/surveys/${id}`); return r.data; },
  createSurvey: async (data: Partial<CustomerSatisfactionSurvey>) => { const r = await api.post<CustomerSatisfactionSurvey>('/customer-satisfaction/surveys', data); return r.data; },
  updateSurvey: async (id: string, data: Partial<CustomerSatisfactionSurvey>) => { const r = await api.patch<CustomerSatisfactionSurvey>(`/customer-satisfaction/surveys/${id}`, data); return r.data; },
  duplicateSurvey: async (id: string) => { const r = await api.post(`/customer-satisfaction/surveys/${id}/duplicate`); return r.data; },
  deleteSurvey: async (id: string) => { await api.delete(`/customer-satisfaction/surveys/${id}`); },
  addResponse: async (data: Partial<CustomerSatisfactionResponse>) => { const r = await api.post('/customer-satisfaction/responses', data); return r.data; },
  getResponses: async (surveyId: string) => { const r = await api.get(`/customer-satisfaction/surveys/${surveyId}/responses`); return r.data; },
  createGapAnalysis: async (data: Partial<SatisfactionGapAnalysis>) => { const r = await api.post('/customer-satisfaction/gap-analyses', data); return r.data; },
  getGapAnalyses: async (surveyId: string) => { const r = await api.get(`/customer-satisfaction/surveys/${surveyId}/gap-analyses`); return r.data; },
};
