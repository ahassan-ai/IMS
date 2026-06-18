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
    const response = await api.post<AiResponse>('/ai/suggest-capa', context);
    return response.data;
  },

  predictRecurring: async (context: Record<string, unknown>) => {
    const response = await api.post<AiResponse>('/ai/predict-recurring', context);
    return response.data;
  },

  generateReport: async (context: Record<string, unknown>) => {
    const response = await api.post<AiResponse>('/ai/generate-report', context);
    return response.data;
  },

  identifyHighRiskDepts: async () => {
    const response = await api.post<AiResponse>('/ai/identify-high-risk');
    return response.data;
  },
};
