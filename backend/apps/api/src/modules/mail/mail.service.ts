import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';
import { SystemSettingsService } from '../system-settings/system-settings.service';
import { renderTemplate, TemplateData } from './templates';

export interface MailConfig {
  host: string;
  port: number;
  user: string;
  pass: string;
  from: string;
}

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private transporter: nodemailer.Transporter | null;
  private config: MailConfig;

  constructor(
    private configService: ConfigService,
    private systemSettings: SystemSettingsService,
  ) {}

  private async loadConfig(): Promise<MailConfig> {
    const smtp = await this.systemSettings.getSmtpSettings();
    return {
      host: smtp.smtp_host || this.configService.get<string>('SMTP_HOST', ''),
      port: parseInt(smtp.smtp_port, 10) || this.configService.get<number>('SMTP_PORT', 587),
      user: smtp.smtp_user || this.configService.get<string>('SMTP_USER', ''),
      pass: smtp.smtp_pass || this.configService.get<string>('SMTP_PASS', ''),
      from: smtp.smtp_from || this.configService.get<string>('SMTP_FROM', 'noreply@ims-system.com'),
    };
  }

  private createTransporter(cfg: MailConfig): nodemailer.Transporter | null {
    if (!cfg.host) return null;
    return nodemailer.createTransport({
      host: cfg.host,
      port: cfg.port,
      secure: cfg.port === 465,
      auth: {
        user: cfg.user,
        pass: cfg.pass,
      },
    });
  }

  async configure(): Promise<MailConfig> {
    this.config = await this.loadConfig();
    this.transporter = this.createTransporter(this.config);
    this.logger.log(`Mail configured: host=${this.config.host}, port=${this.config.port}, from=${this.config.from}`);
    return this.config;
  }

  async getConfig(): Promise<MailConfig> {
    if (!this.config) await this.configure();
    return this.config;
  }

  async sendMail(to: string, subject: string, html: string): Promise<void> {
    if (!this.transporter) await this.configure();
    if (!this.transporter) {
      this.logger.warn('SMTP not configured. Skipping email send.');
      return;
    }
    try {
      await this.transporter.sendMail({
        from: this.config.from,
        to,
        subject,
        html,
      });
      this.logger.log(`Email sent to ${to}: ${subject}`);
    } catch (error: any) {
      this.logger.error(`Failed to send email to ${to}: ${error.message}`);
      throw error;
    }
  }

  async sendTemplateMail(to: string, subject: string, data: TemplateData): Promise<void> {
    const html = renderTemplate(data);
    await this.sendMail(to, subject, html);
  }
}
