import { Injectable, Logger } from '@nestjs/common';
import { EsignatureProvider, EnvelopeStatus, SendEnvelopeParams } from './esignature-provider.interface';

@Injectable()
export class AdobeSignProvider implements EsignatureProvider {
  private readonly logger = new Logger(AdobeSignProvider.name);

  getProviderName(): string {
    return 'adobe_sign';
  }

  async getAccessToken(clientId: string, clientSecret: string, integrationKey?: string): Promise<string> {
    this.logger.log('Getting Adobe Sign access token');
    return `adobe_mock_token_${Date.now()}`;
  }

  async sendEnvelope(params: SendEnvelopeParams): Promise<EnvelopeStatus> {
    this.logger.log(`Sending Adobe Sign agreement for ${params.documentName}`);
    return {
      envelopeId: `as_mock_${Date.now()}`,
      status: 'sent',
      recipients: params.signerEmails.map((email, i) => ({
        email,
        name: params.signerNames[i] || email,
        status: 'sent',
      })),
      sentAt: new Date(),
      provider: 'adobe_sign',
    };
  }

  async getEnvelopeStatus(envelopeId: string, accessToken: string, accountId?: string): Promise<EnvelopeStatus> {
    return {
      envelopeId,
      status: 'completed',
      recipients: [],
      sentAt: new Date(),
      completedAt: new Date(),
      provider: 'adobe_sign',
    };
  }

  async voidEnvelope(envelopeId: string, reason: string, accessToken: string, accountId?: string): Promise<void> {
    this.logger.log(`Voiding Adobe Sign agreement ${envelopeId}: ${reason}`);
  }
}
