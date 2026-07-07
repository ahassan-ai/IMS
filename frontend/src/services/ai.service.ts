import api from './api';
import type { AiRequest, AiResponse } from '@/types';

export const aiService = {
  sendPrompt: async (data: AiRequest) => {
    const response = await api.post<AiResponse>('/ai/chat', data);
    return response.data;
  },

  chat: async (data: { message: string; context?: Record<string, unknown> }) => {
    const response = await api.post<AiResponse>('/ai/chat', {
      prompt: data.message,
      action: 'chat',
      context: data.context,
    });
    if ('result' in response) return response as unknown as AiResponse;
    return response.data;
  },

  writeFinding: async (context: Record<string, unknown>) => {
    const response = await api.post<AiResponse>('/ai/write-finding', context);
    return response.data;
  },

  suggestClauses: async (context: Record<string, unknown>) => {
    const response = await api.post<AiResponse>('/ai/suggest-clauses', context);
    return response.data;
  },

  generateNcr: async (context: Record<string, unknown>) => {
    const response = await api.post<AiResponse>('/ai/generate-ncr', context);
    return response.data;
  },

  rootCauseAnalysis: async (context: Record<string, unknown>) => {
    const response = await api.post<AiResponse>('/ai/root-cause-analysis', context);
    return response.data;
  },

  suggestCapa: async (context: Record<string, unknown>) => {
    const response = await api.post<AiResponse>('/ai/suggest-corrective-action', context);
    return response.data;
  },

  predictRecurring: async (context: Record<string, unknown>) => {
    const response = await api.post<AiResponse>('/ai/predict-recurring', context);
    return response.data;
  },

  generateReport: async (context: Record<string, unknown>) => {
    const response = await api.post<AiResponse>('/ai/generate-audit-report', context);
    return response.data;
  },

  identifyHighRiskDepts: async () => {
    const response = await api.post<AiResponse>('/ai/identify-high-risk-departments');
    return response.data;
  },

  scheduleAudits: async (context: Record<string, unknown>) => {
    const response = await api.post<AiResponse>('/ai/schedule-audits', context);
    return response.data;
  },

  detectAnomalies: async (context: Record<string, unknown>) => {
    const response = await api.post<AiResponse>('/ai/detect-anomalies', context);
    return response.data;
  },

  translate: async (text: string, sourceLanguage: string, targetLanguage: string) => {
    const response = await api.post<AiResponse>('/ai/translate', { text, sourceLanguage, targetLanguage });
    return response.data;
  },
};
