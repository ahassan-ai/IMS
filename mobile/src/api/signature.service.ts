import api from './client';
import type { DigitalSignature } from '@/types';
import type { CreateDigitalSignaturePayload, SendEnvelopePayload } from '@/types/api';

export const signatureService = {
  findBySource: async (sourceType: string, sourceId: string) => {
    const response = await api.get<DigitalSignature[]>('/digital-signatures', {
      params: { sourceType, sourceId },
    });
    return response.data;
  },

  create: async (payload: CreateDigitalSignaturePayload) => {
    const response = await api.post<DigitalSignature>('/digital-signatures', payload);
    return response.data;
  },

  sendEnvelope: async (payload: SendEnvelopePayload) => {
    const response = await api.post('/digital-signatures/send-envelope', payload);
    return response.data;
  },

  checkEnvelopeStatus: async (provider: string, envelopeId: string) => {
    const response = await api.get(`/digital-signatures/envelope/${provider}/${envelopeId}`);
    return response.data;
  },
};
