import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

export interface WhatsAppConfig {
  provider: 'twilio' | 'whatsapp_business' | 'gupshup';
  accountSid?: string;
  authToken?: string;
  phoneNumberId?: string;
  businessAccountId?: string;
  apiKey?: string;
  fromNumber: string;
}

@Injectable()
export class WhatsAppService {
  private readonly logger = new Logger(WhatsAppService.name);

  constructor(private configService: ConfigService) {}

  private getConfig(): WhatsAppConfig {
    return {
      provider: (this.configService.get<string>('WHATSAPP_PROVIDER', 'twilio') as WhatsAppConfig['provider']),
      accountSid: this.configService.get<string>('TWILIO_ACCOUNT_SID'),
      authToken: this.configService.get<string>('TWILIO_AUTH_TOKEN'),
      phoneNumberId: this.configService.get<string>('WHATSAPP_PHONE_NUMBER_ID'),
      businessAccountId: this.configService.get<string>('WHATSAPP_BUSINESS_ACCOUNT_ID'),
      apiKey: this.configService.get<string>('WHATSAPP_API_KEY'),
      fromNumber: this.configService.get<string>('WHATSAPP_FROM_NUMBER', '+14155238886'),
    };
  }

  async sendMessage(to: string, message: string): Promise<boolean> {
    const config = this.getConfig();

    if (!config.accountSid && !config.apiKey) {
      this.logger.warn('WhatsApp not configured. Set TWILIO_ACCOUNT_SID/TWILIO_AUTH_TOKEN or WHATSAPP_API_KEY.');
      this.logger.log(`[MOCK] WhatsApp message to ${to}: ${message.substring(0, 50)}...`);
      return true;
    }

    try {
      if (config.provider === 'twilio') {
        return await this.sendViaTwilio(config, to, message);
      } else if (config.provider === 'whatsapp_business') {
        return await this.sendViaWhatsAppBusiness(config, to, message);
      } else {
        this.logger.warn(`Unsupported WhatsApp provider: ${config.provider}`);
        return false;
      }
    } catch (error: any) {
      this.logger.error(`WhatsApp send failed to ${to}: ${error.message}`);
      return false;
    }
  }

  async sendTemplateMessage(
    to: string,
    templateName: string,
    parameters: Record<string, string>,
  ): Promise<boolean> {
    const config = this.getConfig();

    if (!config.accountSid && !config.apiKey) {
      this.logger.warn('WhatsApp not configured. Using mock template send.');
      this.logger.log(`[MOCK] WhatsApp template to ${to}: ${templateName} params=${JSON.stringify(parameters)}`);
      return true;
    }

    try {
      if (config.provider === 'whatsapp_business') {
        return await this.sendTemplateViaBusinessApi(config, to, templateName, parameters);
      }
      const message = Object.entries(parameters)
        .reduce((msg, [key, val]) => msg.replace(`{{${key}}}`, val), templateName);
      return await this.sendViaTwilio(config, to, message);
    } catch (error: any) {
      this.logger.error(`WhatsApp template send failed to ${to}: ${error.message}`);
      return false;
    }
  }

  private async sendViaTwilio(config: WhatsAppConfig, to: string, message: string): Promise<boolean> {
    const accountSid = config.accountSid;
    const authToken = config.authToken;

    const body = new URLSearchParams({
      From: `whatsapp:${config.fromNumber}`,
      To: `whatsapp:${to}`,
      Body: message,
    });

    const response = await fetch(
      `https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Messages.json`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Basic ${Buffer.from(`${accountSid}:${authToken}`).toString('base64')}`,
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: body.toString(),
      },
    );

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`Twilio error ${response.status}: ${errText}`);
    }

    this.logger.log(`WhatsApp message sent via Twilio to ${to}`);
    return true;
  }

  private async sendViaWhatsAppBusiness(config: WhatsAppConfig, to: string, message: string): Promise<boolean> {
    const phoneNumberId = config.phoneNumberId;
    const apiKey = config.apiKey;

    const response = await fetch(
      `https://graph.facebook.com/v18.0/${phoneNumberId}/messages`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messaging_product: 'whatsapp',
          to: to.replace('+', '').replace(/\s/g, ''),
          type: 'text',
          text: { body: message },
        }),
      },
    );

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`WhatsApp Business API error ${response.status}: ${errText}`);
    }

    this.logger.log(`WhatsApp message sent via Business API to ${to}`);
    return true;
  }

  private async sendTemplateViaBusinessApi(
    config: WhatsAppConfig,
    to: string,
    templateName: string,
    parameters: Record<string, string>,
  ): Promise<boolean> {
    const phoneNumberId = config.phoneNumberId;
    const apiKey = config.apiKey;

    const components = Object.entries(parameters).map(([key, value]) => ({
      type: 'body',
      parameters: [{ type: 'text', text: value }],
    }));

    const response = await fetch(
      `https://graph.facebook.com/v18.0/${phoneNumberId}/messages`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messaging_product: 'whatsapp',
          to: to.replace('+', '').replace(/\s/g, ''),
          type: 'template',
          template: {
            name: templateName,
            language: { code: 'en' },
            components,
          },
        }),
      },
    );

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`WhatsApp template error ${response.status}: ${errText}`);
    }

    this.logger.log(`WhatsApp template ${templateName} sent to ${to}`);
    return true;
  }
}
