export interface EnvelopeRecipient {
  email: string;
  name: string;
  status: string;
}

export interface EnvelopeStatus {
  envelopeId: string;
  status: string;
  recipients: EnvelopeRecipient[];
  sentAt: Date;
  completedAt?: Date;
  provider: string;
}

export interface SendEnvelopeParams {
  documentId: string;
  documentName: string;
  documentContent: Buffer;
  signerEmails: string[];
  signerNames: string[];
  message?: string;
  accessToken: string;
  accountId?: string;
}

export interface EsignatureProvider {
  getProviderName(): string;
  sendEnvelope(params: SendEnvelopeParams): Promise<EnvelopeStatus>;
  getEnvelopeStatus(envelopeId: string, accessToken: string, accountId?: string): Promise<EnvelopeStatus>;
  voidEnvelope(envelopeId: string, reason: string, accessToken: string, accountId?: string): Promise<void>;
  getAccessToken(clientId: string, clientSecret: string, integrationKey?: string): Promise<string>;
}
