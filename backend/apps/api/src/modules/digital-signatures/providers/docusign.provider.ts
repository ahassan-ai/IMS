import { Injectable, Logger } from '@nestjs/common';
import { EsignatureProvider, EnvelopeStatus, SendEnvelopeParams } from './esignature-provider.interface';

@Injectable()
export class DocuSignProvider implements EsignatureProvider {
  private readonly logger = new Logger(DocuSignProvider.name);

  getProviderName(): string {
    return 'docusign';
  }

  async getAccessToken(clientId: string, clientSecret: string, integrationKey?: string): Promise<string> {
    this.logger.log('Getting DocuSign access token');
    return `docusign_mock_token_${Date.now()}`;
  }

  async sendEnvelope(params: SendEnvelopeParams): Promise<EnvelopeStatus> {
    this.logger.log(`Sending DocuSign envelope for ${params.documentName}`);
    return {
      envelopeId: `ds_mock_${Date.now()}`,
      status: 'sent',
      recipients: params.signerEmails.map((email, i) => ({
        email,
        name: params.signerNames[i] || email,
        status: 'sent',
      })),
      sentAt: new Date(),
      provider: 'docusign',
    };
  }

  async getEnvelopeStatus(envelopeId: string, accessToken: string, accountId?: string): Promise<EnvelopeStatus> {
    return {
      envelopeId,
      status: 'completed',
      recipients: [],
      sentAt: new Date(),
      completedAt: new Date(),
      provider: 'docusign',
    };
  }

  async voidEnvelope(envelopeId: string, reason: string, accessToken: string, accountId?: string): Promise<void> {
    this.logger.log(`Voiding DocuSign envelope ${envelopeId}: ${reason}`);
  }
}
